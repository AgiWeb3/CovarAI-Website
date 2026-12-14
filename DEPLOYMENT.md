# Baota deployment

## Requirements

- Node.js 20 or newer
- PostgreSQL 14 or newer
- PM2
- An HTTPS-enabled Baota site serving the built frontend and proxying API requests to Node

For the first release, PostgreSQL can run on the same Baota host. Keep it bound to `127.0.0.1` and do not expose port `5432` publicly. Back up the database to separate encrypted storage and periodically verify a restore.

## Configure the server

1. Create a PostgreSQL database owned by the existing `website` role. For example, run as a PostgreSQL administrator and use the exact database name you created:

```sql
CREATE DATABASE covarai_website OWNER website;
```

2. Copy `.env.example` to `.env` on the server. `.env` is ignored by Git; do not commit credentials or put secrets in `VITE_*` variables.
3. Set `DATABASE_URL`, a unique `ADMIN_USERNAME`, and an `ADMIN_PASSWORD` of at least 24 characters. Set `PORT=3002` and `NODE_ENV=production`. On Baota, use `127.0.0.1` for the local database. For development, configure your development database host and name only in the ignored `.env` file. Keep `DATABASE_SSL=false` for local PostgreSQL. Set `TRUST_PROXY_HOPS=1` when exactly one trusted Baota/Nginx proxy sits in front of Node.
4. For the current deployment test, leave all SMTP variables blank and set `CRM_SYNC_ENABLED=false`. Leads are still saved without email notifications or external CRM synchronization.
5. Install and start the application:

```bash
npm ci --include=dev
npm run db:migrate
npm run build
pm2 start dist-server/index.js --name covarai-website
pm2 startup
# Run the command printed by `pm2 startup` once with the requested privileges.
pm2 save
```

Configure Nginx using the [split-hosting instructions below](#react-administration-and-independent-deployment): serve `dist/` directly and proxy `/api/` and transitional `/admin/` requests to `http://127.0.0.1:3002`. Enable HTTPS before exposing the site or administration interface. Do not proxy the whole site to Node in this mode.

## Deploy updates

After Baota pulls the latest GitHub revision:

```bash
bash scripts/deploy.sh
```

Configure Baota's Git deployment hook to run this script after a successful pull. It installs the lockfile dependencies, applies pending migrations, builds both app and API, then starts or reloads PM2. The `.env` file remains on the server and is not replaced by Git.

Check `https://your-domain.example/api/healthz` for database connectivity and open `/console/` over HTTPS to view recent submissions. The legacy `/admin/leads` remains available. Use the `ADMIN_USERNAME` and `ADMIN_PASSWORD` configured in the server's `.env`.

## Local development

Start the API in one terminal and Vite in another:

```bash
PORT=3002 npm run dev:api
npm run dev
```

Vite proxies `/api` requests to the local API. A reachable PostgreSQL database is required for API startup and migrations.

The production build generates localized static HTML and a sitemap for `/zh-cn/`, `/zh-tw/`, and `/en/`, including role and industry pages. The canonical domain is `https://www.covarai.com`; configure a permanent redirect from the other hostname at the reverse proxy. After pulling schema changes, run `npm run db:migrate` before restarting the API. Anonymous analytics events are recorded only after a visitor opts in; the protected `/admin/analytics` page reports the last 30 days.

Before public release, review the existing marketing and `llms.txt` security, performance, customer and compliance claims against approved evidence. Obtain permission for case studies and have legal review applicable compliance claims; the repository does not contain evidence sufficient to verify them. Do not treat the new industry overview pages as evidence or legal advice.

## Growth 1.2: local CRM workflow

Run `npm run db:migrate` before using the upgraded administration pages. Migration `003_lead_follow_up.sql` preserves existing leads and statuses, adds ownership, scheduled follow-up, a revision number and append-only follow-up history. Existing `closed` records remain unclassified closures, not inferred wins. Previous updates have no audit snapshots and are not reconstructed.

- `/admin/leads`: search name/company/email, filter status, owner, UTM source, creation dates and overdue/today follow-up. Results are paginated in groups of 25 instead of limited to the latest 100.
- `/admin/leads/:id`: assign a free-text owner, set a follow-up calendar date and append a note (up to 2000 characters). `won` and `lost` are explicit outcomes; clear follow-up dates before setting a terminal status. A stale edit returns HTTP 409 without overwriting a newer revision. Refresh the detail page, review the latest state and re-enter the unsaved changes.
- `/admin/sales`: defaults to the last 30 UTC calendar days, selected by **lead creation date**. Status counts, attribution and follow-up workload apply to that selected cohort. Classified closure win rate is `won / (won + lost)`; there is no rate when both are zero. This is a current-state report, not historical stage conversion, period revenue or full-site visitor conversion. Dates and due/overdue comparisons use UTC.
- `/admin/leads/export.csv`: exports the same filtered cohort, ignoring pagination. The export includes customer contact details and must be stored securely. Up to 5000 rows are allowed; larger results return HTTP 413 instead of silently truncating. CSV delimiters are quoted and formula-like fields are neutralized for spreadsheet use. This provides **manual CRM import**, not an automatic connection to an external CRM. Notes and audit history are not included in CSV.

All administration and export routes use the existing environment-configured Basic Auth. Mutations require a matching Origin; production administration requires HTTPS. Successful administration requests do not consume the failed-request login limit. Status/ownership/schedule updates and their audit records are committed together. The legacy status-update endpoint remains compatible and records new changes in the history.

Administration uses `Referrer-Policy: same-origin`: it suppresses referrers to other origins while preserving the Origin on same-origin HTML form submissions. Using `no-referrer` here makes browsers send `Origin: null` on those submissions and causes the strict mutation check to reject legitimate saves.

Local validation:

```bash
npm run db:migrate
npm run test
npm run test:integration
npm run build
npm run test:production
```

Integration tests use the configured database and administrator credentials, create synthetic leads with unique IDs, then remove only those test records and their histories. The export boundary test temporarily creates 5001 rows; PostgreSQL sequence values advance even after cleanup, so ID gaps are expected. Use the development database, never production, when running them; the tests reject `NODE_ENV=production`. This iteration does not enable SMTP or perform remote deployment.

## React administration and independent deployment

The public website and new administration interface are independent React entries; Express provides JSON APIs.
The React console does not mount the public website's routing, analytics, AOS, dialogs or floating dock.
The existing server-rendered `/admin/*` pages remain available during migration.

- Local console: `http://localhost:3000/console/`. Both Vite and the API on port 3002 must be running.
- Console pages: `/console/leads`, `/console/leads/:id`, `/console/sales`, `/console/analytics`, `/console/crm`.
- Login uses the existing server-only `ADMIN_USERNAME` / `ADMIN_PASSWORD`. Credentials are sent in the Basic Authorization header **only to same-origin `/api/admin/*` endpoints**, held in page memory, and not saved to localStorage/sessionStorage, cookies or URLs. Refreshing or closing the page requires login again; logout clears the React workspace and in-memory credentials. There is no new account/session system.
- Use HTTPS in production. Do not log Authorization headers at a proxy. The JSON API returns 401 JSON without a browser Basic-authentication challenge; the legacy HTML interface retains its native Basic Auth.
- Vite's `/api/admin` and `/admin` proxies preserve the browser's Host (`changeOrigin: false`), allowing strict same-origin mutations even though the API listens on another port. Do not disable Origin validation or add permissive CORS to solve proxy errors.

Authenticated endpoints:

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/admin/session` | Validate credentials; return administrator name and CRM-enabled flag |
| GET | `/api/admin/leads` | Validated filters, 25-row pagination and total count |
| GET | `/api/admin/leads/:id` | Lead and latest 100 audited activities |
| PUT | `/api/admin/leads/:id` | Update `status`, `owner`, `next_follow_up`, `note`, `revision` (integer) |
| GET | `/api/admin/leads/export.csv` | Protected filtered CSV, 5000-row cap |
| GET | `/api/admin/sales` | Current-state cohort report, same filters/defaults as legacy |
| GET | `/api/admin/analytics` | Consented anonymous events over the last 30 days |
| GET | `/api/admin/crm` | Queue filters `status`, `lead`, `page`; no receiver secrets or payload |
| POST | `/api/admin/leads/:id/crm-sync` | Explicit `{"confirm":true}` required; only when CRM enabled |
| POST | `/api/admin/crm/:id/retry` | Retry only a failed event; send `{}` JSON |

Mutations require `Content-Type: application/json` and a matching Origin. Follow-up dates use `YYYY-MM-DD` or `""`; terminal states require `""`.
Errors use `{ "error": "..." }` with HTTP 400/401/403/404/409/413/415/429/503 as appropriate; unexpected server errors return 500.
The console retains draft inputs after failed saves and conflicts. Explicitly reloading discards the draft, so copy it before reloading a conflicting record.
Both interfaces share the same queries, transaction/revision checks, CSV serialization and optional CRM outbox.

Build artifacts independently:

```bash
npm run build:frontend  # dist/: public localized HTML/assets and console/index.html
npm run build:backend   # dist-server/index.js: API and retained HTML administration
```

`npm run build` and the existing Git deployment hook still build both and retain the combined Express-hosted mode.
Backend-only startup does not require a frontend build; with split hosting, Nginx serves `dist/` and the Node process handles API/legacy admin.
No database/admin/SMTP/CRM secrets belong in frontend build variables or static artifacts. This iteration does not change `.env`, enable SMTP/CRM or deploy remotely.

For Baota split hosting, use the include-ready [`scripts/nginx-locations.conf`](./scripts/nginx-locations.conf).
It serves frontend files directly, forwards the original Host/Authorization headers, disables proxy caching/error interception,
and handles console deep-link refreshes separately from the public website.

1. Back up the current Baota site configuration. Use a static site, with Node managed separately by PM2 or Baota's Node process manager.
2. In the **existing HTTPS `server { ... }` block**, replace the existing `root`/`index` directives with the ones below. Adapt the project path to your server.
3. Remove the previous whole-site Node proxy and conflicting `/`, `/api/`, `/admin/`, `/console/`, `/assets/` locations before including the template.
   Disable obsolete PHP/WordPress/SPAs' rewrite rules in Baota's pseudo-static settings and SPA-style `error_page 404 =200 /index.html` fallbacks; they can hide missing pages or rewrite API requests to a frontend/PHP page.
4. Preserve the existing `listen`, `server_name`, certificate paths, HTTP-to-HTTPS redirect, logs and ACME validation configuration.
   If ACME validation uses the old website directory, preserve its dedicated `root`/`alias` rather than letting it inherit the new `dist` root.
   Nginx does not merge server-level `add_header` directives into locations that define their own. If the site already sets HSTS or other shared headers, repeat those directives in the template's `/`, `/console/` and `/assets/` locations.
5. Add the include below inside that server block, or paste the template's contents there (not both). Do not replace the whole Nginx configuration.
   The template assumes the backend listens on `127.0.0.1:3002`; if using another port, change both its proxy targets and the backend's `PORT`.

```nginx
root /www/wwwroot/covarai/dist;
index index.html;
include /www/wwwroot/covarai/scripts/nginx-locations.conf;
```

Keep the browser and API behind the **same domain**; independent builds/deployments do not require separate domains.
Set `PORT=3002`, `NODE_ENV=production`, and `TRUST_PROXY_HOPS=1` for one trusted Nginx proxy.
Frontend-only updates rebuild/replace `dist/`; backend-only updates rebuild `dist-server/`, apply any pending migrations and reload PM2.
Deploy compatible contracts together when changing API response shapes. Verify `/api/healthz`, login, a console deep-link refresh, legacy `/admin/leads` and all localized public routes before enabling automatic remote updates.

Before saving the proxy configuration, run the migration/build/start steps and verify the backend on the server itself:

```bash
curl --fail http://127.0.0.1:3002/api/healthz
```

It must return `{"status":"ok"}`. Production requires an administrator password of at least 24 characters.
Keep SMTP variables empty and `CRM_SYNC_ENABLED=false` while testing. Never expose port 3002 or PostgreSQL to the public internet.

Check syntax before reloading; Baota normally uses this Nginx binary (adapt if installed elsewhere):

```bash
/www/server/nginx/sbin/nginx -t
/www/server/nginx/sbin/nginx -s reload
curl --fail https://your-domain.example/api/healthz
curl -I https://your-domain.example/console/leads
```

Replace the example hostname. In the browser, open `/console/`, log in, open a lead detail, refresh its deep link and save an intentional test update.
After refresh, the console requires login again by design. Check the homepage, a localized industry page and `/admin/leads` too.
`/.env` must not be accessible. Do not place passwords in curl arguments, URLs, Nginx configuration or access logs.
Reload Nginx after changing an included routing template; normal static/frontend or API updates do not require changing this configuration.

| Symptom | Check |
| --- | --- |
| `nginx -t`: duplicate location/directive | Remove the old matching location or replace, rather than append, existing root/index directives |
| 502/504 | Backend readiness on loopback, PM2 logs, port and database connectivity |
| Console/static 404 or blank page | Actual `dist` root, built `console/index.html`, current hashed assets and filesystem permissions |
| API returns frontend HTML | Old whole-site proxy/pseudo-static rewrites, `/api/` prefix routing and absence of a trailing URI slash in `proxy_pass` |
| Login 401 | Administrator configuration and typed values; forwarded Authorization header; no conflicting Nginx-level Basic Auth |
| Save 403 | HTTPS, original Host (including port), preserved Origin and `TRUST_PROXY_HOPS=1` for one trusted proxy |

## Growth 1.2: optional CRM Webhook

This is a generic signed Webhook connector, **not a direct integration with a named CRM**. Select a CRM and provide an adapter/receiver that implements the contract below before enabling it. Review the service provider's handling of personal data and update applicable notices/agreements before transferring customer information. The default remains disabled and no CRM credentials are stored in the repository or database.

Apply migration `004_crm_outbox.sql`, then configure the server environment and restart the API:

```dotenv
CRM_SYNC_ENABLED=true
CRM_WEBHOOK_URL=https://your-approved-receiver.example/covarai
CRM_WEBHOOK_SECRET=replace-with-a-random-secret-of-at-least-32-characters
```

With `CRM_SYNC_ENABLED=false` (or unset), there is no delivery worker and no automatic event creation. Setting a URL/secret without enabling the flag does not start transfers. When enabled, **new** lead creation and subsequent administrator updates enqueue a snapshot in the same transaction as the local write. A CRM outage therefore does not prevent locally persisted inquiries; a database/outbox write failure rolls back and returns an error instead of fake success. Duplicate submission UUIDs do not create duplicate events or retroactively enqueue records submitted while disabled.

Existing leads can be sent individually from their detail page using **同步当前版本**, with an explicit confirmation checkbox. The same lead/revision is queued at most once. `/admin/crm` provides status and lead filters, pagination and manual retry of failed events; it never renders endpoint credentials or payloads. “Delivered” means the receiver returned HTTP 2xx, not that a third-party CRM has independently been verified.

The delivery worker runs inside the API process, with no separate PM2 service. It polls every 10 seconds and processes up to five events per pass, with a 10-second timeout per request. Events persist across restarts; expired two-minute leases can be reclaimed. Each lead's versions are sent in order; an undelivered earlier version blocks later versions for that lead, but not other leads. Lease tokens prevent stale workers from acknowledging a replacement worker's attempt.

Network/timeouts, HTTP 408/429 and 5xx errors retry after 60/300/900/3600 seconds, up to five attempts per cycle. Other non-2xx responses fail immediately; redirects are never followed. Manual retry starts a new cycle, retaining cumulative attempts and the original event ID/body. An expired lease at the fifth attempt also requires manual retry rather than infinite automatic attempts. Errors include the HTTP status or a sanitized transport code when available; response bodies, endpoint URL and signing secret are never saved as delivery errors. Local lead deletion cascades to queued snapshots; it does **not** erase information already accepted by a CRM, and an in-flight request may already have reached the receiver. Coordinate remote correction/deletion with the selected provider.

### Receiver contract (schema version 1)

Requests use `Content-Type: application/json` and two headers:

- `X-CovarAI-Event-Id`: stable UUID, also present as `eventId` in the body.
- `X-CovarAI-Signature`: `sha256=` followed by hex HMAC-SHA256 of the **exact raw UTF-8 request body**, using `CRM_WEBHOOK_SECRET`.

The JSON contains `schemaVersion`, `eventId`, `type` (`lead.created` or `lead.updated`), `occurredAt` and `lead`. Lead fields are `id` (string), `revision` (integer), `name`, `company`, `email`, `requestType`, `language`, `status`, `pagePath`, `utmSource`, `utmMedium`, `utmCampaign`, `createdAt`, `updatedAt`. Internal notes, owner, referrer and credentials are excluded. Event snapshots are immutable, so retries have the same body and signature.

The receiver must:

1. Validate the signature against the raw body before trusting JSON (use a constant-time comparison) and match the header/body event IDs.
2. Persist event IDs for deduplication. Delivery is **at least once**, because a receiver can accept a request before its acknowledgement is lost.
3. Upsert by lead ID and reject/ignore stale revisions; `lead.updated` must also support an initially absent lead.
4. Map CovarAI statuses to the selected CRM's fields, retaining `closed` as unclassified rather than interpreting it as a win.
5. Return 2xx only after durable acceptance, including already-accepted duplicate events. Use 5xx for temporary failures.

Example Node signature validation (this is not a complete CRM adapter):

```js
import { createHmac, timingSafeEqual } from 'node:crypto';

function validSignature(rawBody, header, secret) {
  if (typeof header !== 'string' || !/^sha256=[0-9a-f]{64}$/i.test(header)) return false;
  const received = Buffer.from(header.slice(7), 'hex');
  const expected = createHmac('sha256', secret).update(rawBody).digest();
  return timingSafeEqual(received, expected);
}
```

HTTPS is required for receivers. HTTP is accepted only on loopback in development for local testing. Integration tests require the real connector to remain disabled and the CRM event table to be empty before fixtures are created; they send only synthetic records to a local mock receiver, test timeouts/retry/ordering/leases, then remove their own data. Do not run these tests against an existing customer queue or production. SMTP and remote deployment remain independent and are not enabled by this connector.

## Responsive release checks

Check the production build, not only Vite development mode. Test all three languages on the homepage, role pages and industry pages at 320/375/390px phone widths, 768/1024px tablet widths, and 1280/1440/1920px desktop widths. Include a short landscape viewport (667x375), open the navigation menu, and scroll both the POC and whitepaper dialogs to their final controls. Confirm that the consent banner leaves the bottom navigation usable, and that the footer remains reachable above the floating dock. Code samples, scenario tabs and comparison tables intentionally scroll horizontally; their final options must remain reachable.

The browser-side assertions in `tests/browser/responsive.js` check clipping, overlapping header controls, dialog bounds and consent/dock collisions. With Vite running locally, execute `const { inspectResponsiveLayout } = await import('http://127.0.0.1:3000/tests/browser/responsive.js'); inspectResponsiveLayout();` in the browser console at each viewport, including on the local production server; an empty array means these geometric assertions passed. They are a separate browser check, not part of `npm test`, and do not replace visual and interaction checks.

Wait for AOS transitions to finish before measuring, or disable transitions (not transforms) during the geometry-only pass. The development-only `/tests/browser/dialogs.html?lang=en` fixture renders the currently unpublished whitepaper dialog for layout testing; `zh-CN` and `zh-TW` are also supported. This does not enable a whitepaper entry point on the public site.

Viewport checks in Chromium do not certify Safari, Firefox or real devices. Before public release, also check iOS Safari, Android Chrome, desktop Firefox/Safari/Edge, the mobile keyboard and device safe-area insets. Mobile form controls use 16px text to avoid automatic input zoom on iOS.

Include the React console's login, leads, detail, sales, analytics and CRM screens at the same phone/tablet/desktop sizes.
Phone lead lists use cards; report and queue tables intentionally scroll within their own focusable regions.
Verify long contact/source fields, a failed save with retained inputs, a revision conflict, CSV export, logout and a deep-link refresh requiring login again.
