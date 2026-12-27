# Lead management

Form -> `/api/leads` -> PostgreSQL (source of truth) -> delivery queue -> Google Sheets, team email, acknowledgement.
A success message with a reference ID is shown only after the database transaction commits.

## Setup
1. Database: create a Neon project. Set `DATABASE_URL`. Run `npm run db:deploy` once (adds tables and columns only).
2. Apps Script: at script.google.com, signed in as valthorglobalmain@gmail.com, create a project with `apps-script/Code.gs` and `appsscript.json`. Run `setup` and authorise it. The log lists the folder and sheet links.
3. Deploy > New deployment > Web app (execute as Me, access Anyone). Requests without a valid HMAC signature are refused.
4. Set on the host: `APPS_SCRIPT_URL` (web app URL), `APPS_SCRIPT_SECRET` (script property `SECRET`), `CRON_SECRET` (script property `CRON_SECRET`), `BUSINESS_EMAIL`, `SITE_URL`.
5. Set the script property `APP_URL` to the site address so retries run every 10 minutes. A preview behind Vercel authentication cannot be reached this way.

## Day to day
- Change recipients: `BUSINESS_EMAIL` on the host and script property `NOTIFY_TO` for follow-up reminders.
- Switch to Resend: verify a domain, set `RESEND_API_KEY`, `MAIL_FROM`, `EMAIL_PROVIDER=resend`.
- Staff edits in Sheets are never overwritten and do not flow back to the database. Edit lead status in the Master tracker, partnership status in the Partnership sheet.
- Email status `sent` means the provider accepted the message, not that it reached the inbox.
- Gmail limit: 100 recipients per day. Each submission uses 2. The last 20 are kept for team mail; the rest queue.

## Add a form
Add the kind to `app/api/leads/route.ts`, a category in `lib/submission.ts`, copy in `lib/templates.ts`, and a file in `FILES` in `Code.gs` if it needs its own sheet.

## Troubleshooting
- "07 - Submission Errors" and the `ErrorLog` table list failed saves and deliveries.
- A `Delivery` row with status `failed` stopped after 8 attempts. Fix the cause, then set status to `pending` and attempts to 0.
- Apps Script > Executions shows script errors.
