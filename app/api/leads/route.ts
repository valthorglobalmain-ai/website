import { after } from "next/server";
import { db, allowed } from "../../../lib/db";
import { fields, validate } from "../../../lib/fields";
import {
  legalEnabled,
  legalPreview,
  legalDetailField,
  isLegalEnquiry,
} from "../../../lib/legal";
import { proposalFields, partnerError } from "../../../lib/partners";
import {
  categorise,
  clean,
  cleanSource,
  cleanUtm,
  formatRef,
  ist,
} from "../../../lib/submission";
import { processOutbox } from "../../../lib/outbox";
import { createHash } from "node:crypto";
import { z } from "zod";

export const maxDuration = 60;
const reply = (message: string, status = 400, ref?: string) =>
  Response.json({ message, ref }, { status });
// Sends queued email and sheet rows after the response. Failures stay queued for retry.
const dispatch = (id: string) =>
  after(async () => {
    try {
      await processOutbox(id);
    } catch {
      console.error("Delivery deferred to retry run");
    }
  });
export async function POST(req: Request) {
  const size = Number(req.headers.get("content-length"));
  if (!size || size > 2200000)
    return reply("Request too large. Attach a PDF under 2 MB.", 413);
  try {
    if (!process.env.DATABASE_URL)
      return reply(
        "Enquiries are currently unavailable. Nothing was saved. Please try again later.",
        503,
      );
    if (!(await allowed(req, "lead", 10)))
      return reply("Too many attempts. Try again in ten minutes.", 429);
    const form = await req.formData();
    const p = z
      .record(z.string(), z.string().max(4000))
      .parse(JSON.parse(String(form.get("payload"))));
    const kind = z
      .enum(["project", "contact", "assessment", "application", "partnership"])
      .parse(p.kind);
    const partner = kind === "partnership";
    const legal = !partner && isLegalEnquiry(p.Need, p.subject);
    if (legal && !legalEnabled)
      return reply("This service is not currently available.");
    if (!legal && p[legalDetailField])
      return reply("Choose the corresponding enquiry category.");
    const keys = partner ? proposalFields : fields(kind, p.Need);
    const check = partner ? partnerError : validate;
    if (p.fax || (!partner && !p.subject) || keys.some((k) => check(k, p[k])))
      return reply("Check the required fields and consent.");
    const details = Object.fromEntries(
      (partner ? keys : [...keys, "subject", "summary"]).map((k) => [
        k,
        clean(p[k] || ""),
      ]),
    );
    if (partner) {
      details.source = "Partner Network";
      details.subject = "Partnership proposal";
      details["Business email"] = details["Business email"].toLowerCase();
    }
    const file = form.get("file");
    let document: Uint8Array<ArrayBuffer> | undefined;
    if (file && legal)
      return reply("Please do not attach confidential legal documents.");
    if (file) {
      if (
        !(file instanceof File) ||
        file.type !== "application/pdf" ||
        file.size > 2097152 ||
        !["project", "application"].includes(kind)
      )
        return reply("Attach a PDF under 2 MB.");
      document = new Uint8Array(await file.arrayBuffer());
      const raw = Buffer.from(document).toString("latin1");
      if (
        !raw.startsWith("%PDF-") ||
        !raw.trimEnd().endsWith("%%EOF") ||
        /\/(JavaScript|JS|Launch|OpenAction|EmbeddedFile)\b/i.test(raw)
      )
        return reply("Use a plain PDF without active content.");
    }
    const source = partner ? "/partners" : cleanSource(p.source);
    const category = categorise(kind, source);
    const key = z.uuid().safeParse(p.idempotencyKey).data;
    const now = new Date();
    const { date, year } = ist(now);
    // The date makes this a same-day duplicate check, so a person can write again later.
    const fingerprint = createHash("sha256")
      .update(JSON.stringify([kind, details, date]))
      .update(document || "")
      .digest("hex");
    const findExisting = () => db.lead.findFirst({
      where: {
        OR: [...(key ? [{ idempotencyKey: key }] : []), { fingerprint }],
      },
      select: { id: true, ref: true },
    });
    const same = await findExisting();
    if (same?.ref) {
      dispatch(same.id);
      return reply("This request is already recorded.", 200, same.ref);
    }
    // One transaction: the reference, the record and its delivery jobs are saved together or not at all.
    const save = () => db.$transaction(async (tx) => {
      const counter = category + ":" + year;
      const [{ value }] = await tx.$queryRaw<{ value: number }[]>`
        INSERT INTO "Counter" ("key", "value") VALUES (${counter}, 1)
        ON CONFLICT ("key") DO UPDATE SET "value" = "Counter"."value" + 1
        RETURNING "value"`;
      return tx.lead.create({
        data: {
          kind,
          category,
          details,
          source,
          utm: cleanUtm(p),
          fingerprint,
          document,
          idempotencyKey: key,
          ref: formatRef(category, year, value),
          deliveries: {
            create: (legal && legalPreview
              ? ["sheet"] // Legal preview sends no email.
              : ["sheet", "team", "customer"]
            ).map((channel) => ({
              channel,
            })),
          },
        },
        select: { id: true, ref: true },
      });
    });
    // A concurrent request may have committed after the initial lookup.
    const lead = await save().catch(async (error) => {
      if (error.code !== "P2002") throw error;
      const existing = await findExisting();
      if (!existing?.ref) throw error;
      return { ...existing, duplicate: true };
    });
    if ("duplicate" in lead)
      return reply("This request is already recorded.", 200, lead.ref!);
    dispatch(lead.id);
    return reply("Your submission has been received.", 201, lead.ref!);
  } catch (e) {
    if (e instanceof z.ZodError || e instanceof SyntaxError)
      return reply("Invalid submission.");
    if ((e as { code?: string }).code === "P2002")
      return reply("This request is already recorded.", 409);
    const code = (e as { code?: string }).code || "unknown";
    console.error("Submission not saved", code);
    await db.errorLog
      .create({
        data: {
          step: "capture",
          message: "Submission not saved (" + code + ")",
        },
      })
      .catch(() => {});
    return reply("Unable to confirm receipt. Please try again later.", 503);
  }
}
