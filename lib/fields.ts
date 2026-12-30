import { z } from "zod";
import {
  legalEnabled,
  legalNeed,
  legalDetailField,
  legalDetailChoices,
} from "./legal.ts";
export const needs = [
  "Grow my business",
  "Generate more sales",
  "Improve marketing",
  "Build software",
  "Automate operations",
  "Recruit employees",
  "Train my team",
  "Reduce business costs",
  "Start a business",
  ...(legalEnabled ? [legalNeed] : []),
  "Something else",
];
export const stages = [
  "New",
  "Contacted",
  "Qualified",
  "Meeting Scheduled",
  "Proposal Sent",
  "Negotiation",
  "Converted",
  "Lost",
  "Follow-up Required",
  "On Hold",
];
export const steps = [
  ["Need"],
  ["Company name", "Industry", "Company size", "Location", "Website"],
  ["Problem description", "Expected outcome", "Current workflow"],
  ["Budget range", "Expected timeline", "Preferred engagement model"],
  [
    "Full name",
    "Business email",
    "Phone number",
    "Preferred contact method",
    "Consent",
  ],
];
export const choices: Record<string, string[]> = {
  Need: needs,
  ...(legalEnabled ? { [legalDetailField]: legalDetailChoices } : {}),
  "Company size": ["1–10", "11–50", "51–250", "251+"],
  "Preferred engagement model": [
    "Project",
    "Ongoing support",
    "Advisory",
    "Undecided",
  ],
  "Preferred contact method": ["Email", "Phone"],
};
export function validate(k: string, value: unknown) {
  const v = z.string().trim().min(1).max(4000).safeParse(value);
  if ((k === "Website" || (legalEnabled && k === legalDetailField)) && !value)
    return "";
  if (k === "Consent" && value !== "yes") return "Consent is required.";
  if (typeof value !== "string" || !value.trim())
    return "This field is required.";
  if (!v.success) return "Enter a value up to 4,000 characters.";
  if (k === "Business email" && !z.email().safeParse(v.data).success)
    return "Enter a valid email.";
  if (k === "Phone number" && !/^\+?[\d ()-]{7,24}$/.test(v.data))
    return "Enter a valid phone number.";
  if (
    k === "Website" &&
    !z.url({ protocol: /^https?$/ }).safeParse(v.data).success
  )
    return "Include https:// in your website address.";
  if (choices[k] && !choices[k].includes(v.data)) return "Choose an option.";
  return "";
}
export const fields = (k: string, need?: string) =>
  k === "project"
    ? [
        ...steps.flat(),
        ...(legalEnabled && need === legalNeed ? [legalDetailField] : []),
      ]
    : ["Full name", "Business email", "Message", "Consent"];
