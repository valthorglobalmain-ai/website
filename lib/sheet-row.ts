import { categories, ist } from "./submission.ts";
import type { Submission } from "./templates.ts";

// Keys are the column headers in integrations/apps-script/Code.gs.
export function sheetRow(
  s: Submission & { utm?: Record<string, string>; mail: string },
) {
  const d = s.details;
  const when = ist(s.created);
  const need =
    d.Need ||
    d["Preferred model"] ||
    (s.category === "service" || s.category === "training" ? d.subject : "");
  const row: Record<string, string> = {
    "Submission ID": s.ref,
    "Submission Date": when.date,
    "Submission Time": when.time,
    "Full Name": d["Full name"],
    "Company Name": d.Organisation || d["Company name"],
    "Email Address": d["Business email"],
    "Phone Number": d["Phone number"],
    Website: d.Website,
    City: d.City || d.Location,
    Industry: d.Industry,
    "Service Interested In": need,
    Budget: d["Budget range"],
    Requirements: [
      d["Problem description"],
      d["Expected outcome"],
      d["Current workflow"],
      d["What you need in return"],
    ]
      .filter(Boolean)
      .join("\n\n"),
    Message: d.Message || d.summary,
    "Form Type": categories[s.category].label,
    "Source Page": s.source,
    "UTM Source": s.utm?.utm_source || "",
    "UTM Medium": s.utm?.utm_medium || "",
    "UTM Campaign": s.utm?.utm_campaign || "",
    "Consent Status": d.Consent === "yes" ? "Given" : "Not recorded",
    "Email Notification Status": s.mail,
    "All Submitted Fields": Object.entries(d)
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n"),
  };
  if (s.category === "partnership")
    Object.assign(row, {
      "Partnership ID": s.ref,
      "Applicant Name": d["Full name"],
      "Organization Name": d.Organisation,
      Designation: d.Designation,
      Email: d["Business email"],
      "Mobile Number": d["Phone number"],
      "Portfolio URL": d["Portfolio URL"],
      "LinkedIn URL": d["LinkedIn URL"],
      "Business Location": d.City,
      "Core Expertise": d.Expertise,
      "Years of Experience": d["Years of experience"],
      "Team Size": d["Team size"],
      "Partnership Model": d["Preferred model"],
      "Services They Offer": d["What you offer"],
      "Services They Require": d["What you need in return"],
      "Proposed Collaboration": d["Proposed collaboration"],
      "Expected Deliverables": d["Expected deliverables"],
      "Preferred Timeline": d["Preferred timeline"],
      "Additional Information": d["Additional information"],
    });
  return Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v || ""]));
}
