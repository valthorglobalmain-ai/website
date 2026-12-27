"use client";
import { PageMotion } from "../page-motion";
import { useState } from "react";
import { stages } from "../../lib/fields";
import { paths } from "../../lib/data";
import type { Entry } from "../../lib/db";
type Lead = {
  id: string;
  created: string;
  details: Record<string, string>;
  stage: string;
  kind: string;
  mail: string;
  notes: string;
  followUp: string;
  ref: string | null;
};
const blank = { path: "", title: "", body: "", media: "" };
function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export default function Admin() {
  const [token, T] = useState(""),
    [role, R] = useState(""),
    [leads, L] = useState<Lead[]>([]),
    [entries, E] = useState<Entry[]>([]),
    [item, I] = useState(blank),
    [msg, M] = useState(""),
    [filter, F] = useState("");
  async function call(action: string, data: unknown = null) {
    M("Loading…");
    try {
      const r = await fetch("/api/admin", {
        method: "POST",
        headers: {
          authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action, data }),
      });
      if (!r.ok) {
        M(
          r.status === 503
            ? "Database or requested resource unavailable."
            : r.status === 404
              ? "No file attached."
              : "Access denied or invalid input.",
        );
        return;
      }
      if (action === "file") {
        download(await r.blob(), "document.pdf");
        M("");
        return;
      }
      const d = await r.json();
      R(d.role);
      L(d.leads);
      E(d.entries);
      M(action === "list" ? "" : "Saved.");
    } catch {
      M("Connection failed.");
    }
  }
  function csv() {
    const keys = Array.from(
      new Set(leads.flatMap((l) => Object.keys(l.details))),
    );
    const rows = [
      ["Created", "Kind", "Stage", "Follow-up", "Notes", ...keys],
      ...leads.map((l) => [
        l.created,
        l.kind,
        l.stage,
        l.followUp,
        l.notes,
        ...keys.map((k) => l.details[k] || ""),
      ]),
    ];
    download(
      new Blob(
        [
          rows
            .map((r) =>
              r
                .map(
                  (x) =>
                    '"' +
                    x.replace(/^\s*[=+@-]/, "'$&").replaceAll('"', '""') +
                    '"',
                )
                .join(","),
            )
            .join("\r\n"),
        ],
        { type: "text/csv" },
      ),
      "leads.csv",
    );
  }
  const due = (l: Lead) =>
    l.followUp && l.followUp <= new Date().toISOString().slice(0, 10);
  return (
    <div className="dashboard px-5">
      <title>Administration | VALTHOR</title>
      <PageMotion />
      <h1 className="text-4xl">VALTHOR administration</h1>
      <p role="status">{msg}</p>
      {!role ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            call("list");
          }}
        >
          <label>
            Access token
            <input
              type="password"
              value={token}
              onChange={(e) => T(e.target.value)}
            />
          </label>
          <button className="cta">Sign in</button>
        </form>
      ) : (
        <>
          <button onClick={() => location.reload()}>Sign out • {role}</button>
          {role !== "EDITOR" && (
            <>
              <h2>Activity</h2>
              <p>
                {leads.length} submissions • {leads.filter(due).length} due •{" "}
                {leads.filter((l) => l.stage === "Converted").length} converted
              </p>
              <button onClick={csv}>Export CSV ↓</button>
              <select
                aria-label="Filter records"
                value={filter}
                onChange={(e) => F(e.target.value)}
              >
                <option value="">All records</option>
                {[
                  "project",
                  "contact",
                  "assessment",
                  "application",
                  "partnership",
                  ...stages,
                ].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              {leads
                .filter((l) => !filter || [l.stage, l.kind].includes(filter))
                .map((l) => (
                  <details key={l.id}>
                    <summary>
                      {due(l) && "Due • "}
                      {l.ref} {l.details["Full name"]} / {l.kind} / {l.stage}
                    </summary>
                    <p>
                      {l.created} • Email {l.mail}
                    </p>
                    {Object.entries(l.details).map(([k, v]) => (
                      <div key={k}>
                        <b>{k}</b>
                        <div className="whitespace-pre-line">{v}</div>
                      </div>
                    ))}
                    <button onClick={() => call("file", l.id)}>
                      Download attachment if available
                    </button>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        call("update", {
                          id: l.id,
                          ...Object.fromEntries(new FormData(e.currentTarget)),
                        });
                      }}
                    >
                      <label>
                        Stage
                        <select name="stage" defaultValue={l.stage}>
                          {stages.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Next follow-up
                        <input
                          type="date"
                          name="followUp"
                          defaultValue={l.followUp}
                        />
                      </label>
                      <label>
                        Notes
                        <textarea name="notes" defaultValue={l.notes} />
                      </label>
                      <button className="cta">Save changes</button>
                    </form>
                  </details>
                ))}
            </>
          )}
          {role !== "SALES" && (
            <>
              <h2>Content</h2>
              <p>
                Edit introductions or publish a new insights, work, academy or
                careers page. Use contact for verified contact details.
              </p>
              <select
                aria-label="Select page"
                value={item.path}
                onChange={(e) => {
                  const path = e.target.value;
                  I(
                    entries.find((x) => x.path === path) || {
                      ...blank,
                      path,
                      title: paths[path] || "",
                    },
                  );
                }}
              >
                <option value="">New page</option>
                {[
                  ...new Set([
                    ...Object.keys(paths),
                    ...entries.map((e) => e.path),
                  ]),
                ]
                  .filter(Boolean)
                  .map((k) => (
                    <option key={k}>{k}</option>
                  ))}
              </select>
              {(Object.keys(blank) as (keyof Entry)[]).map((k) => (
                <label key={k}>
                  {k}
                  {k === "body" ? (
                    <textarea
                      rows={8}
                      value={item.body}
                      onChange={(e) => I({ ...item, body: e.target.value })}
                    />
                  ) : (
                    <input
                      value={item[k]}
                      onChange={(e) => I({ ...item, [k]: e.target.value })}
                    />
                  )}
                </label>
              ))}
              <div className="grid grid-cols-6 gap-2">
                {Array.from({ length: 12 }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => I({ ...item, media: "/" + i + ".webp" })}
                  >
                    <img src={"/" + i + ".webp"} alt={"Use asset " + i} />
                  </button>
                ))}
              </div>
              <div className="buttons">
                <button className="cta" onClick={() => call("save", item)}>
                  Publish
                </button>
                <button
                  onClick={() => {
                    if (confirm("Remove this published entry?"))
                      call("remove", item.path);
                  }}
                >
                  Remove entry
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
