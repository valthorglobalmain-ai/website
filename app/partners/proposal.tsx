"use client";
import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import { submissionMeta } from "../../lib/attribution";
import type { UseFormReturn } from "react-hook-form";
import {
  proposalFields,
  optionalFields,
  longFields,
  urlFields,
  partnerError,
  partnerChoices,
} from "../../lib/partners";

const labels: Record<string, string> = {
  "Business email": "Email",
  Organisation: "Organisation or independent professional name",
  "Phone number": "Phone",
};
const autocomplete: Record<string, string> = {
  "Full name": "name",
  "Business email": "email",
  Organisation: "organization",
  "Phone number": "tel",
  City: "address-level2",
  "Portfolio URL": "url",
};
const inbox = "valthorglobalmain@gmail.com";
type Values = Record<string, string>;
export function Proposal({
  form,
  canSubmit,
}: {
  form: UseFormReturn<Values>;
  canSubmit: boolean;
}) {
  const {
    register,
    subscribe,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = form;
  const [error, setError] = useState(""),
    [saved, confirm] = useState(""),
    [draft, prepare] = useState(""),
    [copied, copy] = useState("");
  const busy = useRef(false);
  const attempt = useRef("");
  const [unavailable, setUnavailable] = useState(!canSubmit);
  const fallback = !canSubmit || unavailable;
  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: () => {
          prepare("");
          copy("");
          setError("");
        },
      }),
    [subscribe],
  );
  function compose(values: Values) {
    const body = proposalFields
      .filter((k) => values[k])
      .map((k) =>
        k === "Consent"
          ? "I agree to be contacted about this proposal."
          : (labels[k] || k) + ": " + values[k].trim(),
      )
      .join("\n\n");
    prepare(body);
    copy("");
  }
  async function submit(values: Values) {
    if (busy.current || saved || values.fax) return;
    if (!canSubmit) return compose(values);
    busy.current = true;
    setError("");
    prepare("");
    const body = new FormData();
    attempt.current ||= crypto.randomUUID();
    body.set(
      "payload",
      JSON.stringify({
        ...values,
        ...submissionMeta(),
        idempotencyKey: attempt.current,
        kind: "partnership",
      }),
    );
    try {
      const res = await fetch("/api/leads", { method: "POST", body });
      const data = await res.json();
      if (res.ok && data.ref) confirm(data.ref);
      else {
        setUnavailable(res.status === 503);
        setError(
          data.message || "We couldn’t confirm receipt. Please try again.",
        );
      }
    } catch {
      setUnavailable(true);
      setError(
        "We couldn’t confirm receipt. Check your connection before retrying.",
      );
    } finally {
      busy.current = false;
    }
  }
  if (saved)
    return (
      <div role="status" className="receipt">
        Thank you for your interest in the VALTHOR Partner Network.
        <br />
        Your application has been received successfully.
        <br />
        Reference ID: {saved}
      </div>
    );
  return (
    <form noValidate onSubmit={(event) => void handleSubmit(submit)(event)}>
      <input type="hidden" autoComplete="off" {...register("fax")} />
      <p>All fields are required unless marked optional.</p>
      <div className="partner-fields">
        {proposalFields.map((k, i) => {
          const id = "proposal-" + i,
            optional = optionalFields.includes(k),
            message = errors[k]?.message;
          const attrs = {
            id,
            required: !optional,
            "aria-invalid": !!message,
            "aria-describedby": message ? id + "-error" : undefined,
            ...register(k, { validate: (v) => partnerError(k, v) || true }),
          };
          return (
            <div
              key={k}
              className={
                k === "Organisation" ||
                longFields.includes(k) ||
                k === "Consent"
                  ? "wide"
                  : ""
              }
            >
              {k === "Consent" ? (
                <label className="consent">
                  <input type="checkbox" value="yes" {...attrs} />I agree to be
                  contacted about this proposal.
                </label>
              ) : (
                <>
                  <label htmlFor={id}>
                    {labels[k] || k}
                    {optional && <span> (optional)</span>}
                  </label>
                  {partnerChoices[k] ? (
                    <select {...attrs}>
                      <option value="">Select an option</option>
                      {partnerChoices[k].map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  ) : longFields.includes(k) ? (
                    <textarea rows={3} maxLength={2000} {...attrs} />
                  ) : (
                    <input
                      type={
                        k === "Business email"
                          ? "email"
                          : urlFields.includes(k)
                            ? "url"
                            : k === "Phone number"
                              ? "tel"
                              : "text"
                      }
                      autoComplete={autocomplete[k]}
                      {...attrs}
                    />
                  )}
                </>
              )}
              {message && (
                <span className="field-error" role="alert" id={id + "-error"}>
                  {message}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <Link href="/privacy">Privacy notice ↗</Link>
      {error && <p role="alert">{error}</p>}
      {fallback && (
        <p>
          Online submission is unavailable. Prepare an email draft and send it
          to {inbox} from your email app. Creating a draft does not send your
          proposal.
        </p>
      )}
      {canSubmit && (
        <button className="partner-primary" disabled={isSubmitting}>
          {isSubmitting ? "Sending…" : "Send partnership proposal"}{" "}
          <span aria-hidden>↗</span>
        </button>
      )}
      {fallback && (
        <button
          type={canSubmit ? "button" : "submit"}
          disabled={isSubmitting}
          onClick={canSubmit ? handleSubmit(compose) : undefined}
          className={canSubmit ? "partner-link" : "partner-primary"}
        >
          Prepare email draft ↗
        </button>
      )}
      {draft && (
        <div className="draft">
          <label>
            Proposal draft
            <textarea readOnly rows={6} value={draft} />
          </label>
          <a
            href={
              "mailto:" +
              inbox +
              "?subject=" +
              encodeURIComponent(
                "Partner enquiry — " + form.getValues("Expertise"),
              ) +
              "&body=" +
              encodeURIComponent(draft)
            }
          >
            Open email app ↗
          </a>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(draft);
                copy("Draft copied.");
              } catch {
                copy("Select the draft above to copy it manually.");
              }
            }}
          >
            Copy draft
          </button>
          <p role="status">{copied}</p>
        </div>
      )}
    </form>
  );
}
