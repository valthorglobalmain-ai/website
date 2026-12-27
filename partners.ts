import { z } from "zod";
export const specialties = [
  "Creative & Marketing",
  "Technology",
  "Training & Education",
  "Consulting & Industry Networks",
];
export const models = [
  "Service Exchange",
  "Referral Partnership",
  "Joint Project Delivery",
  "White-Label Partnership",
  "Technology Partnership",
  "Training Partnership",
  "Strategic Alliance",
];
export const proposalFields = [
  "Full name",
  "Business email",
  "Organisation",
  "Designation",
  "Expertise",
  "Preferred model",
  "Industry",
  "Years of experience",
  "Team size",
  "What you offer",
  "What you need in return",
  "Proposed collaboration",
  "Expected deliverables",
  "Website",
  "Portfolio URL",
  "LinkedIn URL",
  "City",
  "Phone number",
  "Preferred timeline",
  "Additional information",
  "Consent",
];
export const optionalFields = [
  "Designation",
  "Industry",
  "Years of experience",
  "Team size",
  "Proposed collaboration",
  "Expected deliverables",
  "Website",
  "Portfolio URL",
  "LinkedIn URL",
  "City",
  "Phone number",
  "Preferred timeline",
  "Additional information",
];
export const longFields = [
  "What you offer",
  "What you need in return",
  "Proposed collaboration",
  "Expected deliverables",
  "Additional information",
];
export const urlFields = ["Website", "Portfolio URL", "LinkedIn URL"];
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
    (longFields.includes(field) ? 2000 : urlFields.includes(field) ? 500 : 180)
  )
    return "Please shorten your answer.";
  if (partnerChoices[field] && !partnerChoices[field].includes(v))
    return "Choose a listed option.";
  if (field === "Business email" && !z.email().safeParse(v).success)
    return "Enter a valid email address.";
  if (
    urlFields.includes(field) &&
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
