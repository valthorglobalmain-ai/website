# VALTHOR

Read [the plan](PLAN.md) and [QA notes](QA.md) before launch. Node 24 and npm were used on Windows. Use npm.cmd on PowerShell if script aliases are disabled.

## Local development

1. Run `npm ci` and copy .env.example to .env. Keep tokens out of source control.
2. Set SITE_URL to the origin without a trailing slash. With no DATABASE_URL the public catalogue remains browsable and submissions return a failure.
3. Use a dedicated PostgreSQL database with TLS, backups and restricted access. Set DATABASE_URL. Run `npx prisma migrate deploy` with schema privileges. Use a separate runtime account with only the necessary table access in production.
4. Generate independent random tokens of at least 32 characters for ADMIN_TOKEN, SALES_TOKEN and EDITOR_TOKEN. A blank or short token disables that role. Store and distribute using a secrets manager. Configure RESEND_API_KEY, verified MAIL_FROM and BUSINESS_EMAIL for both notifications.
5. Run `npm run dev`. For production checks use `npm run build` then `npm start`. Preview using the address printed by Next.

## Deployment

### Render

The [valthor-global-web Web Service](https://dashboard.render.com/web/srv-dcmnvn6c6qcc73aprpf0) deploys `main` from the repository root. Use the Node runtime, build with `npm ci && npm run build`, start with `npm start`, and check health at `/`. Verify the [public homepage](https://valthor-global-web.onrender.com/) after deployment.

The separate Valthor Global Static Site also watches `main`. Its publish step fails because Next.js produces a server build. Neither `build` nor `.next` is a static publish directory for this app. Disable auto-deploy on that Static Site to avoid repeated failures.

A healthy homepage does not verify enquiries or admin access. Configure PostgreSQL, migrations, role tokens and mail as described above before accepting submissions.

### Vercel

Import the project root into Vercel as Next.js. Set server variables separately for preview and production. Run migrations once per release against the intended database before routing traffic. Use a pooled runtime connection when needed. Verify the public origin in robots.txt, sitemap.xml, canonical tags and sharing metadata. Keep preview data separate. Restrict the admin route and API behind an identity-aware proxy with MFA before handling real data. Restart or redeploy after rotating credentials.

## Editing and follow-up

Sign in at /admin with a role token. Sales can read and export leads, record stage, notes and due date, and retrieve private PDFs. The overview marks due follow-ups using UTC. Delivery status records provider acceptance, not inbox delivery. Review pending and failed mail manually. Editors can update titles, introductions and assigned media, or publish detail paths such as insights/order-queues, work/dispatch, careers/role-name and academy/programme-name. Paths omit the leading slash. Publish plain text. Selecting contact updates contact information. Remove entry restores built-in copy or removes a custom page. Administrators have both capabilities.

Built-in editorial structures are versioned in lib/data.ts, lib/examples.ts, lib/catalog.json and app/content.tsx. The CMS adds introductions and pages. To change structured fields or add new image files update source and redeploy. No social profiles or phone numbers are assumed. Check permissions, data retention, legal text, company details and any new claims before publication.

## Assets and interaction

public/logo.png is the original uploaded PNG. CSS crops the empty margin. public/v.png is the generated source render and v.webp its compressed texture and fallback. The desktop mesh uses extruded geometry, pointer movement, lighting and scroll rotation. Mobile and reduced-motion visitors see the still. Assets 0.webp through 11.webp are generated editorial studies ordered by service. None represents a client project. Local fonts come from Fontsource. Native scrolling is retained.

## Operations

The API requires a content length and accepts a single PDF under 2 MiB on projects and applications. Basic signature and active-content checks are not malware scanning. Add a quarantine scanner before staff open uploads. Duplicate matching uses the submitted fields, excluding document bytes, with no expiry until record removal. Configure a retention schedule and deletion procedures. Off Vercel the database rate limiter shares a single bucket per endpoint group. Configure trusted proxy handling for other deployments. Shared tokens have no individual audit trail. Production email retries, external reminders and traffic analytics are not included.

