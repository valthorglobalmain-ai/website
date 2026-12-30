// Pure helpers for submissions. No framework or database imports, so tests can load them directly.
export const categories = {
  enquiry: {
    prefix: "ENQ",
    label: "Business Enquiry",
    sheet: "enquiries",
    business: true,
  },
  service: {
    prefix: "SRV",
    label: "Service Enquiry",
    sheet: "enquiries",
    business: true,
  },
  training: {
    prefix: "TRN",
    label: "Training Enquiry",
    sheet: "enquiries",
    business: true,
  },
  project: {
    prefix: "PRJ",
    label: "Project Request",
    sheet: "projects",
    business: true,
  },
  assessment: {
    prefix: "ASM",
    label: "Assessment Result",
    sheet: "assessments",
    business: true,
  },
  partnership: {
    prefix: "PAR",
    label: "Partnership Application",
    sheet: "partnerships",
    business: true,
  },
  application: {
    prefix: "JOB",
    label: "Job Application",
    sheet: "careers",
    business: false,
  },
} as const;
export type Category = keyof typeof categories;

export function categorise(kind: string, source: string): Category {
  if (kind !== "contact") return kind as Category;
  if (/^\/(academy(\/|$)|services\/training$)/.test(source)) return "training";
  if (source.startsWith("/services/")) return "service";
  return "enquiry";
}

export function ist(date: Date) {
  const s = new Date(date.getTime() + 19800000).toISOString();
  return { date: s.slice(0, 10), time: s.slice(11, 19), year: s.slice(0, 4) };
}

// Preview and development share the live Sheets and mail log, so their references
// are marked to stop them matching (and suppressing) real production ones.
export const formatRef = (
  category: Category,
  year: string,
  n: number,
  env = process.env.VERCEL_ENV,
) =>
  `${env === "preview" || env === "development" ? "TEST-" : ""}VAL-${categories[category].prefix}-${year}-${String(n).padStart(4, "0")}`;

// Removes control characters (keeps tab and newline).
export const clean = (value: string) =>
  value.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim();

export const cleanSource = (value: unknown) =>
  typeof value === "string" && /^\/[a-zA-Z0-9\-_/]{0,200}$/.test(value)
    ? value
    : "";

export function cleanUtm(input: Record<string, string>) {
  const out: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign"])
    if (input[k]) out[k] = clean(input[k]).slice(0, 100);
  return out;
}
