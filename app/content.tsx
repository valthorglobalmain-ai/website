import { articleFor } from "../lib/journal";
import { articlePhotoAlt, servicePhotoAlt } from "../lib/photo-alt";
import { Featured } from "./featured";
import { SocialLinks } from "./social-links";
import { ServicesFilm } from "./services-film";
import "./home.css";
import { examples } from "../lib/examples";
import Link from "next/link";
import { CTA, Arrow, Method, Discovery, Expertise, Sculpture } from "./ui";
import { lists, services, slug, num, core, sectors } from "../lib/data";
import { Enquiry, Assessment } from "./forms";
import {
  legalEnabled,
  legalServicePath,
  legalSolutionPath,
  legalDisclaimer,
  legalImplementation,
  legalScenario,
  legalFaq,
  legalSolutionHeadline,
  legalSolutionCapabilities,
  legalRelatedServices,
  legalRelatedIndustries,
  legalShortDescription,
} from "../lib/legal";
import { type Entry } from "../lib/db";
export function Rows({
  kind,
  posts = [],
  home = false,
}: {
  kind: string;
  posts?: Entry[];
  home?: boolean;
}) {
  const arr = [
    ...(lists[kind] || []),
    ...posts
      .filter((p) => p.path.startsWith(kind + "/"))
      .map((p) => [p.title, p.body, p.path]),
  ];
  if (kind === "insights")
    return (
      <div className="articles">
        {arr.map(([title, id, path], i) => (
          <Link
            key={i}
            href={
              i < lists.insights.length
                ? "/insights/" + slug(title)
                : "/" + path
            }
          >
            <img
              loading="lazy"
              alt={articlePhotoAlt[articleFor(title)?.image] ?? ""}
              src={
                articleFor(title)?.image ||
                posts.find((post) => post.path === path)?.media ||
                "/visuals/22.webp"
              }
            />
            <b>{services[+id]?.name || "Insight"}</b>
            <h3>{articleFor(title)?.headline ?? title} ↗</h3>
          </Link>
        ))}
      </div>
    );
  return arr.map(([title, p, x], i) => {
    const added = i >= (lists[kind]?.length || 0),
      url = added ? "/" + x : "/" + kind + "/" + slug(title);
    return ["industries", "academy"].includes(kind) && !added ? (
      <details key={i}>
        <summary>{title}</summary>
        <h3>{p}</h3>
        <p>
          {kind === "academy" ? x : "A starting point is to " + arr[i][3] + "."}
        </p>
        <CTA href={url}>Explore {title}</CTA>
      </details>
    ) : (
      <Link key={i} className="row" href={url}>
        {!home && kind === "work" && (
          <img
            loading="lazy"
            alt=""
            src={"/visuals/" + [16, 17, 18, 19, 13][i % 5] + ".webp"}
          />
        )}
        <b>{num(i)}</b>
        {title}
        <Arrow />
      </Link>
    );
  });
}
export function Closing() {
  return (
    <section className="closing">
      <h2>
        Let’s talk
        <br />
        business<em>.</em>
      </h2>
      <p>
        Tell us where your business is facing challenges.
        <br />
        Let’s explore what can be improved.
      </p>
      <CTA href="/contact">Start a conversation</CTA>
      <div className="fan" aria-hidden>
        {[9, 11, 2].map((i) => (
          <img key={i} alt="" loading="lazy" src={"/visuals/" + i + ".webp"} />
        ))}
      </div>
    </section>
  );
}
export const about =
  "VALTHOR brings business consulting, technology, marketing and people development together in Coimbatore, India. We start by following the work, listening to your team and identifying where time, money or opportunities are lost.";
export function Home({ posts }: { posts: Entry[] }) {
  return (
    <>
      <div className="hero">
        <div className="film-hero">
          <div className="copy">
            <div className="tag">Business Consulting &amp; Technology</div>
            <h1>
              <span className="headline-mask">
                <span className="headline-word">WE SOLVE</span>
              </span>
              <br />
              <span className="headline-mask">
                <span className="headline-word">BUSINESS</span>
              </span>{" "}
              <br />
              <span className="headline-mask">
                <span className="headline-word">
                  PROBLEMS<em>.</em>
                </span>
              </span>
            </h1>
            <p>
              {legalEnabled
                ? "From business strategy and technology to marketing, workforce development and compliance coordination, we help organisations overcome challenges and build sustainable growth."
                : "From business strategy and technology to marketing and workforce development, we help organisations overcome challenges and build sustainable growth."}
            </p>
            <div className="buttons">
              <CTA href="/contact">Discuss your business</CTA>
              <CTA plain href="#services">
                Explore our services
              </CTA>
            </div>
          </div>
          <ServicesFilm />
        </div>
        <div className="stage">
          <Sculpture />
          <Featured />
        </div>
        <a href="#problems" className="scroll">
          <span /> Scroll to explore
        </a>
        <div className="location">
          <i />
          Coimbatore, India
        </div>
      </div>
      <section id="problems">
        <h2>
          What’s holding
          <br />
          your business back<em>?</em>
        </h2>
        <Discovery />
      </section>
      <section className="split">
        <img
          loading="lazy"
          className="cover"
          src="/visuals/22.webp"
          alt="People working on laptops around a long conference table"
        />
        <div>
          <b>About VALTHOR</b>
          <h2>
            Understanding your business is where we begin<em>.</em>
          </h2>
          <p>{about}</p>
          <CTA href="/about">Discover VALTHOR</CTA>
        </div>
      </section>
      <section id="services">
        <h2>
          Our expertise<em>.</em>
        </h2>
        <Expertise />
        <CTA href="/services">Explore all services</CTA>
      </section>
      <section>
        <h2>
          Business transformation<em>.</em>
        </h2>
        <Method />
        <CTA href="/approach">Understand our approach</CTA>
      </section>
      {[
        ["industries", "Built around your industry", "Explore industries"],
        ["solutions", "What’s your business goal?", "Explore solutions"],
        ["work", "Problems. Solutions. Outcomes", "Explore business scenarios"],
        ["academy", "Build skills. Build capability", "Explore programmes"],
        [
          "assessment",
          "How healthy is your business?",
          "Take the free assessment",
        ],
        ["insights", "Insights", "Explore insights"],
      ].map(([k, t, c]) => (
        <section key={k} data-kind={k}>
          <b>
            {k === "work"
              ? "Illustrative business scenarios"
              : k === "academy"
                ? "VALTHOR Academy"
                : core[k]}
          </b>
          <h2>
            {t}
            <em>{!t.endsWith("?") && "."}</em>
          </h2>
          {k === "assessment" ? (
            <p>
              Review eight business practices and download a private summary of
              where to focus next.
            </p>
          ) : (
            <div className={"lists " + k}>
              <Rows kind={k} posts={posts} home />
            </div>
          )}
          <div className="buttons">
            <CTA href={"/" + k}>{c}</CTA>
            {k === "academy" && (
              <CTA plain href="/services/training#enquire">
                Request corporate training
              </CTA>
            )}
          </div>
        </section>
      ))}
      <Closing />
    </>
  );
}
export function Blocks({ items }: { items: string[][] }) {
  return items.map(([t, p], i) => (
    <article className="blockrow" key={t}>
      <span aria-hidden>{num(i)}</span>
      <h3>{t}</h3>
      <p>{p}</p>
    </article>
  ));
}
export function FAQ({ pairs }: { pairs: string[][] }) {
  return pairs.map(([q, a]) => (
    <details key={q}>
      <summary>{q}</summary>
      <p>{a}</p>
    </details>
  ));
}
function Related({ id, summary }: { id: number; summary?: string }) {
  const s = services[id];
  return (
    <Link className="row" href={s.url}>
      {summary ? (
        <span>
          {s.title}
          <small className="block">{summary}</small>
        </span>
      ) : (
        s.title
      )}
      <Arrow />
    </Link>
  );
}
export function Body({
  kind,
  id,
  posts,
}: {
  kind: string;
  id: string;
  posts: Entry[];
}) {
  const path = kind + "/" + id,
    custom = posts.find((p) => p.path === path),
    s = services.find((s) => s.url === "/" + path);
  const r = lists[kind]?.find((a) => slug(a[0]) === id);
  const legal = path === legalServicePath;
  if (s)
    return (
      <>
        <div className="split">
          <img
            className="cover"
            alt={servicePhotoAlt[s.i]}
            src={"/visuals/" + s.i + ".webp"}
          />
          <div>
            <h3>{s.intro}</h3>
            <p>
              {s.problem} {s.cause}
            </p>
            <CTA href="#enquire">{s.cta}</CTA>
          </div>
        </div>
        <section>
          <h2>Capabilities</h2>
          {s.i === 8 && (
            <p>
              We support internal operational decisions. Tax, audit, investment
              and regulated financial advice are outside this scope.
            </p>
          )}
          {legal && <p>{legalDisclaimer}</p>}
          <ul className="columns">
            {s.items.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
        <Blocks
          items={[
            ["Our approach", s.plan],
            ["What you receive", s.output + "."],
            [
              "Implementation",
              legal
                ? legalImplementation
                : "Agree a baseline, trial the change with a named owner, then review exceptions and document the rollout.",
            ],
            ["Potential benefits", s.benefit + "."],
            [
              "Illustrative scenario",
              legal
                ? legalScenario
                : examples[s.i][0] +
                  " Track " +
                  examples[s.i][1] +
                  " during the pilot.",
            ],
          ]}
        />
        <Link className="row" href={"/industries/" + slug(s.industry)}>
          {s.industry}
          <Arrow />
        </Link>
        <Related id={s.related} />
        {legalEnabled && !legal && legalRelatedServices[s.i] && (
          <Related id={12} summary={legalRelatedServices[s.i]} />
        )}
        {legal && (
          <Link className="row" href={"/" + legalSolutionPath}>
            Manage My Business Compliance <Arrow />
          </Link>
        )}
        <FAQ
          pairs={
            legal
              ? legalFaq
              : [
                  [
                    "Where do we start with " + s.name.toLowerCase() + "?",
                    s.plan,
                  ],
                  [
                    "What should we bring?",
                    "Bring " +
                      examples[s.i][2] +
                      ". Remove confidential information first.",
                  ],
                ]
          }
        />
        <Enquiry subject={s.title} />
      </>
    );
  if (custom && !r)
    return (
      <Enquiry
        subject={custom.title}
        kind={kind === "careers" ? "application" : "contact"}
      />
    );
  if (r) {
    const [a, b, c, d, e, f, g, h] = r;
    if (kind === "industries")
      return (
        <>
          <p>
            {b}. In {a.toLowerCase()}, a useful indicator is {g}.
          </p>
          <Blocks
            items={[
              ["Operations", "Address " + c + "."],
              ["Technology", "One practical option is to " + d + "."],
              ["Workforce", "Start with one team and " + e + "."],
              ["Marketing", "To reach buyers, " + f + "."],
            ]}
          />
          <Related id={+h} />
          {legalEnabled && legalRelatedIndustries.includes(id) && (
            <Related id={12} />
          )}
          <FAQ
            pairs={[
              [
                "What could a pilot in " + a.toLowerCase() + " look like?",
                "Choose one location, " +
                  d +
                  " and compare " +
                  g +
                  " before and after the trial.",
              ],
              [
                "What should the team practise?",
                "We recommend you " + e + " and review exceptions weekly.",
              ],
            ]}
          />
          <Enquiry subject={a} />
        </>
      );
    if (kind === "solutions" && path === legalSolutionPath && legalEnabled)
      return (
        <>
          <h2>{legalSolutionHeadline}</h2>
          <p>{c}</p>
          <section>
            <h2>Capabilities</h2>
            <p>{legalDisclaimer}</p>
            <ul className="columns">
              {legalSolutionCapabilities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          <Blocks
            items={[
              ["A practical first step", services[+b].plan],
              [
                "Measure progress",
                "Track " +
                  d +
                  " before and after a pilot, allowing for changes in workload.",
              ],
            ]}
          />
          {[12, 0, 10, 1, 11].map((service) => (
            <Related key={service} id={service} />
          ))}
          <Enquiry subject={a} />
        </>
      );
    if (kind === "solutions")
      return (
        <>
          <p>{c}</p>
          <Blocks
            items={[
              ["A practical first step", services[+b].plan],
              [
                "Measure progress",
                "Track " +
                  d +
                  " before and after a pilot, allowing for changes in workload.",
              ],
            ]}
          />
          <Related id={+b} />
          <Enquiry subject={a} />
        </>
      );
    if (kind === "work")
      return (
        <>
          <b>Illustrative scenario • No client results claimed</b>
          <Blocks
            items={[
              ["Situation", b],
              [
                "Problem",
                [
                  services[4].problem,
                  "Applicants receive conflicting replies.",
                  "Stock shown as available cannot be picked.",
                  services[5].problem,
                  "Urgent issues wait behind routine requests.",
                ][lists.work.indexOf(r)],
              ],
              [
                "Root cause",
                [
                  services[4].cause,
                  "No shared applicant record links channels.",
                  "Pending returns are counted as saleable stock.",
                  services[5].cause,
                  "The inbox is ordered by arrival time alone.",
                ][lists.work.indexOf(r)],
              ],
              ["Proposed solution", services[+c].output],
              ["Implementation", d],
              ["Success metrics", e],
            ]}
          />
          <Related id={+c} />
        </>
      );
    if (kind === "academy")
      return (
        <>
          <p>{c}</p>
          <h3>Programme design</h3>
          <p>
            We tailor the exercises to the group’s starting skills. Agree a task
            with the facilitator, practise in pairs and submit a second attempt
            for feedback.
          </p>
          <Related id={5} />
          <Enquiry subject={b} />
        </>
      );
    const post = articleFor(a);
    return (
      <article className="story">
        <div className="byline">By VALTHOR · {services[+b].name}</div>
        <p>{post.description}</p>
        <img alt={articlePhotoAlt[post.image]} src={post.image} />
        {r.slice(2).map((x, i) => (
          <section key={x}>
            <h2>{post.sections[i]}</h2>
            <p>{x}</p>
            {i === 1 && (
              <aside>
                <strong>Worked example</strong>
                <p>{post.example}</p>
              </aside>
            )}
          </section>
        ))}
        <p>{post.takeaway}</p>
        <div className="topics">
          {post.topics.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <h2>Explore further</h2>
        <Link
          className="row"
          href={
            "/insights/" +
            slug(
              lists.insights[
                (lists.insights.indexOf(r) + 1) % lists.insights.length
              ][0],
            )
          }
        >
          {
            articleFor(
              lists.insights[
                (lists.insights.indexOf(r) + 1) % lists.insights.length
              ][0],
            ).headline
          }
          <Arrow />
        </Link>
        <Related id={+b} />
      </article>
    );
  }
  switch (kind) {
    case "services":
      return <Expertise />;
    case "approach":
      return <Method />;
    case "assessment":
      return <Assessment />;
    case "start-a-project":
      return <Enquiry kind="project" />;
    case "contact":
      return (
        <>
          <p>
            Coimbatore, Tamil Nadu, India. Tell us what you want to improve and
            how to reach you.
          </p>
          <p>
            Email us at{" "}
            <a href="mailto:contact@valthorglobal.com">
              <u>contact@valthorglobal.com</u>
            </a>
          </p>
            <SocialLinks />
          {legalEnabled && <Related id={12} summary={legalShortDescription} />}
          <Enquiry />
        </>
      );
    case "about":
      return (
        <>
          <div className="split">
            <p>{about}</p>
            <img
              src="/visuals/20.webp"
              alt={articlePhotoAlt["/visuals/20.webp"]}
            />
          </div>
          {legalEnabled && <Related id={12} summary={legalShortDescription} />}
          <Blocks
            items={[
              [
                "Our purpose",
                "A stalled sale can start with a delayed estimate on the factory floor. We bring the teams involved together to find the cause before recommending a change.",
              ],
              [
                "Mission",
                "Help organisations grow revenue, control unnecessary costs and build skills through practical changes they can measure.",
              ],
              [
                "Vision",
                "We want growing businesses in India and abroad to make sound decisions independently as their operations become more complex.",
              ],
              [
                "Values",
                "Integrity and accountability guide how we report results. We pair innovation with precision, adaptability and continuous improvement. Customer success determines what we measure.",
              ],
              [
                "Commitment",
                "We agree on scope, owners and measures with you. We document the work so your team can maintain it.",
              ],
            ]}
          />
          <CTA href="/approach">Our approach</CTA>
        </>
      );
    case "faq":
      return (
        <FAQ
          pairs={[
            [
              "Where is VALTHOR based?",
              "We are based in Coimbatore, Tamil Nadu, India and work with businesses in India and international markets.",
            ],
            [
              "Can we start with a single problem?",
              "Yes. Bring a recent example, the teams involved and the outcome you want.",
            ],
            [
              "How is scope agreed?",
              "We review dependencies, deliverables, timelines and cost with you before implementation.",
            ],
            [
              "Are the scenarios client projects?",
              "No. They illustrate possible engagements and measures.",
            ],
            [
              "Can training use our workflows?",
              "Yes. We can build exercises around anonymised examples from your team.",
            ],
          ]}
        />
      );
    case "privacy":
      return (
        <Blocks
          items={[
            [
              "Information collected",
              "When you submit a form, VALTHOR stores the details and optional documents you provide to respond to your request, evaluate an application or plan work. Form details are also recorded in our Google Workspace tools, and confirmation emails are sent through Google or Resend. Avoid including sensitive records.",
            ],
            [
              "Processing",
              "Authorised staff can review enquiries. Hosting, database and email providers process the data needed to deliver these functions. We use limited request information to restrict abuse.",
            ],
            [
              "Your choices",
              "Assessment answers remain in your browser unless you choose to share them. Session storage controls the introductory animation. Contact us through the contact page to request access, correction or deletion.",
            ],
          ]}
        />
      );
    case "terms":
      return (
        <Blocks
          items={[
            [
              "Use of this site",
              "Use these materials for business evaluation. Do not interfere with the website or submit information you are not authorised to share.",
            ],
            [
              "Scope",
              "Scenarios are illustrative. Assessments are indicative and do not guarantee commercial results. Engagement scope and fees require a separate agreement.",
            ],
            [
              "Content",
              "Please obtain permission before redistributing VALTHOR materials. Contact us with questions about permitted uses.",
            ],
          ]}
        />
      );
    case "careers":
      if (!posts.some((p) => p.path.startsWith("careers/")))
        return (
          <p>
            There are no published openings at present. Future roles and
            application requirements will appear here.
          </p>
        );
    default:
      return (
        <>
          {kind === "work" && (
            <p>
              Illustrative scenarios only. These plans describe possible
              interventions and measures, without claiming client results.
            </p>
          )}
          <div className={"lists " + kind}>
            <Rows kind={kind} posts={posts} />
          </div>
        </>
      );
  }
}
