import { db } from "./db";
import { deliver, type Job, type Outcome, type Queue } from "./deliver";
import { categories, type Category } from "./submission";
import { customerMail, teamMail, type Submission } from "./templates";
import { sheetRow } from "./sheet-row";
import { script, scriptReady, sendMail } from "./transport";

const queue: Queue = {
  async claim(leadId, limit, now) {
    const free = { OR: [{ lockedUntil: null }, { lockedUntil: { lt: now } }] };
    const found = await db.delivery.findMany({
      where: {
        leadId,
        status: { in: ["pending", "queued"] },
        nextAttempt: { lte: now },
        ...free,
      },
      orderBy: { nextAttempt: "asc" },
      take: limit,
    });
    const jobs: Job[] = [];
    for (const d of found) {
      // Conditional update: only one worker can take each job.
      const { count } = await db.delivery.updateMany({
        where: { id: d.id, status: d.status, ...free },
        data: { lockedUntil: new Date(now.getTime() + 120000) },
      });
      if (count) jobs.push(d as Job);
    }
    return jobs;
  },
  async finish(job, patch) {
    await db.delivery.update({
      where: { id: job.id },
      data: { ...patch, lockedUntil: null },
    });
    if (job.channel !== "sheet") {
      const mails = await db.delivery.findMany({
        where: { leadId: job.leadId, channel: { not: "sheet" } },
      });
      await db.lead.update({
        where: { id: job.leadId },
        data: {
          mail: mails.map((m) => `${m.channel}: ${m.status}`).join(", "),
        },
      });
      // Refresh the sheet so its email status column stays current.
      await db.delivery.updateMany({
        where: { leadId: job.leadId, channel: "sheet", status: "sent" },
        data: { status: "pending", attempts: 0, nextAttempt: new Date() },
      });
    }
  },
  async log(job, message) {
    const lead = await db.lead.findUnique({
      where: { id: job.leadId },
      select: { ref: true },
    });
    await db.errorLog.create({
      data: { ref: lead?.ref || "", step: job.channel, message },
    });
  },
};

async function send(job: Job): Promise<Outcome> {
  const lead = await db.lead.findUnique({
    where: { id: job.leadId },
    omit: { document: true },
  });
  if (!lead?.ref) return { status: "skipped", reason: "No reference" };
  const category = lead.category as Category;
  const s: Submission = {
    ref: lead.ref,
    category,
    details: lead.details as Record<string, string>,
    source: lead.source,
    created: lead.created,
  };
  const sheet = categories[category].sheet;
  if (job.channel === "sheet") {
    if (!scriptReady())
      return { status: "failed", reason: "Apps Script is not configured" };
    const r = await script("row", {
      sheet,
      master: categories[category].business,
      ref: lead.ref,
      values: sheetRow({
        ...s,
        utm: (lead.utm || {}) as Record<string, string>,
        mail: lead.mail,
      }),
    });
    return r.ok
      ? { status: "sent" }
      : { status: "failed", reason: r.error || "Sheet write rejected" };
  }
  if (job.channel === "team")
    return sendMail(
      teamMail(s, process.env.BUSINESS_EMAIL || "valthorglobalmain@gmail.com"),
      lead.ref + ":team",
      sheet,
      false,
    );
  // Limit acknowledgements per address so the form cannot be used to flood someone's inbox.
  const recent = await db.delivery.count({
    where: {
      channel: "customer",
      status: "sent",
      sentAt: { gt: new Date(Date.now() - 86400000) },
      lead: {
        details: {
          path: ["Business email"],
          equals: s.details["Business email"],
        },
      },
    },
  });
  if (recent >= 3)
    return { status: "skipped", reason: "Daily limit for this address" };
  return sendMail(customerMail(s), lead.ref + ":customer", sheet, true);
}

async function flushErrors() {
  if (!scriptReady()) return;
  const rows = await db.errorLog.findMany({
    where: { synced: false },
    take: 20,
    orderBy: { created: "asc" },
  });
  for (const e of rows) {
    const r = await script("error", {
      id: e.id,
      created: e.created.toISOString(),
      ref: e.ref,
      step: e.step,
      message: e.message,
    });
    if (r.ok)
      await db.errorLog.update({ where: { id: e.id }, data: { synced: true } });
  }
}

export async function processOutbox(leadId?: string) {
  const done = await deliver(queue, send, { leadId });
  // Second pass picks up sheet rows re-queued after email statuses changed.
  if (leadId) await deliver(queue, send, { leadId });
  await flushErrors().catch(() => {});
  return done;
}
