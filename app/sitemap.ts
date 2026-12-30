import { base } from "../lib/seo";
import { paths } from "../lib/data";
import { content } from "../lib/db";
import { legalLive, legalPaths } from "../lib/legal";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  return [
    ...new Set([
      ...Object.keys(paths),
      "partners",
      ...(await content()).map((p) => p.path),
    ]),
  ]
    .filter((path) => legalLive || !legalPaths.includes(path))
    .map((path) => ({
      url: base + "/" + path,
    }));
}
