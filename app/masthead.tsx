import Link from "next/link";
import { core } from "../lib/data";
import { Orbit } from "./orbit";

const intros: Record<string, string> = {
  about:
    "Business consultants and technology specialists based in Coimbatore, India.",
  services:
    "Choose a service to see how we work, what we deliver and where to start.",
  industries:
    "Explore the challenges we tackle in your sector, from the factory floor to the front desk.",
  solutions:
    "Start with the outcome you want. We’ll help you choose a practical first step.",
  insights:
    "Business consulting guides from Coimbatore on B2B sales, manufacturing, digital marketing and AI automation.",
  approach:
    "Six steps from the first conversation to a change your team can sustain.",
  academy:
    "Hands-on programmes built around real decisions, tools and everyday work.",
  careers: "Join the people behind VALTHOR.",
  assessment:
    "Answer a few questions to see where your business could improve.",
  faq: "What to expect when you work with us.",
  "start-a-project":
    "Walk us through your priorities, requirements and timeline.",
  privacy: "How we handle your information and the choices you have.",
  terms: "Guidelines for using our website and resources.",
};
export function Masthead({
  kind,
  id,
  title,
}: {
  kind: string;
  id: string;
  title: string;
}) {
  const variant = Object.keys(core).indexOf(kind) + id.length;
  return (
    <div className="mast">
      <div className="mast-copy">
        <Link className="return-link" href={id ? "/" + kind : "/"}>
          <span aria-hidden>↖</span>
          {id ? core[kind] : "VALTHOR"}
        </Link>
        <h1
          aria-label={title}
          className={
            title.length > 25 ? "long" : title.length > 12 ? "medium" : ""
          }
        >
          {title.split(" ").map((word, i, words) => (
            <span key={i} className="word-window">
              <span className="rise">
                {i === words.length - 1 ? (
                  <>
                    {word.replace(/[?!.]$/, "")}
                    <em>{word.match(/[?!.]$/)?.[0] ?? "."}</em>
                  </>
                ) : (
                  word
                )}
              </span>
              {i < words.length - 1 ? " " : ""}
            </span>
          ))}
        </h1>
        {!id && intros[kind] && <p>{intros[kind]}</p>}
      </div>
      <div className="orbit-frame">
        <Orbit variant={variant} />
      </div>
      <a
        href="#overview"
        aria-label="Scroll to page content"
        className="down-link"
      >
        ↓
      </a>
    </div>
  );
}
