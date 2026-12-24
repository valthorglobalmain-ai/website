import assert from "node:assert/strict";
const url = "http://127.0.0.1:3230/api/";
if (!process.env.DATABASE_URL?.includes("@127.0.0.1:55439/"))
  throw Error("Only run against isolated local test DB");
const admin = (role, action = "list", data) =>
  fetch(url + "admin", {
    method: "POST",
    headers: { Authorization: "Bearer " + process.env[role + "_TOKEN"] },
    body: JSON.stringify({ action, data }),
  });
const payload = {
  subject: "Test",
  kind: "contact",
  "Full name": "QA",
  "Business email": "qa@example.com",
  Message: crypto.randomUUID(),
  Consent: "yes",
};
function lead(p, file) {
  const f = new FormData();
  f.set("payload", JSON.stringify(p));
  if (file) f.set("file", file);
  return fetch(url + "leads", { method: "POST", body: f });
}
assert.equal((await admin("ANON")).status, 401);
assert.equal((await lead({ ...payload, Consent: "" })).status, 400);
assert.equal(
  (
    await lead(
      { ...payload, kind: "application" },
      new Blob(["invalid"], { type: "application/pdf" }),
    )
  ).status,
  400,
);
const result = await lead(payload);
console.log(result.status, await result.text());
assert.equal(result.status, 201);
assert.equal((await lead(payload)).status, 409);
const sales = await (await admin("SALES")).json();
const id = sales.leads[0].id;
assert.equal(
  (
    await admin("SALES", "update", {
      id,
      stage: "Qualified",
      notes: "Review",
      followUp: "2027-01-02",
    })
  ).status,
  200,
);
assert.equal((await (await admin("EDITOR")).json()).leads.length, 0);
assert.equal((await admin("EDITOR", "update", {})).status, 403);
const entry = {
  title: "QA test",
  path: "careers/qa-test",
  body: "Isolated test",
  media: "/0.webp",
};
assert.equal((await admin("SALES", "save", entry)).status, 403);
assert.equal((await admin("EDITOR", "save", entry)).status, 200);
assert.ok(
  (
    await (await fetch("http://127.0.0.1:3230/careers/qa-test")).text()
  ).includes("Isolated test"),
);
assert.equal((await admin("ADMIN", "remove", entry.path)).status, 200);
for (let i = 0; i < 7; i++) await lead(payload);
assert.equal((await lead(payload)).status, 429);
console.log("Integration checks passed");
