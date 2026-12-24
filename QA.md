# Verification notes

Use Node 24 with Chrome installed. Run a disposable local production preview on port 3220 with DATABASE_URL and mail variables unset. In PowerShell set `$env:TEST_URL='http://127.0.0.1:3220'` then run `npm test` and `node links.mjs`. These scripts exercise forms and should not be pointed at production. The screenshot folder is excluded from release files.

## Coverage

- Next build with Prisma client generation, webpack compilation and TypeScript.
- Homepage screenshots at 320, 375, 430, 768, 1024, 1440 and 1920 pixels. Desktop WebGL rendered. The narrow-screen static fallback rendered without a canvas.
- Sitemap crawl, rendered internal link destinations, mobile navigation and empty contact validation. Checked the custom missing-page view.
- Eight Often answers produced 75/100. Project flow reached step five and returned HTTP 503 with no database. The page clearly reported no save.
- Isolated PostgreSQL migration and API checks in integration.mjs. Verified denied unauthenticated requests, consent rejection, malformed PDF rejection, persistence without email, duplicate rejection, staff stage update, isolation of editorial and sales permissions, role publishing and removal, rendered vacancy content and throttling. Test server used 127.0.0.1 port 3230 and a disposable PostgreSQL database on port 55439, random per-role credentials and no mail credentials. The test database is not included.
- No paid operations or outbound emails were performed.

## Scope limits

Automated checks do not cover every interaction, screen reader, browser, real handset, file safety threat, email deliverability, deployment environment or traffic pattern. This is not a penetration test or a legal review. Retest the configured deployment with representative devices, verified content, actual mail service and a staging database. Follow-up reminders are dashboard indicators. The dashboard reports submitted records, not visitor analytics.


## Mobile lab results

Local Chrome Lighthouse simulated mobile run on the production homepage without configured services. First run 85 performance with 4.2 s LCP. After responsive delivery and lazy loading, the repeat run scored 91 performance, 100 accessibility, 100 best practices and 100 SEO. LCP 1.4 s, FCP 0.8 s, CLS 0 and total blocking time 370 ms. Field INP is unknown. Network, device and production configuration can change these results. Axe reported no WCAG A/AA violations in the tested homepage scan after adjusting small CTA contrast.
Final sweep returned 200 for all 61 sitemap routes and found no unresolved internal page paths or horizontal overflow at 320px after fixing two long service buttons.
