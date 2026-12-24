import { base } from "../lib/seo";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: base + "/sitemap.xml",
  };
}
