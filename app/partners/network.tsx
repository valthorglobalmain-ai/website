"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { models, specialties } from "../../lib/partners";
import { ProjectArt, PilotArt } from "./illustration";
import { Proposal } from "./proposal";
import { Arrow, Logo } from "../ui";

const exchanges = [
  [
    "Photography or marketing campaigns",
    "Web development and lead tracking",
    "Build a hotel room gallery with an enquiry form that tracks each request.",
  ],
  [
    "Specialist integrations",
    "Business analysis and user training",
    "Automate a sales follow-up when a quote goes unanswered.",
  ],
  [
    "Subject expertise or a learner network",
    "Practical project briefs and feedback",
    "Run a hands-on automation workshop using a real business task.",
  ],
  [
    "Sector knowledge and industry connections",
    "Process mapping and software development",
    "Test a new client onboarding process with one team.",
  ],
];
const ways = [
  [
    "Trade clearly scoped deliverables of agreed value. Each side gets a capability it needs.",
    "A photographer licenses a photo shoot in exchange for a studio portfolio page.",
  ],
  [
    "Introduce a client with their permission. Agree on referral terms before the introduction so both sides know what to expect.",
    "A consultant introduces a retailer who needs an inventory system to our software team.",
  ],
  [
    "Split a client project by expertise and agree on one lead contact. The client gets a coordinated delivery plan.",
    "An agency manages a product launch while VALTHOR builds the ordering flow.",
  ],
  [
    "Add a specialist capability under your own brand. Confirm permissions, ownership and communication rules first.",
    "With the client’s approval, we build a booking tool under a design studio’s brand.",
  ],
  [
    "Keep technical support available with a defined monthly scope for software, integrations and maintenance.",
    "We maintain an academy’s enrolment integration and review support requests together each month.",
  ],
  [
    "Run a training programme together, with one side supplying the facilitator and the other the learners or material.",
    "A software firm and a training provider deliver a two-day workshop for a client’s operations team.",
  ],
  [
    "Plan a longer relationship across several projects, with agreed roles, review points and a way to end it.",
    "A consultancy and VALTHOR agree to assess a pipeline of manufacturing clients together and review results each quarter.",
  ],
];
const steps = [
  [
    "Share your proposal",
    "Tell us what you can deliver and where another skill would help.",
  ],
  [
    "Discuss the fit",
    "Compare the brief, the people involved and the time available.",
  ],
  [
    "Agree on scope and value",
    "Put deliverables, usage rights, expenses and approval criteria in writing.",
  ],
  [
    "Deliver and review",
    "Check both deliverables against the agreement and decide whether to continue.",
  ],
];
const questions = [
  [
    "Can freelancers apply?",
    "Yes. Independent professionals are welcome alongside agencies, institutions and established businesses.",
  ],
  [
    "Can we exchange services without cash?",
    "Yes, when both parties agree. Confirm the exchange value, expenses and how to cover any difference before starting.",
  ],
  [
    "How are deliverables valued?",
    "We compare the scope, effort, usage rights and external costs of each deliverable, then agree on its value in writing before work begins.",
  ],
  [
    "Who communicates with the client?",
    "We agree on one client contact for each project and decide who can approve changes.",
  ],
  [
    "Does applying guarantee work?",
    "No. Applications do not guarantee paid work or referrals. Both parties decide whether to proceed with each opportunity.",
  ],
];
const count = (i: number) => String(i + 1).padStart(2, "0");
export function Network({ canSubmit }: { canSubmit: boolean }) {
  const [choice, choose] = useState(0);
  const form = useForm<Record<string, string>>();
  const apply = (key: string, value: string) =>
    form.setValue(key, value, { shouldValidate: true, shouldDirty: true });
  return (
    <div className="partners">
      <section className="partner-hero">
        <div>
          <div className="kicker">VALTHOR PARTNER NETWORK</div>
          <h1>
            What could we build together<em>?</em>
          </h1>
          <p>
            Bring your strongest skill and tell us what’s missing from your next
            project. We can exchange services, share introductions or deliver
            client work together.
          </p>
          <div className="partner-actions">
            <a href="#proposal" className="partner-primary">
              Become a Partner <Arrow down />
            </a>
            <a href="#models">
              Explore partnership models <Arrow down />
            </a>
          </div>
        </div>
        <ProjectArt />
      </section>
      <section id="exchange">
        <div className="kicker">Skills exchange</div>
        <h2>
          What can we offer each other<em>?</em>
        </h2>
        <div className="exchange-grid">
          <div role="group" aria-label="Choose your expertise">
            {specialties.map((s, i) => (
              <button
                type="button"
                key={s}
                aria-pressed={i === choice}
                onClick={() => choose(i)}
              >
                <small>{count(i)}</small>
                {s}
                <Arrow />
              </button>
            ))}
          </div>
          <div>
            <dl aria-live="polite">
              {["You bring", "We bring", "First project"].map((label, i) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{exchanges[choice][i]}</dd>
                </div>
              ))}
            </dl>
            <a
              href="#proposal"
              className="partner-link"
              onClick={() => apply("Expertise", specialties[choice])}
            >
              Propose this exchange <Arrow />
            </a>
          </div>
        </div>
      </section>
      <section id="models" className="partner-columns">
        <div>
          <div className="kicker">Partnership models</div>
          <h2>
            Choose how we work together<em>.</em>
          </h2>
        </div>
        <div>
          {models.map((model, i) => (
            <details key={model}>
              <summary>
                <small>{count(i)}</small>
                {model}
              </summary>
              <p>{ways[i][0]}</p>
              <p>
                <strong>Example</strong> {ways[i][1]}
              </p>
              <a
                className="partner-link"
                href="#proposal"
                onClick={() => apply("Preferred model", model)}
              >
                Discuss this model <Arrow />
              </a>
            </details>
          ))}
        </div>
      </section>
      <section>
        <div className="kicker">The first project</div>
        <h2>
          How a pilot works<em>.</em>
        </h2>
        <ol>
          {steps.map(([title, copy], i) => (
            <li key={title}>
              <small>{count(i)}</small>
              <h3>{title}</h3>
              <p>{copy}</p>
            </li>
          ))}
        </ol>
        <div className="pilot">
          <PilotArt />
          <div>
            <div className="kicker">Example pilot</div>
            <p>
              A photography studio could exchange eight licensed hotel images
              for a one-page studio website built by VALTHOR. The hotel project
              requires separate approval and scope.
            </p>
          </div>
        </div>
      </section>
      <section className="partner-columns guide">
        <div>
          <h2>
            Partner guide<em>.</em>
          </h2>
          <p>
            Review the core models and walk through a sample hotel project, from
            the initial brief to handover.
          </p>
          <a
            href="/VALTHOR_Partner_Guide.pdf"
            download
            className="partner-link"
          >
            Download partner guide <Arrow down />
          </a>
          <small>PDF · 3 pages</small>
        </div>
        <div className="guide-card" aria-hidden="true">
          <Logo />
          <span>
            Partner
            <br />
            Network<em>.</em>
          </span>
          <small>THE FORCE BEHIND GROWTH.</small>
        </div>
      </section>
      <section className="partner-columns" id="proposal" tabIndex={-1}>
        <div>
          <div className="kicker">Become a partner</div>
          <h2>
            Tell us what you have in mind<em>.</em>
          </h2>
          <p>
            Start with one project. Please leave out financial details and
            confidential client information.
          </p>
        </div>
        <Proposal form={form} canSubmit={canSubmit} />
      </section>
      <section className="partner-columns">
        <div>
          <div className="kicker">FAQ</div>
          <h2>
            Common questions<em>.</em>
          </h2>
        </div>
        <div>
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="partner-end">
        <h2>
          Have a project in mind<em>?</em>
        </h2>
        <a className="partner-primary" href="#proposal">
          Become a Partner ↑
        </a>
        <div>
          <a href="https://www.linkedin.com/company/valthor-global/">
            LinkedIn ↗
          </a>
          <a href="https://www.valthorglobal.com">www.valthorglobal.com ↗</a>
        </div>
      </section>
    </div>
  );
}
