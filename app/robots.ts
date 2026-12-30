import { base } from "../lib/seo";
import { legalPreview } from "../lib/legal";
export default function robots() {
  return {
    rules: legalPreview
      ? { userAgent: "*", disallow: "/" }
      : { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: base + "/sitemap.xml",
  };
}
