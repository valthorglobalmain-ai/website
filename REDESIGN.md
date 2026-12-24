# VALTHOR • interface revision

The local production preview is served at http://127.0.0.1:3220. The earlier QA.md, PLAN.md and the performance results therein describe the original black design. Use this report for the current revision.

## Changes

- app/tokens.css defines the palette, spacing, widths, control sizes and responsive Geist type scale. app/layout.tsx loads the local font and tokens. app/style.css contains shared components, navigation, footer, form, dashboard, motion and accessibility styles.
- app/ui.tsx implements scroll-direction navigation, the mobile project link, reveal handling and the in-frame V. The new page entrance replaces the earlier blocking full-screen visual intro.
- app/content.tsx, app/home.css and app/inner.css frame the existing imagery, arrange responsive lists, use the assessment as the cinematic panel and reuse three existing images in the closing CTA.
- app/[[...path]]/page.tsx exposes page and detail styling hooks. app/not-found.tsx supplies the floating image layout and preserves the original link and wording.
- package.json, package-lock.json, eslint.config.mjs add Geist, lint and verification support. .gitignore excludes review output. Next.js also generated AGENTS.md locally.
- compare.mjs and verify-ui.mjs are local browser checks. Run node compare.mjs before on the old preview and node compare.mjs after on the revised preview. Open review/index.html after both runs. Run node verify-ui.mjs for axe and keyboard checks.

## Validation

Lint, TypeScript and production build passed for tokens, shared components, home, inner template with admin styling and the final 404 revision. A temporary Windows Prisma lock required a retry after closing the dev preview. npm run lint, npx tsc --noEmit and npm run build passed on the final source.

Captured all 61 public URLs plus admin sign-in and the missing-page state, before and after at 1440px. Automated Chrome checks measured horizontal overflow of the document, main areas, headings, rows and controls at 390, 810, 1200 and 1440px. No overflow was reported. Inspected representative desktop, tablet and mobile screenshots. Compared page titles, descriptions and link paths. Three raw text comparisons included framework script differences on home, admin and 404. Follow-up comparison confirmed matching titles, descriptions and links there. An archive hash check confirmed unchanged original assets, forms, API handlers, data and database files.

The WCAG A/AA axe sample passed on home, contact, project, assessment, technology and insights. Admin and 404 lack document titles in the original, preserved because the request excludes SEO changes. Tested keyboard menu expansion and dismissal, and challenge switching. These checks cannot certify accessibility, every animation, all overlap conditions, a real handset, or other browser engines. Live authenticated states, provider delivery and production data were not tested in this visual pass.

## Media

The brand files and all photos remain unchanged on disk. The header wordmark is rendered monochrome with a filter. The V sits over the existing wave image. The site uses framed photographs for architecture, the service previews and articles. If true transparent cut-outs are wanted later, the candidates for replacement are the square service photos 0.webp through 11.webp and the black-backed V render v.webp and v-small.webp. No external media or reference-template assets were used. No sections requiring unavailable pricing, client logos, email addresses or new copy were introduced.

