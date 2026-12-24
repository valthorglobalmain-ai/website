import { slug } from "./data";

export const journal: Record<
  string,
  {
    image: string;
    headline: string;
    description: string;
    topics: string[];
    sections: string[];
    example: string;
    takeaway: string;
  }
> = {
  "where-do-your-quotations-go-quiet": {
    image: "/visuals/12.webp",
    headline: "How to follow up on B2B sales quotations",
    description:
      "Find out why sales quotes stall. Use a ten-quote review to identify technical blockers, assign follow-ups and measure quotation conversion.",
    topics: ["B2B sales", "Quotation follow-up", "Sales pipeline management"],
    sections: [
      "Audit ten unanswered quotes",
      "Separate technical questions from buying decisions",
      "Review quotation conversion by age",
    ],
    example:
      "A pump buyer asks for a revised specification on Tuesday. Sales sends a reminder on Friday, but the buyer still needs the performance curve. Record the missing document as the next action, give engineering a due date and have sales confirm receipt.",
    takeaway:
      "For a consistent conversion rate, group quotes by the month they were sent. Divide the number accepted within 30 days by all quotes sent that month. Compare groups only after each has had the full 30 days.",
  },
  "which-tasks-should-ai-hand-back": {
    image: "/visuals/13.webp",
    headline: "AI workflow automation: when to involve a human",
    description:
      "Plan human review for AI workflows. Sort routine requests from exceptions, test routing decisions and track errors before automating customer support.",
    topics: ["AI workflow automation", "Human review", "Customer support"],
    sections: [
      "Identify decisions that need judgement",
      "Build a human approval queue",
      "Test the cost of a wrong decision",
    ],
    example:
      "An order status request can go to a tracking lookup. A request to change the delivery address after dispatch needs a person who can verify the buyer and check carrier restrictions. A message containing both requests belongs in the review queue.",
    takeaway:
      "Keep a test set of tricky messages. Record the expected destination, the suggested destination and the reason for each override. Repeat the test after a policy change or a model update.",
  },
  "a-better-measure-of-factory-flow": {
    image: "/visuals/14.webp",
    headline: "How to reduce manufacturing lead time",
    description:
      "Measure factory waiting time from order release to dispatch, locate production bottlenecks and test smaller batches without overlooking quality.",
    topics: [
      "Manufacturing lead time",
      "Production bottlenecks",
      "Operations consulting",
    ],
    sections: [
      "Trace an order back from dispatch",
      "Measure queue time separately",
      "Test a smaller batch on one shift",
    ],
    example:
      "Consider a batch released at 9 am and ready for dispatch at 5 pm. If machining takes two hours and inspection takes one, five hours remain unexplained. Mark each transfer, approval and queue before deciding where to intervene.",
    takeaway:
      "Record the time a batch reaches inspection and the time inspection starts. Review the longest waits with the shift supervisor. If batches arrive together just before a break, a release schedule may help more than a faster machine.",
  },
  "what-happens-after-a-campaign-click": {
    image: "/visuals/15.webp",
    headline: "How to measure digital marketing lead quality",
    description:
      "Connect ad spend to sales outcomes. Learn how to calculate cost per qualified lead and use rejected enquiries to improve digital marketing campaigns.",
    topics: ["Digital marketing", "Lead qualification", "Campaign measurement"],
    sections: [
      "Define a qualified sales lead",
      "Match the landing page to the offer",
      "Calculate cost per qualified lead",
    ],
    example:
      "Suppose a campaign costs ₹20,000 and generates 100 enquiries. The cost per enquiry is ₹200. If only 20 fit the agreed customer profile, the cost per qualified lead is ₹1,000. Use the second figure when comparing campaigns aimed at the same buyers.",
    takeaway:
      "Add a rejection reason to the sales handover. Review wrong location, wrong product and duplicate enquiries separately. Each points to a different fix in the ad, page or tracking setup.",
  },
  "choosing-a-business-consultant-in-coimbatore": {
    image: "/visuals/20.webp",
    headline: "Choosing a business consultant in Coimbatore",
    description:
      "A practical checklist for Coimbatore business owners comparing consulting firms, reviewing proposals and planning a measurable first project.",
    topics: [
      "Business consulting in Coimbatore",
      "SME strategy",
      "Project planning",
    ],
    sections: [
      "Bring a real operating problem",
      "Compare consulting proposals",
      "Agree on a review date",
    ],
    example:
      "Imagine a Coimbatore engineering supplier with a full order book and shrinking margins. Ask each consultant to explain how they would trace the cost of one rush order, including overtime, rework and expedited transport. Compare the evidence each asks for.",
    takeaway:
      "Before signing, ask who will work with your staff, which records they need, what the first deliverable contains and which decisions stay with you. Agree on the conditions for expanding the project.",
  },
  "custom-software-or-off-the-shelf": {
    image: "/visuals/21.webp",
    headline: "Custom software or off-the-shelf tools?",
    description:
      "Compare custom software development with ready-made tools using a real workflow, integration costs, data export and ongoing support needs.",
    topics: [
      "Custom software development",
      "Business software",
      "Workflow integration",
    ],
    sections: [
      "Map the exceptions first",
      "Compare the full cost of ownership",
      "Test the handover",
    ],
    example:
      "A distributor needs a return to update available stock only after inspection. Ask a vendor to demonstrate a partial return with damaged items. Check whether the warehouse and accounts team can see the same result without a second spreadsheet.",
    takeaway:
      "Run the same test with each shortlisted tool. Include the cost of training, integrations and support in the comparison. Document any manual steps that will remain after launch.",
  },
};
export const articleFor = (title: string) => journal[slug(title)];
