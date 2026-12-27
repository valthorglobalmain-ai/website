// Delivery queue. Storage and transports are injected so this can be tested without a database.
export type Job = {
  id: string;
  leadId: string;
  channel: "sheet" | "team" | "customer";
  attempts: number;
};
export type Outcome =
  | { status: "sent" }
  | { status: "skipped"; reason: string }
  | { status: "quota" }
  | { status: "failed"; reason: string };
export type Queue = {
  claim(leadId: string | undefined, limit: number, now: Date): Promise<Job[]>;
  finish(
    job: Job,
    patch: {
      status: string;
      attempts: number;
      nextAttempt: Date;
      lastError: string;
      sentAt?: Date;
    },
  ): Promise<void>;
  log(job: Job, message: string): Promise<void>;
};
export const maxAttempts = 8;
const minute = 60000;

export async function deliver(
  queue: Queue,
  send: (job: Job) => Promise<Outcome>,
  options: { leadId?: string; limit?: number; now?: Date } = {},
) {
  const now = options.now || new Date();
  const jobs = await queue.claim(options.leadId, options.limit || 20, now);
  const later = (minutes: number) => new Date(now.getTime() + minutes * minute);
  for (const job of jobs) {
    let outcome: Outcome;
    try {
      outcome = await send(job);
    } catch (e) {
      outcome = {
        status: "failed",
        reason: e instanceof Error ? e.message : "Unknown error",
      };
    }
    if (outcome.status === "sent")
      await queue.finish(job, {
        status: "sent",
        attempts: job.attempts + 1,
        nextAttempt: now,
        lastError: "",
        sentAt: now,
      });
    else if (outcome.status === "skipped")
      await queue.finish(job, {
        status: "skipped",
        attempts: job.attempts,
        nextAttempt: now,
        lastError: outcome.reason,
      });
    else if (outcome.status === "quota")
      // Waiting for quota is not a failed attempt.
      await queue.finish(job, {
        status: "queued",
        attempts: job.attempts,
        nextAttempt: later(60),
        lastError: "Daily email quota reached",
      });
    else {
      const attempts = job.attempts + 1;
      const dead = attempts >= maxAttempts;
      await queue.finish(job, {
        status: dead ? "failed" : "pending",
        attempts,
        nextAttempt: later(Math.min(2 ** attempts, 360)),
        lastError: outcome.reason.slice(0, 300),
      });
      await queue.log(
        job,
        `${dead ? "Gave up" : "Attempt " + attempts + " failed"}: ${outcome.reason.slice(0, 300)}`,
      );
    }
  }
  return jobs.length;
}
