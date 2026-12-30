import { lists, services, slug } from "./data";
import { journal } from "./journal";
import { legalServicePath, legalSeoTitle, legalSeoDescription } from "./legal";
export const base = new URL(
  process.env.SITE_URL || "https://www.valthorglobal.com",
).origin;
const descriptions: Record<string, string> = {
  "": "VALTHOR helps businesses in Coimbatore and across India improve sales, streamline operations, build software and train teams through business consulting.",
  about:
    "Meet VALTHOR, a business consulting and technology team based in Coimbatore, Tamil Nadu. Learn how we work with your people to solve operational problems.",
  services:
    "Explore VALTHOR’s business consulting, custom software, AI automation, digital marketing, recruitment and training services in Coimbatore.",
  industries:
    "Explore business consulting for manufacturing, textiles, education, retail and other industries. See practical ways to improve operations and customer service.",
  solutions:
    "Choose your business goal and find a practical route to higher revenue, lower operating costs, better workflows or stronger teams.",
  insights:
    "Read the VALTHOR business consulting blog for practical guides on B2B sales, AI automation, factory operations and digital marketing from Coimbatore.",
  approach:
    "See how VALTHOR identifies business problems, designs solutions, runs a pilot and measures results through six consulting stages.",
  work: "Explore illustrative business consulting projects covering industrial sales, inventory, employee onboarding, admissions and customer support.",
  academy:
    "Browse practical corporate training, technical workshops and employability programmes from VALTHOR Academy in Coimbatore.",
  careers:
    "Explore career opportunities with VALTHOR in Coimbatore and find current job openings and application requirements.",
  assessment:
    "Take an eight-question business health assessment covering sales, operations, technology and people. Get an indicative score and suggested actions.",
  faq: "Find answers about VALTHOR consulting projects, fees, scope, training and working with our Coimbatore team.",
  contact:
    "Contact VALTHOR in Coimbatore, Tamil Nadu to discuss business consulting, software development, digital marketing or employee training.",
  "start-a-project":
    "Start a project with VALTHOR. Share your business needs, timeline and budget so our team can plan the next steps.",
  privacy:
    "Learn how VALTHOR handles personal information, enquiries, applications and assessment answers, and how to request correction or deletion.",
  terms:
    "Read the terms for using VALTHOR’s website, consulting resources, illustrative scenarios and self-assessment tools.",
};
export function searchCopy(
  kind: string,
  id: string,
  title: string,
  body?: string,
) {
  const article = kind === "insights" ? journal[id] : undefined;
  const service =
    kind === "services"
      ? services.find((s) => s.url === "/services/" + id)
      : undefined;
  const row = lists[kind]?.find((r) => slug(r[0]) === id);
  const legal = kind + "/" + id === legalServicePath;
  const heading =
    (legal ? legalSeoTitle : undefined) ||
    article?.headline ||
    (!id && kind === "insights"
      ? "Business Consulting Blog & Insights"
      : service
        ? title + " in Coimbatore"
        : kind === "industries" && id
          ? title + " Business Consulting"
          : title);
  let copy = descriptions[kind];
  if (service)
    copy =
      service.title +
      " from VALTHOR. " +
      service.intro +
      " " +
      service.items.slice(0, 3).join(", ") +
      ".";
  else if (row) {
    if (kind === "industries")
      copy =
        "Consulting for " +
        title.toLowerCase() +
        " teams. Learn how to " +
        row[3] +
        " and track " +
        row[6] +
        ".";
    if (kind === "solutions" || kind === "academy") copy = row[2];
    if (kind === "work")
      copy = "Illustrative project: " + row[1] + " " + row[3];
  }
  const raw = (
    legal
      ? legalSeoDescription
      : body?.trim() || article?.description || copy || title
  ).replace(/\s+/g, " ");
  const description =
    raw.length > 160 ? raw.slice(0, 157).replace(/\s+\S*$/, "") + "…" : raw;
  return { heading, description, article, service };
}
