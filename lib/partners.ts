import { z } from "zod";
export const specialties = [
  "Creative & Marketing",
  "Technology",
  "Training & Education",
  "Consulting & Industry Networks",
];
export const models = [
  "Service exchange",
  "Referrals",
  "Joint delivery",
  "White-label delivery",
  "Technology partnership",
];
export const proposalFields = [
  "Full name",
  "Business email",
  "Organisation",
  "Expertise",
  "Preferred model",
  "What you offer",
  "What you need in return",
  "Portfolio URL",
  "City",
  "Phone number",
  "Preferred timeline",
  "Consent",
];
export const optionalFields = proposalFields.slice(7, 11);
export const partnerChoices: Record<string, string[]> = {
  Expertise: [...specialties, "Other"],
  "Preferred model": [...models, "Help me choose"],
};
export function partnerError(field: string, value: unknown) {
  const v = typeof value === "string" ? value.trim() : "";
  if (field === "Consent")
    return value === "yes"
      ? ""
      : "Please agree to be contacted about your proposal.";
  if (!v)
    return optionalFields.includes(field) ? "" : "This field is required.";
  if (
    v.length >
    (field.startsWith("What") ? 2000 : field === "Portfolio URL" ? 500 : 180)
  )
    return "Please shorten your answer.";
  if (partnerChoices[field] && !partnerChoices[field].includes(v))
    return "Choose a listed option.";
  if (field === "Business email" && !z.email().safeParse(v).success)
    return "Enter a valid email address.";
  if (
    field === "Portfolio URL" &&
    !z.url({ protocol: /^https?$/ }).safeParse(v).success
  )
    return "Enter a link starting with https:// or http://.";
  if (
    field === "Phone number" &&
    (!/^\+?[\d ()-]{7,24}$/.test(v) || v.replace(/\D/g, "").length < 7)
  )
    return "Enter a valid phone number.";
  return "";
}
