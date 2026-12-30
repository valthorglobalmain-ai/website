"use client";
import { useForm, useWatch } from "react-hook-form";
import { useState, useRef, useLayoutEffect } from "react";
import { gsap } from "gsap";
import { steps, choices, validate, fields } from "../lib/fields";
import { services, num } from "../lib/data";
import {
  legalEnabled,
  legalDetailField,
  legalNotice,
  legalNeed,
  isLegalEnquiry,
} from "../lib/legal";
import { motion, useReducedMotion } from "motion/react";
import { submissionMeta } from "../lib/attribution";
export function Enquiry({
  kind = "contact",
  subject = "General enquiry",
  summary = "",
}) {
  const [index, set] = useState(0),
    [error, fail] = useState(""),
    [done, finish] = useState(""),
    [file, attach] = useState<File>(),
    reduce = useReducedMotion(),
    [attempt] = useState(() => crypto.randomUUID());
  const project = kind === "project",
    pages = project ? steps : [fields(kind)];
  const {
    register,
    trigger,
    control,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
    handleSubmit,
  } = useForm<Record<string, string>>();
  const need = useWatch({ control, name: "Need" });
  const legal = legalEnabled && isLegalEnquiry(need, subject);
  const currentFields =
    project && index === 0 && legal
      ? [...pages[index], legalDetailField]
      : pages[index];
  async function send() {
    if (index < pages.length - 1) {
      if (await trigger(currentFields, { shouldFocus: true })) set(index + 1);
      return;
    }
    const values = { ...getValues() };
    if (!legal) delete values[legalDetailField];
    const data = new FormData();
    data.set(
      "payload",
      JSON.stringify({
        kind,
        subject,
        summary,
        ...values,
        ...submissionMeta(),
        idempotencyKey: attempt,
      }),
    );
    if (file && !legal) data.set("file", file);
    fail("");
    try {
      const res = await fetch("/api/leads", { method: "POST", body: data });
      const { message, ref } = await res.json();
      if (res.ok && ref) finish(ref);
      else fail(message);
    } catch {
      fail("Unable to confirm delivery. Check your connection and try again.");
    }
  }
  return (
    <form id="enquire" noValidate onSubmit={handleSubmit(send)}>
      <b>
        {project ? "Project enquiry" : subject}{" "}
        {project && " / " + num(index) + " of 05"}
      </b>
      {done ? (
        <p role="status">
          Thank you for connecting with VALTHOR.
          <br />
          Your submission has been received successfully.
          <br />
          Reference ID: {done}
        </p>
      ) : (
        <>
          <input hidden tabIndex={-1} autoComplete="off" {...register("fax")} />
          {project && <progress max={5} value={index + 1} />}
          <motion.div
            key={index}
            initial={reduce ? false : { opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h3>
              {project
                ? [
                    "What do you need help with?",
                    "Tell us about your business",
                    "Tell us about your challenge",
                    "Project requirements",
                    "Contact details",
                  ][index]
                : kind === "application"
                  ? "Apply for this role"
                  : kind === "assessment"
                    ? "Share this summary"
                    : "Start a conversation"}
            </h3>
            {legal && <p role="note">{legalNotice}</p>}
            {currentFields.map((k) => {
              const attrs = {
                ...register(k, { validate: (v) => validate(k, v) || true }),
                "aria-invalid": !!errors[k],
              };
              return (
                <label key={k}>
                  {k === "Consent" ? (
                    <>
                      <input type="checkbox" value="yes" {...attrs} /> I consent
                      to VALTHOR storing these details and contacting me about
                      my request.
                    </>
                  ) : (
                    <>
                      {k}
                      {k === "Website" || k === legalDetailField
                        ? " (optional)"
                        : ""}
                      {choices[k] ? (
                        <select
                          {...attrs}
                          onChange={(event) => {
                            void attrs.onChange(event);
                            if (
                              legalEnabled &&
                              k === "Need" &&
                              event.target.value !== legalNeed
                            ) {
                              setValue(legalDetailField, "");
                            }
                          }}
                        >
                          <option value="">Select</option>
                          {choices[k].map((v) => (
                            <option key={v}>{v}</option>
                          ))}
                        </select>
                      ) : [
                          "Message",
                          "Problem description",
                          "Current workflow",
                          "Expected outcome",
                        ].includes(k) ? (
                        <textarea rows={4} {...attrs} />
                      ) : (
                        <input
                          type={
                            k === "Business email"
                              ? "email"
                              : k === "Phone number"
                                ? "tel"
                                : "text"
                          }
                          {...attrs}
                        />
                      )}
                    </>
                  )}
                  {errors[k] && (
                    <small role="alert">{errors[k]?.message}</small>
                  )}
                </label>
              );
            })}
            {!legal && ((project && index === 2) || kind === "application") && (
              <label>
                Supporting document (optional PDF, 2 MB maximum) {file?.name}
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => attach(e.target.files?.[0])}
                />
              </label>
            )}
          </motion.div>
          {error && <p role="alert">{error}</p>}
          <div className="buttons">
            {index > 0 && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => set(index - 1)}
              >
                ← Back
              </button>
            )}
            <button className="cta" disabled={isSubmitting}>
              {index < pages.length - 1
                ? "Continue →"
                : isSubmitting
                  ? "Submitting…"
                  : error
                    ? "Try again ↗"
                    : "Submit ↗"}
            </button>
            <a href="/privacy" target="_blank">
              Privacy policy
            </a>
          </div>
        </>
      )}
    </form>
  );
}
const questions: [string, string, number, string][] = [
  [
    "Sales",
    "Does each open quote have a next action?",
    4,
    "Assign follow-up owners.",
  ],
  [
    "Marketing",
    "Do you measure accepted leads by source?",
    3,
    "Connect lead sources to sales outcomes.",
  ],
  [
    "Operations",
    "Do you track delays at each handoff?",
    7,
    "Log waiting time on one order.",
  ],
  [
    "Technology",
    "Do your systems share current records?",
    1,
    "Identify repeated data entry.",
  ],
  [
    "Employee productivity",
    "Can employees complete core tasks independently?",
    5,
    "Practise the most frequent correction.",
  ],
  [
    "Financial visibility",
    "Do you review upcoming cash gaps?",
    8,
    "Match payment dates to commitments.",
  ],
  [
    "Customer management",
    "Are customer requests tracked to resolution?",
    2,
    "Set up an exception queue.",
  ],
  [
    "Scalability",
    "Can your team approve routine work without you?",
    10,
    "Document decision limits.",
  ],
];
export function Assessment() {
  const [v, update] = useState<number[]>([]),
    [share, set] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!panel.current || !v.length) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(panel.current!.children, {
        opacity: 0,
        y: 10,
        duration: 0.32,
        stagger: 0.028,
        ease: "power2.out",
        clearProps: "opacity,transform",
      });
    });
    return () => media.revert();
  }, [v.length]);
  const score = Math.round((v.reduce((a, b) => a + b, 0) * 100) / 32);
  const summary = [
    "VALTHOR indicative self-assessment " + score + "/100",
    ...questions.map(
      ([k, , i, a], j) =>
        k + " " + v[j] * 25 + "/100. " + a + " " + services[i].title,
    ),
  ].join("\n");
  return (
    <div>
      <p>
        Indicative self-assessment. Each practice counts equally. Never scores
        zero, rarely 25, sometimes 50, often 75 and consistently 100. Your
        overall score is the rounded average. Scores below 75 need attention.
      </p>
      {v.length < 8 ? (
        <div className="quiz" key={v.length} ref={panel}>
          <b>
            {num(v.length)} / 08 • {questions[v.length][0]}
          </b>
          <h3>{questions[v.length][1]}</h3>
          {["Never", "Rarely", "Sometimes", "Often", "Consistently"].map(
            (x, i) => (
              <button key={x} className="row" onClick={() => update([...v, i])}>
                {x}
              </button>
            ),
          )}
          {v.length > 0 && (
            <button onClick={() => update(v.slice(0, -1))}>← Back</button>
          )}
        </div>
      ) : (
        <>
          <h2>{score} / 100</h2>
          {questions.map(([k, , i, a], j) => (
            <article key={k}>
              <h3>
                {k} {v[j] * 25}/100
              </h3>
              {v[j] < 3 && <b>Needs attention</b>}
              <p>
                {a} <a href={services[i].url}>{services[i].name} ↗</a>
              </p>
            </article>
          ))}
          <div className="buttons">
            <a
              className="cta"
              download="valthor-assessment.txt"
              href={
                "data:text/plain;charset=utf-8," + encodeURIComponent(summary)
              }
            >
              Download summary ↓
            </a>
            <button onClick={() => set(true)}>Share with VALTHOR ↗</button>
            <button
              onClick={() => {
                update([]);
                set(false);
              }}
            >
              Restart
            </button>
          </div>
          {share && (
            <Enquiry kind="assessment" subject="Assessment" summary={summary} />
          )}
        </>
      )}
    </div>
  );
}
