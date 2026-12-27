import { createHmac } from "node:crypto";
import { Resend } from "resend";
import type { Mail } from "./templates";
import type { Outcome } from "./deliver";

export const scriptReady = () =>
  Boolean(process.env.APPS_SCRIPT_URL && process.env.APPS_SCRIPT_SECRET);

export async function script(action: string, data: unknown) {
  const payload = JSON.stringify({ action, data });
  const ts = String(Date.now());
  const sig = createHmac("sha256", process.env.APPS_SCRIPT_SECRET!)
    .update(ts + "." + payload)
    .digest("hex");
  const res = await fetch(process.env.APPS_SCRIPT_URL!, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ ts, sig, payload }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error("Apps Script returned HTTP " + res.status);
  return (await res.json()) as { ok: boolean; quota?: boolean; error?: string };
}

export const mailProvider = () =>
  process.env.EMAIL_PROVIDER || (scriptReady() ? "apps-script" : "resend");

export async function sendMail(
  mail: Mail,
  key: string,
  sheet: string,
  customer: boolean,
): Promise<Outcome> {
  if (mailProvider() === "apps-script") {
    if (!scriptReady())
      return { status: "failed", reason: "Apps Script is not configured" };
    const r = await script("mail", { ...mail, key, sheet, customer });
    if (r.ok) return { status: "sent" };
    return r.quota
      ? { status: "quota" }
      : {
          status: "failed",
          reason: r.error || "Apps Script rejected the email",
        };
  }
  const { RESEND_API_KEY, MAIL_FROM: from } = process.env;
  if (!RESEND_API_KEY || !from)
    return { status: "failed", reason: "Resend is not configured" };
  const fill = (v: string) =>
    v.replaceAll("{{SHEET_URL}}", "https://drive.google.com/drive/my-drive");
  const r = await new Resend(RESEND_API_KEY).emails.send(
    {
      from,
      to: mail.to,
      replyTo: mail.replyTo,
      subject: mail.subject,
      text: fill(mail.text),
      html: fill(mail.html),
    },
    { idempotencyKey: key },
  );
  if (!r.error) return { status: "sent" };
  return /quota/i.test(r.error.name)
    ? { status: "quota" }
    : { status: "failed", reason: r.error.message };
}
