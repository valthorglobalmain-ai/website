import { timingSafeEqual } from "node:crypto";
import { processOutbox } from "../../../../lib/outbox";

export const maxDuration = 60;

// Retries queued deliveries. Called every 10 minutes by the Apps Script trigger.
export async function POST(req: Request) {
  const secret = Buffer.from(process.env.CRON_SECRET || "");
  const given = Buffer.from(
    req.headers.get("authorization")?.replace(/^Bearer /, "") || "",
  );
  if (
    secret.length < 32 ||
    secret.length !== given.length ||
    !timingSafeEqual(secret, given)
  )
    return Response.json({ error: "Access denied" }, { status: 401 });
  try {
    return Response.json({ processed: await processOutbox() });
  } catch {
    return Response.json({ error: "Delivery run failed" }, { status: 503 });
  }
}
