import assert from "node:assert/strict";
const base = process.env.TEST_URL || "http://127.0.0.1:3210";
const mode = process.env.TEST_MODE || "preview";
const enabled = mode !== "off";
const get = async (path) => {
  const response = await fetch(base + path);
  return {status: response.status, headers: response.headers, html: await response.text()};
};
const old = [
  "business-consulting","technology","artificial-intelligence","marketing","sales","training",
  "recruitment","operations","finance","creative","management","ventures"
];
const legal = "/services/legal-compliance";
const solution = "/solutions/manage-my-business-compliance";
for(const path of ["/","/services","/solutions","/industries","/start-a-project","/contact",...old.map(s=>"/services/"+s)]){
  const r=await get(path);
  assert.equal(r.status,200,path);
  if(mode==="preview") assert.match(r.headers.get("x-robots-tag")||"",/noindex/);
}
const service=await get(legal), goal=await get(solution);
assert.equal(service.status,enabled?200:404);
assert.equal(goal.status,enabled?200:404);
const sitemap=await get("/sitemap.xml");
assert.equal(sitemap.html.includes(legal),mode==="live");
assert.equal(sitemap.html.includes(solution),mode==="live");
const home=await get("/");
assert.equal(home.html.includes('href="'+legal+'"'),enabled);
const project=await get("/start-a-project");
assert.equal(project.html.includes("Manage legal and compliance requirements"),enabled);
if(enabled){
  assert.match(service.html,/Legal &amp; Compliance Support for Businesses \| VALTHOR/);
  assert.match(service.html,/does not practise law/);
  assert.match(service.html,/Independent professional coordination/);
  assert.match(service.html,/Does Valthor provide legal advice/);
  assert.match(service.html,/Do not submit confidential legal documents/);
  assert.match(service.html,/Service/);
  assert.doesNotMatch(service.html,/"@type":"(Attorney|LawFirm|Lawyer)"/);
  assert.match(goal.html,/Bring business compliance under control/);
}
if(mode==="preview"){
  const r=await get("/robots.txt");
  assert.match(r.html,/Disallow: \//);
  assert.match(service.headers.get("x-robots-tag")||"",/noindex/);
}
console.log("HTTP routes, existing services, discovery and privacy metadata:",mode,"passed");
