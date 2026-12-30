import catalog from "./catalog.json";
import {
  legalEnabled,
  legalName,
  legalHeadline,
  legalProblem,
  legalCause,
  legalApproach,
  legalOutput,
  legalBenefit,
  legalSolutionName,
  legalSolutionProblem,
  legalServiceId,
} from "./legal";
export const rows = (s: string) => s.split("\n").map((x) => x.split("|"));
export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
export const num = (i: number) => String(i + 1).padStart(2, "0");
export const services = rows(
  `Business Consulting|Choose where to invest next.|Growth has stalled despite a full order book.|Discounts and support costs are hidden in blended margins.|Rebuild contribution by customer and test one pricing change with account owners.|Segment profitability map and pricing playbook|More capacity for profitable orders|Schedule a business discussion|8|Manufacturing
Technology|Connect the systems behind daily work.|Teams retype the same order in three systems.|Each application assigns its own customer code.|Map identifiers, prototype an order API and reconcile a sample batch before switching over.|Integration specification, tested software and recovery guide|Less rekeying and fewer delivery errors|Discuss your software project|2|Logistics
Artificial Intelligence|Automate repeat decisions with human oversight.|Agents read every incoming document by hand.|Attachments arrive in different formats and exceptions have no queue.|Label a representative sample, compare extraction against human review and route uncertain fields to a named reviewer.|Evaluation set, exception workflow and monitoring dashboard|Shorter queues with a visible error rate|Discover automation opportunities|1|Healthcare
Marketing|Turn audience interest into qualified demand.|Campaigns attract clicks but few useful calls.|Campaign reports end before sales qualification.|Interview lost prospects, rewrite the offer for one segment and feed accepted leads back into campaign reviews.|Audience brief, landing page and attribution report|Better allocation of campaign spend|Request a marketing audit|4|Retail
Sales|Give every opportunity a clear next step.|Quotations go quiet after dispatch.|No one owns the next conversation.|Audit open proposals, assign an owner and test follow-up reminders with one territory.|Pipeline stages, call guides and weekly review board|Fewer forgotten quotes and clearer forecasts|Review your sales pipeline|3|Manufacturing
Training|Build skills people can use on the job.|Employees pass training but struggle on live tasks.|Practice differs from actual customer conversations.|Observe a shift, rehearse difficult cases and have supervisors score the next live task.|Role exercises, facilitator notes and competency rubric|Faster progress to independent work|Request a training programme|6|Education
Recruitment|Match people to the work that matters.|Vacancies stay open through repeated interviews.|Interviewers use different definitions of readiness.|Agree on job outcomes, introduce a work sample and calibrate scores before shortlisting.|Role profile, shortlist and onboarding plan|More consistent hiring decisions|Share your hiring requirements|5|Technology
Operations|Find delays from procurement to dispatch.|Orders ship late even when machines are busy.|Large batches wait between production stages.|Time handoffs on the floor, identify the longest queue and trial smaller batches on one line.|Process map, shift schedule and throughput board|Shorter waiting times and less work in progress|Request an operations assessment|8|Manufacturing
Finance|See where operating costs accumulate.|Revenue rises while available cash falls.|Payment terms and stock purchases are reviewed separately.|Align collections with purchase commitments and test delayed payment scenarios.|Rolling cash view, ageing report and expense review|Earlier warning of cash gaps|Review business costs|0|Retail
Creative|Make the offer easier to recognise.|Buyers cannot compare product variants.|Packaging and catalogues use inconsistent names.|Audit a product family, prototype a visual hierarchy and test it with buyers before rollout.|Identity guidelines, product templates and production assets|Clearer choices across channels|Discuss your brand|3|E-commerce
Management|Clarify ownership across departments.|Routine decisions wait for senior approval.|Escalation thresholds are unclear.|Trace recurring decisions, agree delegation limits and review exceptions after a pilot.|Responsibility matrix, review agenda and escalation rules|Faster decisions with clearer accountability|Discuss your organisation|5|Professional Services
Ventures|Test a new market before expanding.|A promising concept has no repeat buyers yet.|Interviews measure enthusiasm without testing purchase intent.|Define a narrow audience, run a paid pilot and compare delivery effort with repeat demand.|Validation plan, pilot economics and launch criteria|A better informed expansion decision|Discuss your expansion|0|Startups` +
    (legalEnabled
      ? "\n" +
        [
          legalName,
          legalHeadline,
          legalProblem,
          legalCause,
          legalApproach,
          legalOutput,
          legalBenefit,
          "Discuss your compliance requirements",
          "0",
          "Startups",
        ].join("|")
      : ""),
).map(
  (
    [
      name,
      intro,
      problem,
      cause,
      plan,
      output,
      benefit,
      cta,
      related,
      industry,
    ],
    i,
  ) => ({
    ...catalog[i],
    name,
    intro,
    problem,
    cause,
    plan,
    output,
    benefit,
    cta,
    related: +related,
    industry,
    url: "/services/" + (name === legalName ? legalServiceId : slug(name)),
    i,
  }),
);
export const sectors =
  rows(`Manufacturing|Industrial quotes expire while production slots shift|machine downtime and inventory gaps|connect quotations to live capacity and maintenance windows|train shift leads to log stoppages|publish capability sheets by tolerance|on-time dispatch|7
Textile and Garments|Sample approvals delay seasonal orders|shade variation between dye lots|trace rolls to approved swatches|coach inspectors on defect grading|share buyer-specific sample collections|first-pass acceptance|7
Education|Admissions enquiries drop between visits|duplicate academic records|link admissions to academic administration|build student interview skills with faculty|invite families to course demonstrations|visit-to-enrolment rate|5
Healthcare|Appointment requests go unanswered|rescheduling across departments|offer consent-based appointment reminders|rehearse reception handoffs|explain clinic access and availability|missed appointments|2
Retail|Discounts erode store margins|shelf stock differs from records|trigger stock counts from point-of-sale exceptions|coach staff on replenishment|test neighbourhood promotions|sell-through by store|8
E-commerce|Shoppers abandon baskets|returns arrive without reason codes|sync return reasons with product pages|train agents to classify fit issues|test size guides before checkout|return rate by variant|9
Logistics|Unreliable arrival estimates lose contracts|proof of delivery reaches billing late|capture signed delivery events on mobile|train dispatchers on route exceptions|show delivery coverage by lane|hours to invoice|1
Real Estate|Site visits rarely become offers|agents share outdated availability|connect unit status to the sales pipeline|practise buyer qualification|publish location-specific walkthroughs|offers per visit|4
Construction|Variation orders go unbilled|site approvals stay in chat threads|attach change requests to project budgets|coach site leads on sign-off|document completed construction stages|unapproved variation value|10
Hospitality|Rooms sell unevenly across channels|housekeeping updates arrive late|synchronise room readiness with bookings|practise service recovery|test direct booking packages|room turnaround time|5
Technology|Trials end before activation|support issues lack product context|connect usage events to support queues|coach teams on guided setup|create use-case walkthroughs|time to first completed task|6
Agriculture|Seasonal demand complicates pricing|produce loses quality in transit|track batches from harvest to collection|standardise grading at pickup|share availability calendars with buyers|spoilage by route|7
Professional Services|Scope grows beyond retainers|untracked revisions absorb specialist time|link time entries to approved scope|teach account leads to flag scope changes|explain engagement boundaries|hours per deliverable|10
Startups|Early interest fails to convert|founders manually onboard every account|instrument a self-service trial|document recurring setup decisions|test one buyer segment at a time|repeat usage|11
Restaurants and Food Businesses|Delivery commissions squeeze contribution|ingredient waste varies by shift|link recipes to purchasing and sales|train cooks on portion control|promote high-contribution combinations|waste per cover|8`);
export const goals = rows(
  `Increase My Revenue|4|Separate low enquiry volume from weak conversion. Count how many buyers move from first call to quote and from quote to payment.|quote acceptance
Reduce My Business Costs|8|Trace one product from purchase through returns. Include rework and time spent resolving exceptions before choosing a cost to remove.|cost per completed order
Automate My Business|2|Follow a repeated task through every handoff. Mark stable rules, sensitive decisions and exceptions that need a person.|manual minutes per case
Improve My Workforce|5|Choose one task that regularly needs correction. Observe it, agree a standard and practise it using real examples.|first-time task completion
Improve Business Management|10|Review the last five decisions that stalled. Agree which decisions belong to each role and when escalation is necessary.|decision turnaround time` +
    (legalEnabled
      ? "\n" +
        [
          legalSolutionName,
          "12",
          legalSolutionProblem,
          "outstanding obligations and renewal deadlines",
        ].join("|")
      : ""),
);
export const problems = rows(
  `Sales are not growing.|Quotes go unanswered|Promising deals expire|4
Operational costs are increasing.|Batches wait for inspection|Cash stays tied up in stock|7
Marketing is not generating quality leads.|Ads target an overly broad audience|Sales spends time filtering poor matches|3
Employees need better skills.|Training lacks supervised practice|Supervisors repeat corrections|5
Manual processes consume too much time.|Staff copy data across forms|Requests accumulate at peak times|2
Technology is slowing down operations.|Order systems use conflicting records|Dispatch needs manual checks|1
Customer enquiries are being lost.|Shared inboxes have no owners|Customers leave before a reply|4
Management lacks accurate business information.|Departments calculate totals differently|Reviews stall over conflicting figures|10
Recruitment takes too long.|Interview criteria change mid-search|Vacancies stretch existing teams|6
Expansion lacks a clear strategy.|Demand assumptions remain untested|Fixed costs grow ahead of orders|11` +
    (legalEnabled
      ? "\nBusiness compliance is difficult to manage.|Renewals are missed|Documents are scattered. Nobody has clear ownership of compliance deadlines|12"
      : ""),
);
export const stages =
  rows(`Discover|Understand the business and its challenges.|Walk through a recent order with the people who handled it.
Diagnose|Identify root causes and measure their impact.|Trace idle time to a specific approval and count affected orders.
Strategise|Develop a practical and commercially viable plan.|Compare the cost of delegation, scheduling and software changes.
Implement|Deploy people, processes and technology.|Pilot a revised approval rule with one team and keep a rollback path.
Measure|Evaluate improvements against agreed business metrics.|Compare wait times and error rates for similar orders.
Optimise|Continuously improve performance.|Review exceptions with supervisors before extending the change.`);
export const work =
  rows(`Following up industrial quotations|A manufacturer sends custom quotes by email.|4|Share a queue of ageing quotes, review overdue actions daily and record the reason for each loss.|response time and quote acceptance
Managing admissions enquiries|An institution receives the same question across multiple channels.|1|Consolidate contacts, route by course and test reminders before the next intake.|duplicate rate and time to first response
Reconciling distributor inventory|A distributor picks items while returns are still being checked.|7|Separate pending returns, scan each stock movement and reconcile one aisle daily.|stock variance and picking accuracy
Onboarding new employees|A growing team relies on informal shadowing.|5|Build role checklists, pair new hires with coaches and observe a first independent task.|time to proficiency and rework
Routing customer support requests|A support desk manually sorts repetitive tickets.|2|Label past tickets, test suggested routing in parallel and let agents override recommendations.|misrouting and time to resolution`);
export const academy =
  rows(`Corporate|Leading a productive team review|Bring a recurring agenda. Practise separating decisions from updates and leave with an action log.
Technical|Workflow automation lab|Map a repetitive spreadsheet task, build a test workflow and design a manual exception path.
Institutional|From classroom to interview|Turn a student project into a portfolio story and rehearse a structured interview with peer feedback.
Entrepreneurship|Testing a business idea|Design a buyer interview and a low-cost demand test. Define the evidence needed to proceed.`);
export const insights =
  rows(`Where do your quotations go quiet?|4|A monthly win rate hides the point where a conversation stops. Take the last ten quotes that went silent. Find the last action a buyer took, even if it was just a request for a revised drawing.|Separate quotes waiting for technical answers from quotes waiting for a buying decision. An engineer may resolve the first group faster than another sales call.|Give each open quote a next action and date. At the next review, compare the age of unresolved quotes in each group. Keep lost deals in the denominator.
Which tasks should AI hand back?|2|Start with exceptions. Ask two experienced operators to sort the same requests independently. Where they disagree, an automated answer may conceal an unresolved policy question.|Create three queues for routine work, ambiguous cases and decisions that require approval. Run the proposed system alongside human reviewers before it can affect customers.|Track errors by consequence. A misdirected invoice deserves separate attention even if most general enquiries reach the right team.
A better measure of factory flow|7|A busy machine can make a late order later. Walk backwards from dispatch and record where each batch waited. Include the overnight gaps between shifts.|Draw two lines for each order, one for processing and one for waiting. If a large queue sits before inspection, increasing upstream output may add to the delay.|Try releasing smaller batches during one shift. Compare similar products and include setup time, rejects and completed shipments in the review.
What happens after a campaign click?|3|Pick a campaign and ask sales which enquiries they accepted. Read the rejected enquiries together and name the most common mismatch.|If geography is the issue, show the service area before the form. If buyers want a different product, review the promise in the ad.|Change one element at a time. Compare cost per accepted enquiry over comparable buying cycles and check whether sales conversations advance.
Choosing a business consultant in Coimbatore|0|Pick one decision you need help making. A useful brief describes a customer, an order or a recurring delay. Include the impact on the business and what you have already tried.|Give each firm the same sample problem. Ask for a work plan, named team members and an example of a deliverable that your staff can use independently.|Choose a baseline before work starts. For example, compare the margin on similar orders before and after a pilot. Ask who will check whether the change lasts.
Custom software or off-the-shelf|1|Choose a frequent workflow and write down the last three times it went wrong. Standard software may handle the usual transaction well. The exceptions tell you how much configuration or custom development you need.|Compare licence fees, implementation, data migration and continuing maintenance over the same period. Count the staff time needed for any remaining manual work.|Ask a member of your team to export the records, correct a mistake and add a new user. Watch where they need vendor support.`);
export const core: Record<string, string> = {
  about: "About",
  services: "Services",
  industries: "Industries",
  solutions: "Solutions",
  insights: "Insights",
  approach: "Our approach",
  work: "Work",
  academy: "Academy",
  careers: "Careers",
  assessment: "Business health assessment",
  faq: "FAQ",
  contact: "Contact us",
  "start-a-project": "Start a project",
  privacy: "Privacy policy",
  terms: "Terms and conditions",
};
export const lists: Record<string, string[][]> = {
  industries: sectors,
  solutions: goals,
  work,
  academy,
  insights,
};
export const paths: Record<string, string> = {
  "": "Business Consulting & Technology in Coimbatore",
  ...core,
  ...Object.fromEntries(services.map((s) => [s.url.slice(1), s.title])),
  ...Object.fromEntries(
    Object.entries(lists).flatMap(([k, v]) =>
      v.map((r) => [k + "/" + slug(r[0]), k === "academy" ? r[1] : r[0]]),
    ),
  ),
};
export const groups: Record<string, number[]> = {
  Business: [0, 8, 10, 11, ...(legalEnabled ? [12] : [])],
  Technology: [1, 2, 7],
  Growth: [3, 4, 9],
  People: [6, 5],
};
