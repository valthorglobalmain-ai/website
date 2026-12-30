// Shared, build-scoped release gate. Never enable "live" before professional
// review and explicit publication approval. Preview must use isolated data.
const mode = process.env.NEXT_PUBLIC_LEGAL_COMPLIANCE_MODE;
export const legalLive = mode === "live";
export const legalPreview = mode === "preview";
export const legalEnabled = legalLive || legalPreview;
export const legalServiceId = "legal-compliance";
export const legalServicePath = "services/" + legalServiceId;
export const legalSolutionPath = "solutions/manage-my-business-compliance";
export const legalPaths = [legalServicePath, legalSolutionPath];
export const legalName = "Legal & Compliance";
export const legalTitle = "Legal & Business Compliance Support";
export const legalSolutionName = "Manage My Business Compliance";
export const legalHeadline = "Keep your business prepared for its obligations.";
export const legalShortDescription =
  "Organise business documentation, coordinate professional requirements and stay ahead of compliance deadlines.";
export const legalProblem =
  "Registration requirements are unclear. Agreements remain pending.";
export const legalCause =
  "Compliance deadlines are missed because documentation and responsibilities are scattered across the business.";
export const legalApproach =
  "Understand your business structure, organise existing documentation, identify outstanding administrative requirements and coordinate appropriate professional reviews.";
export const legalOutput =
  "A structured documentation checklist, compliance calendar, responsibility matrix, renewal tracker and progress reporting framework";
export const legalBenefit =
  "Improved visibility into compliance obligations, fewer administrative delays, clearer accountability and better business preparedness";
export const legalImplementation =
  "Organise supporting documents, assign internal responsibilities, coordinate independent professional reviews and track agreed deadlines through a centralised process.";
export const legalScenario =
  "A technology startup preparing to launch its first software product needs company registration, founder agreements, trademark protection and website policies. Valthor organises the documentation, establishes a progress tracker and coordinates requirements with independently engaged qualified professionals. The founder receives a consolidated view of pending activities, responsibilities and upcoming deadlines.";
export const legalDisclaimer =
  "Valthor provides administrative, documentation and compliance coordination support. Legal advice, legal drafting, representation and regulated professional services are undertaken by independently engaged qualified professionals. Valthor does not practise law or establish an advocate-client relationship.";
export const legalFaq = [
  [
    "Where do we start with legal and compliance support?",
    "We begin by understanding your business structure, current documentation and administrative requirements. We then organise the next steps and identify where independent professional assistance may be required.",
  ],
  [
    "Does Valthor provide legal advice?",
    "Valthor provides administrative and compliance coordination support. Legal advice and representation are provided by independently engaged qualified legal professionals.",
  ],
  [
    "Can you assist with business registration?",
    "We can help organise documentation, coordinate the registration process and track progress with the relevant qualified professionals.",
  ],
  [
    "Can you assist with trademark registration?",
    "We support document collection, application coordination and progress tracking. Professional assessments and regulated services are handled independently by appropriately qualified professionals.",
  ],
  [
    "Can you support ongoing compliance management?",
    "We can establish compliance calendars, renewal reminders, documentation systems and internal responsibility tracking processes based on your business requirements.",
  ],
  [
    "How are professional fees handled?",
    "Administrative and coordination charges are communicated separately. Independent professionals determine and collect their own professional fees directly from clients.",
  ],
  [
    "What should we prepare before contacting Valthor?",
    "A brief description of your business, its current stage and the type of support required is sufficient for an initial discussion. Please avoid submitting confidential legal documents or sensitive information through the enquiry form.",
  ],
];
export const legalSolutionHeadline = "Bring business compliance under control.";
export const legalSolutionProblem =
  "Important registrations, renewals and documents are managed across different people, spreadsheets and communication channels. Deadlines become difficult to track and responsibilities remain unclear.";
export const legalSolutionCapabilities = [
  "Documentation organisation",
  "Compliance calendar setup",
  "Renewal tracking",
  "Responsibility allocation",
  "Professional coordination",
  "Administrative workflow improvement",
  "Compliance reporting",
];
export const legalRelatedServices: Record<number, string> = {
  0: "Business establishment support and organisational compliance planning.",
  1: "Website policies, software licensing documentation and data privacy coordination.",
  6: "Employment documentation, HR policy coordination and workplace compliance support.",
  8: "Administrative compliance tracking and regulatory documentation coordination.",
  9: "Brand protection coordination and trademark documentation support.",
  10: "Compliance governance, responsibility management and internal documentation systems.",
  11: "Business registration, founder documentation and intellectual property coordination.",
};
export const legalRelatedIndustries = [
  "startups",
  "technology",
  "professional-services",
  "manufacturing",
  "retail",
  "e-commerce",
];
export const legalNeed = "Manage legal and compliance requirements";
export const legalDetailField = "Compliance requirements";
export const legalDetailChoices = [
  "Register a new business",
  "Coordinate trademark registration",
  "Organise business documentation",
  "Manage agreements and contracts",
  "Coordinate employment documentation",
  "Manage regulatory requirements",
  "Track licences and renewals",
  "Establish a compliance calendar",
  "Coordinate digital compliance requirements",
  "Other business compliance requirements",
];
export const legalNotice =
  "Please provide only a general description of your requirement. Do not submit confidential legal documents, identification records or sensitive case details through this form.";
export const legalSeoTitle = "Legal & Compliance Support for Businesses";
export const legalSeoDescription =
  "Organise business documentation, coordinate registration requirements and manage compliance deadlines with Valthor's business support services in India.";
export function isLegalEnquiry(need?: string, subject?: string) {
  return (
    need === legalNeed ||
    subject === legalTitle ||
    subject === legalSolutionName
  );
}
