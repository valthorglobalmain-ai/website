# VALTHOR search visibility review

The production build uses https://www.valthorglobal.com as its default origin. An explicit SITE_URL in the deployment environment overrides this value. Use the same HTTPS origin in production.

## Technical findings

- The previous fallback generated localhost canonicals and sitemap links. Canonical URLs, Open Graph links, JSON-LD, sitemap entries and robots.txt now share the site origin.
- The previous description repeated a generic phrase across most routes. Each built-in page now draws from its own copy. The local check covers all 63 public URLs, including the two additional articles.
- Each of the six built-in Insights posts has an author, descriptive heading, practical example, topic labels, links to another article and a service, and BlogPosting structured data. Existing article URLs remain unchanged. Publication dates were unavailable and were omitted.
- The admin and API paths are excluded from the sitemap and disallowed in robots.txt. Crawler settings do not provide access control.

## Editorial search targets

These are topics matched to the services and reader questions. No search-volume or ranking data was available.

| Reader intent | Article | Relevant service |
| --- | --- | --- |
| Improve B2B quotation follow-up | [Sales quotation review](/insights/where-do-your-quotations-go-quiet) | Sales |
| Decide where AI workflows need human review | [AI workflow automation](/insights/which-tasks-should-ai-hand-back) | Artificial intelligence |
| Find production bottlenecks | [Manufacturing lead time](/insights/a-better-measure-of-factory-flow) | Operations |
| Calculate cost per qualified lead | [Digital marketing lead quality](/insights/what-happens-after-a-campaign-click) | Marketing |
| Compare business consultants in Coimbatore | [Consultant selection](/insights/choosing-a-business-consultant-in-coimbatore) | Business consulting |
| Compare custom and packaged software | [Software selection](/insights/custom-software-or-off-the-shelf) | Technology |

## Live verification after deployment

1. Check that the apex and HTTP versions redirect to the preferred HTTPS www host. Confirm production SITE_URL, [robots.txt](https://www.valthorglobal.com/robots.txt) and [sitemap.xml](https://www.valthorglobal.com/sitemap.xml).
2. Verify the property in Google Search Console, submit the sitemap and inspect a service page and blog post. Test article markup with Google's Rich Results Test.
3. Record actual search queries, impressions, clicks and enquiries before prioritising additional guides. Indexing and ranking depend on the live site and search engines.

The public host could not be retrieved during this review. These are local build results. Live crawling, redirects, indexing, performance and rankings remain unverified.

[Google SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) · [Article structured data](https://developers.google.com/search/docs/appearance/structured-data/article)

