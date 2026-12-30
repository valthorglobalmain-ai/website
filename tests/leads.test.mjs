import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import crypto from "node:crypto";
import { categorise, formatRef, ist, clean, cleanSource } from "../lib/submission.ts";
import { teamMail, customerMail } from "../lib/templates.ts";
import { sheetRow } from "../lib/sheet-row.ts";
import { deliver, maxAttempts } from "../lib/deliver.ts";
import { partnerError, proposalFields, optionalFields, models } from "../lib/partners.ts";
import { validate } from "../lib/fields.ts";

const sub = (category, details = {}) => ({
  ref: formatRef(category, "2026", 1), category, source: "/partners", created: new Date("2026-12-31T20:00:00Z"),
  details: { "Full name": "Test Person", "Business email": "test@example.com", Consent: "yes", ...details },
});

test("references, categories and IST", () => {
  assert.equal(formatRef("partnership", "2026", 7), "VAL-PAR-2026-0007");
  assert.equal(formatRef("enquiry", "2026", 12345), "VAL-ENQ-2026-12345");
  assert.equal(categorise("contact", "/academy/x"), "training");
  assert.equal(categorise("contact", "/services/sales"), "service");
  assert.equal(categorise("contact", "/contact"), "enquiry");
  assert.deepEqual(ist(new Date("2026-12-31T20:00:00Z")), { date: "2027-01-01", time: "01:30:00", year: "2027" });
});
test("input cleaning and validation", () => {
  assert.equal(clean(" a\u0000b\u0007 "), "ab");
  assert.equal(cleanSource("https://evil.example"), "");
  assert.ok(validate("Business email", "nope"));
  assert.ok(partnerError("LinkedIn URL", "javascript:alert(1)"));
  assert.equal(partnerError("Designation", ""), "");
  assert.ok(partnerError("Consent", ""));
  assert.equal(models.length, 7);
  assert.ok(optionalFields.every((f) => proposalFields.includes(f)));
});
test("emails escape input and keep private data from customers", () => {
  const s = sub("partnership", { Organisation: "<img src=x>", "Full name": "Win now http://spam.example" });
  const team = teamMail(s, "team@example.com");
  assert.equal(team.replyTo, "test@example.com");
  assert.ok(!team.html.includes("<img src=x>"));
  assert.ok(team.html.includes("{{SHEET_URL}}"));
  const customer = customerMail(s);
  assert.equal(customer.subject, "Your Partnership Application Has Been Received | VALTHOR");
  assert.ok(customer.text.includes("Application Reference: VAL-PAR-2026-0001"));
  assert.ok(!/SHEET_URL|spam\.example|<img src=x>/.test(customer.html + customer.text));
  assert.ok(customerMail(sub("enquiry")).text.includes("Reference ID: VAL-ENQ-2026-0001"));
});

const script = fs.readFileSync(new URL("../integrations/apps-script/Code.gs", import.meta.url), "utf8");
function load({ quota = 100 } = {}) {
  const sheets = {}, sent = [];
  const sheet = (headers) => {
    const rows = [headers];
    return {
      rows,
      getLastRow: () => rows.length,
      getLastColumn: () => headers.length,
      appendRow: (r) => rows.push([...r]),
      getRange: (r, c, n = 1) => ({
        getValues: () => [rows[r - 1]],
        setValue: (v) => (rows[r - 1][c - 1] = v),
        createTextFinder: (t) => ({ matchEntireCell: () => ({ findNext: () => {
          const i = rows.slice(r - 1, r - 1 + n).findIndex((x) => x[c - 1] === t);
          return i < 0 ? null : { getRow: () => r + i };
        } }) }),
      }),
    };
  };
  const ctx = vm.createContext({
    console,
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k === "SECRET" ? "s".repeat(64) : k) }) },
    SpreadsheetApp: { openById: (id) => ({ getUrl: () => "https://sheet/" + id, getSheetByName: (n) => (sheets[id + n] ||= sheet(n === "Mail Log" ? ["Key", "Sent At"] : ctx.FILES[id.slice(5)][2].slice())) }) },
    MailApp: { getRemainingDailyQuota: () => quota, sendEmail: (m) => sent.push(m) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: {}, createTextOutput: (t) => ({ setMimeType: () => JSON.parse(t) }) },
    Utilities: { Charset: {}, computeHmacSha256Signature: (d, k) => [...crypto.createHmac("sha256", k).update(d).digest()] },
  });
  vm.runInContext(script, ctx);
  const call = (action, data, { ts = Date.now(), secret = "s".repeat(64) } = {}) => {
    const payload = JSON.stringify({ action, data });
    const sig = crypto.createHmac("sha256", secret).update(ts + "." + payload).digest("hex");
    return ctx.doPost({ postData: { contents: JSON.stringify({ ts: String(ts), sig, payload }) } });
  };
  return { ctx, call, sheets, sent };
}

test("script rejects bad or stale signatures", () => {
  const { call } = load();
  assert.equal(call("health", {}).ok, true);
  assert.equal(call("health", {}, { secret: "x" }).ok, false);
  assert.equal(call("health", {}, { ts: Date.now() - 600000 }).ok, false);
});
test("sheet rows: formula injection blocked, no duplicates, manual edits kept", () => {
  const { call, sheets, ctx } = load();
  const values = sheetRow({ ...sub("enquiry", { Message: '=HYPERLINK("x")', "Phone number": "+91 90000 00000" }), mail: "pending" });
  const data = { sheet: "enquiries", master: true, ref: values["Submission ID"], values };
  call("row", data);
  const rows = sheets["file_enquiriesEnquiries"].rows, h = rows[0], at = (n) => h.indexOf(n);
  assert.equal(rows[1][at("Message")], "'=HYPERLINK(\"x\")");
  assert.equal(rows[1][at("Phone Number")], "'+91 90000 00000");
  assert.equal(rows[1][at("Lead Status")], "New");
  rows[1][at("Lead Status")] = "Qualified";
  rows[1][at("Internal Notes")] = "call Friday";
  call("row", { ...data, values: { ...values, "Email Notification Status": "team: sent" } });
  assert.equal(rows.length, 2);
  assert.equal(rows[1][at("Lead Status")], "Qualified");
  assert.equal(rows[1][at("Internal Notes")], "call Friday");
  assert.equal(rows[1][at("Email Notification Status")], "team: sent");
  assert.equal(sheets["file_masterLeads"].rows.length, 2);
  for (const k of Object.keys(sheetRow({ ...sub("partnership"), mail: "" })))
    assert.ok(ctx.FILES.partnerships[2].includes(k) || ctx.FILES.master[2].includes(k), k);
});
test("script mail is idempotent and respects quota", () => {
  const mail = { key: "K:team", sheet: "enquiries", to: "t@example.com", subject: "s", text: "{{SHEET_URL}}", html: "{{SHEET_URL}}", customer: false };
  const a = load();
  a.call("mail", mail);
  a.call("mail", mail);
  assert.equal(a.sent.length, 1);
  assert.equal(a.sent[0].body, "https://sheet/file_enquiries");
  assert.equal(load({ quota: 0 }).call("mail", mail).quota, true);
  assert.equal(load({ quota: 10 }).call("mail", { ...mail, customer: true }).quota, true);
});

function queueOf(jobs) {
  const done = [], logs = [];
  return { done, logs, claim: async () => jobs, finish: async (j, p) => done.push({ ...p, channel: j.channel }), log: async (_, m) => logs.push(m) };
}
const job = (channel, attempts = 0) => ({ id: channel, leadId: "l", channel, attempts });
test("delivery: one failure does not stop the others; retries, quota and give-up", async () => {
  const now = new Date("2026-12-27T00:00:00Z");
  const q = queueOf([job("sheet"), job("team"), job("customer"), job("team", maxAttempts - 1)]);
  await deliver(q, async (j) => {
    if (j.channel === "sheet") throw new Error("Sheets down");
    if (j.channel === "customer") return { status: "quota" };
    return j.attempts ? { status: "failed", reason: "smtp" } : { status: "sent" };
  }, { now });
  assert.deepEqual(q.done.map((d) => d.status), ["pending", "sent", "queued", "failed"]);
  assert.ok(q.done[0].nextAttempt > now);
  assert.equal(q.done[2].attempts, 0);
  assert.equal(q.logs.length, 2);
});

test("legal enquiries get their own subject and acknowledgement", () => {
  const s = {
    ref: "VAL-ENQ-2026-0001",
    category: "enquiry",
    details: {
      "Full name": "Test Person",
      "Business email": "test@example.com",
      subject: "Legal & Business Compliance Support",
    },
    source: "/services/legal-compliance",
    created: new Date("2026-12-30T10:00:00Z"),
  };
  assert.match(teamMail(s, "team@example.com").subject, /Legal & Compliance/);
  assert.match(customerMail(s).text, /compliance coordination/);
});

test("non-production references cannot collide with production ones", () => {
  assert.equal(formatRef("enquiry", "2026", 1, "preview"), "TEST-VAL-ENQ-2026-0001");
  assert.equal(formatRef("enquiry", "2026", 1, "development"), "TEST-VAL-ENQ-2026-0001");
  assert.equal(formatRef("enquiry", "2026", 1, "production"), "VAL-ENQ-2026-0001");
});

test("validation messages say what is actually wrong", () => {
  assert.equal(validate("Full name", ""), "This field is required.");
  assert.equal(validate("Full name", undefined), "This field is required.");
  assert.equal(validate("Consent", false), "Consent is required.");
  assert.equal(validate("Consent", "yes"), "");
  assert.equal(validate("Message", "x".repeat(4001)), "Enter a value up to 4,000 characters.");
  assert.equal(validate("Website", ""), "");
});
