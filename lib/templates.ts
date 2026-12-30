import { categories, ist, type Category } from "./submission.ts";
import { isLegalEnquiry } from "./legal.ts";

const isLegal = (s: Submission) =>
  isLegalEnquiry(s.details.Need, s.details.subject);

export type Submission = {
  ref: string;
  category: Category;
  details: Record<string, string>;
  source: string;
  created: Date;
};
export type Mail = {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
};

export const esc = (v: string) =>
  v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const assets = () =>
  process.env.EMAIL_ASSET_URL || "https://valthorglobal.vercel.app";
export const site = "www.valthorglobal.com";

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f2f2f2;font-family:Arial,Helvetica,sans-serif;color:#111">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff">
<tr><td style="background:#000;padding:22px 28px;border-bottom:4px solid #d71920"><img src="${esc(assets())}/logo.png" width="150" alt="VALTHOR" style="display:block;color:#fff;font-size:22px;font-weight:bold"></td></tr>
<tr><td style="padding:28px;font-size:15px;line-height:1.6"><h1 style="font-size:20px;margin:0 0 18px">${esc(title)}</h1>${body}</td></tr>
<tr><td style="background:#000;color:#fff;padding:18px 28px;font-size:12px">THE FORCE BEHIND GROWTH.<br><a href="https://${site}" style="color:#ff6b70">${site}</a></td></tr>
</table></td></tr></table></body></html>`;
}

// Single line, no links: stops the acknowledgement being used to relay spam.
const safeName = (name = "") =>
  name
    .replace(/\s+/g, " ")
    .replace(/(https?:\/\/|www\.)\S*/gi, "")
    .trim()
    .slice(0, 80) || "there";

export function subjectFor(s: Submission) {
  const d = s.details;
  const who =
    (s.category === "application" ? d.subject : "") ||
    d.Organisation ||
    d["Company name"] ||
    d["Full name"];
  const label = isLegal(s)
    ? "Legal & Compliance Enquiry"
    : categories[s.category].label;
  return `[VALTHOR] New ${label} — ${String(who).replace(/\s+/g, " ").slice(0, 90)}`;
}

export function teamMail(s: Submission, to: string): Mail {
  const when = ist(s.created);
  const email = s.details["Business email"];
  const rows: [string, string][] = [
    ["Submission ID", s.ref],
    ["Form category", categories[s.category].label],
    ["Submitted", `${when.date} ${when.time} IST`],
    ["Source page", s.source || "Unknown"],
    ...Object.entries(s.details).filter(([k, v]) => v && k !== "Consent"),
    ["Consent", s.details.Consent === "yes" ? "Given" : "Not recorded"],
  ];
  const cell = (k: string, v: string) => {
    if (k === "Business email")
      return `<a href="mailto:${esc(encodeURI(v))}">${esc(v)}</a>`;
    if (k === "Phone number")
      return `<a href="tel:${esc(v.replace(/[^\d+]/g, ""))}">${esc(v)}</a>`;
    return esc(v).replace(/\n/g, "<br>");
  };
  return {
    to,
    replyTo: email,
    subject: subjectFor(s),
    // {{SHEET_URL}} is filled in by Apps Script, so private links never pass through this app.
    text:
      rows.map(([k, v]) => `${k}: ${v}`).join("\n") +
      "\n\nSheet: {{SHEET_URL}}",
    html: layout(
      `New ${categories[s.category].label}`,
      `<table role="presentation" width="100%" cellpadding="8" cellspacing="0" style="border-collapse:collapse;font-size:14px">${rows
        .map(
          ([k, v]) =>
            `<tr><td style="border-bottom:1px solid #ddd;font-weight:bold;vertical-align:top;width:35%">${esc(k)}</td><td style="border-bottom:1px solid #ddd;word-break:break-word">${cell(k, v)}</td></tr>`,
        )
        .join(
          "",
        )}</table><p><a href="{{SHEET_URL}}" style="background:#d71920;color:#fff;padding:10px 18px;text-decoration:none;display:inline-block">Open Google Sheet</a></p>`,
    ),
  };
}

type Copy = {
  subject: string;
  lines: string[];
  refLabel: string;
  sign: string;
};
const general: Copy = {
  subject: "Thank You for Connecting With VALTHOR",
  lines: [
    "Thank you for reaching out to VALTHOR GLOBAL.",
    "We have received your enquiry and will review your requirements carefully.",
    "Our team will get in touch to discuss how we can support your objectives.",
  ],
  refLabel: "Reference ID",
  sign: "Team VALTHOR GLOBAL",
};
export const customerCopy: Record<Category, Copy> = {
  enquiry: general,
  service: {
    ...general,
    subject: "We Have Received Your Service Enquiry | VALTHOR",
    lines: [
      "Thank you for your interest in our services.",
      "We have received your enquiry and will review what you want to improve.",
      "Our team will get in touch to discuss a suitable next step.",
    ],
  },
  training: {
    ...general,
    subject: "Your Training Enquiry Has Been Received | VALTHOR",
    lines: [
      "Thank you for your interest in training with VALTHOR GLOBAL.",
      "We have received your enquiry and will review your team's needs.",
      "Our team will get in touch to discuss programme options.",
    ],
  },
  project: {
    ...general,
    subject: "Your Project Request Has Been Received | VALTHOR",
    lines: [
      "Thank you for telling us about your project.",
      "We have received your request and will review the scope, timeline and expected outcome.",
      "Our team will get in touch with questions or a proposed next step.",
    ],
  },
  assessment: {
    ...general,
    subject: "Your Assessment Summary Has Been Received | VALTHOR",
    lines: [
      "Thank you for sharing your self-assessment with VALTHOR GLOBAL.",
      "We have received your summary and will review the areas that need attention.",
      "Our team will get in touch to discuss them.",
    ],
  },
  partnership: {
    subject: "Your Partnership Application Has Been Received | VALTHOR",
    lines: [
      "Thank you for expressing your interest in joining the VALTHOR Partner Network.",
      "We have successfully received your partnership application.",
      "Our team will review your expertise, proposed collaboration and potential opportunities for working together.",
      "We appreciate your interest in building meaningful business partnerships with us.",
    ],
    refLabel: "Application Reference",
    sign: "Strategic Partnerships Team\nVALTHOR GLOBAL",
  },
  application: {
    subject: "Your Application Has Been Received | VALTHOR",
    lines: [
      "Thank you for applying to VALTHOR GLOBAL.",
      "We have received your application and will review it against the role requirements.",
      "We will contact you if we need more information or would like to arrange a conversation.",
    ],
    refLabel: "Application Reference",
    sign: "Recruitment Team\nVALTHOR GLOBAL",
  },
};

export function customerMail(s: Submission): Mail {
  const base = customerCopy[s.category];
  const c = isLegal(s)
    ? {
        ...base,
        lines: [
          "Thank you for contacting VALTHOR about compliance coordination.",
          "Your request has been recorded for review.",
        ],
      }
    : base;
  const hello = `Dear ${safeName(s.details["Full name"])},`;
  const ref = `${c.refLabel}: ${s.ref}`;
  return {
    to: s.details["Business email"],
    subject: c.subject,
    text: [
      hello,
      ...c.lines,
      ref,
      `Regards,\n${c.sign}`,
      "THE FORCE BEHIND GROWTH.",
      site,
    ].join("\n\n"),
    html: layout(
      c.subject.replace(" | VALTHOR", ""),
      `<p>${esc(hello)}</p>${c.lines.map((l) => `<p>${esc(l)}</p>`).join("")}<p><strong>${esc(ref)}</strong></p><p>Regards,<br>${esc(c.sign).replace("&#10;", "<br>").replace("\n", "<br>")}</p>`,
    ),
  };
}
