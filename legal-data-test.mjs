import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";
const require = createRequire(import.meta.url);
const temp = path.resolve("qa-output/legal-data");
fs.mkdirSync(temp, { recursive: true });
for (const file of ["legal", "data", "fields", "seo", "journal"]) {
  const result = ts.transpileModule(
    fs.readFileSync("lib/" + file + ".ts", "utf8"),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        esModuleInterop: true,
        rewriteRelativeImportExtensions: true,
      },
      reportDiagnostics: true,
    },
  );
  assert.equal(result.diagnostics.length, 0, file);
  fs.writeFileSync(path.join(temp, file + ".js"), result.outputText);
}
fs.copyFileSync("lib/catalog.json", path.join(temp, "catalog.json"));
let baseline;
for (const mode of ["off", "preview", "live"]) {
  process.env.NEXT_PUBLIC_LEGAL_COMPLIANCE_MODE = mode;
  for (const file of Object.keys(require.cache))
    if (file.startsWith(temp)) delete require.cache[file];
  const legal = require(path.join(temp, "legal.js"));
  const data = require(path.join(temp, "data.js"));
  const fields = require(path.join(temp, "fields.js"));
  const seo = require(path.join(temp, "seo.js"));
  const enabled = mode !== "off";
  assert.equal(data.services.length, enabled ? 13 : 12);
  assert.equal(data.problems.length, enabled ? 11 : 10);
  assert.equal(data.goals.length, enabled ? 6 : 5);
  assert.equal(data.services[11].name, "Ventures");
  assert.equal(fields.steps.length, 5);
  assert.equal(fields.needs.includes(legal.legalNeed), enabled);
  assert.equal(fields.needs.at(-1), "Something else");
  assert.equal(Object.hasOwn(data.paths, legal.legalServicePath), enabled);
  assert.equal(Object.hasOwn(data.paths, legal.legalSolutionPath), enabled);
  assert.equal(data.groups.Business.includes(12), enabled);
  assert.equal(fields.validate("Need", legal.legalNeed) === "", enabled);
  if (mode === "off") baseline = JSON.stringify(data.services);
  else {
    assert.equal(JSON.stringify(data.services.slice(0, 12)), baseline);
    assert.equal(data.services[12].i, 12);
    assert.equal(data.services[12].url, "/" + legal.legalServicePath);
    assert.equal(data.services[12].items.length, 24);
    assert.equal(legal.legalFaq.length, 7);
    assert.equal(fields.needs.at(-2), legal.legalNeed);
    assert.equal(fields.validate(legal.legalDetailField, ""), "");
    assert.equal(
      fields.validate(legal.legalDetailField, legal.legalDetailChoices[0]),
      "",
    );
    assert.notEqual(fields.validate(legal.legalDetailField, "invalid"), "");
    assert(
      fields
        .fields("project", legal.legalNeed)
        .includes(legal.legalDetailField),
    );
    assert(
      !fields
        .fields("project", "Build software")
        .includes(legal.legalDetailField),
    );
    assert(!fields.fields("contact").includes(legal.legalDetailField));
    assert.equal(
      seo.searchCopy("services", legal.legalServiceId, legal.legalTitle)
        .heading,
      legal.legalSeoTitle,
    );
    assert.equal(
      seo.searchCopy("services", legal.legalServiceId, legal.legalTitle)
        .description,
      legal.legalSeoDescription,
    );
  }
  console.log("Data and validation:", mode, "passed");
}
