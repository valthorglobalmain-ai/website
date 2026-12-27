import { db, allowed } from "../../../lib/db";
import { fields, validate } from "../../../lib/fields";
import { proposalFields, partnerError } from "../../../lib/partners";
import { createHash } from "node:crypto";
import { z } from "zod";
import { Resend } from "resend";
const reply = (message: string, status = 400) =>
  Response.json({ message }, { status });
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
    const keys = partner ? proposalFields : fields(kind);
    const check = partner ? partnerError : validate;
    if (p.fax || (!partner && !p.subject) || keys.some((k) => check(k, p[k])))
      return reply("Check the required fields and consent.");
    const details = Object.fromEntries(
      (partner ? keys : [...keys, "subject", "summary"]).map((k) => [
        k,
        p[k]?.trim() || "",
      ]),
    );
    if (partner) {
      details.source = "Partner Network";
      details.subject = "Partnership proposal";
      details["Business email"] = details["Business email"].toLowerCase();
    }
    const file = form.get("file");
    let document: Uint8Array<ArrayBuffer> | undefined;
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
    const fingerprint = createHash("sha256")
      .update(JSON.stringify([kind, details]))
      .digest("hex");
    const { id } = await db.lead.create({
      data: { kind, details, fingerprint, document },
    });
    let sent = false;
    try {
      const {
        RESEND_API_KEY,
        MAIL_FROM: from,
        BUSINESS_EMAIL: to,
      } = process.env;
      if (from && to && RESEND_API_KEY) {
        const resend = new Resend(RESEND_API_KEY);
        const result = await Promise.all([
          resend.emails.send({
            from,
            to,
            subject: partner
              ? "Partner Network — New partnership proposal"
              : "New VALTHOR " + kind,
            text: "Review record " + id + " in your dashboard.",
          }),
          resend.emails.send({
            from,
            to: details["Business email"],
            subject: "VALTHOR has received your request",
            text:
              "Thank you for contacting VALTHOR. Your request has been recorded for review. Reference " +
              id,
          }),
        ]);
        sent = result.every((x) => !x.error);
      }
      await db.lead.update({
        where: { id },
        data: { mail: sent ? "accepted" : "check delivery" },
      });
    } catch {}
    return reply(
      sent
        ? "Request saved. Confirmation email submitted for delivery."
        : "Request saved. Email delivery could not be confirmed.",
      201,
    );
  } catch (e) {
    if (e instanceof z.ZodError || e instanceof SyntaxError)
      return reply("Invalid submission.");
    if ((e as { code?: string }).code === "P2002")
      return reply("This request is already recorded.", 409);
    return reply("Unable to confirm receipt. Please try again later.", 503);
  }
}
