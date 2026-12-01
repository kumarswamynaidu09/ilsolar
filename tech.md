# Technical architecture

## Runtime and dependencies

Node 22 or 24, Next.js App Router 16.4.6, React 19.3.1, TypeScript 5.9.3, Tailwind CSS 4.3.5, Radix Dialog 1.3.1, shadcn-style source Button with CVA 0.7.1, Lucide 1.85.0, Motion 12.43.0, Three 0.187.0, Fiber 9.8.2 and Drei 10.7.9. React Hook Form 7.92.0, Hook Form Resolvers 5.9.2 and Zod 4.6.7 handle intake. Supabase JS 2.120.0 and SSR 0.12.7 connect to Postgres and Auth. Resend 6.41.0 delivers mail. Playwright 1.65.1 and axe 4.14.1 cover browser behavior. The lockfile is authoritative. Native scrolling and demand-driven rendering avoid a second animation system.

## Application boundaries

Server pages fetch published content and generate metadata, sitemap and JSON-LD. UI controls own transient browser state. The 3D Canvas and Three implementation load after opening the viewer. Estimator and form modules load near the viewport, and the browser loads the Zod resolver when validating a submission. Admin pages and CSV export render per request; the proxy refreshes cookies and the application verifies the signed-in user for staff reads and mutations. Client components never receive a service-role key.

## API and data model

| Endpoint | Contract |
| --- | --- |
| POST /api/requests | Same-origin JSON, validated kind/contact/site, privacy consent, optional form fields and UUID. 201 returns message and reference after a durable receipt. 400 invalid, 403 cross-origin, 409 reused key with different payload, 415 media type, 429 rate limit, 503 unavailable. |
| GET /admin/export | Authorized matching filters of kind, status and contact/site search. CSV is private and capped at 5,000 rows. Spreadsheet-executable cell prefixes are escaped. |
| Admin server actions | Reverify role, validate operation, use record version for scheduling updates, invalidate updated public routes and redirect with feedback. |

Migration 001 owns requests, anonymous-approved projects, request_limits and the submit_request RPC. Migration 002 extends existing requests and projects, adds approved editorial records and a request_audit table. The request stores the validated payload as JSONB while status and assigned appointment time remain queryable columns. UUIDs preserve references. The scheduling trigger validates future local times and a partial unique index prevents conflicting confirmed hours. The audit trigger records status and assigned-slot changes with actor ID and timestamps. Legacy appointments retain existing state and may lack a scheduled slot.

Anonymous users can read only published projects and selected editorial columns. Authenticated users without app_metadata.role admin have no private request or content access. Staff can manage permitted rows. Public submission goes through a service-role-only RPC with an advisory lock, exact payload idempotency and a five-per-hour sender limit. Vercel requests use the platform client IP. Other hosts throttle by normalized phone unless a trusted edge controls traffic. Tokens and request payloads must stay out of logs.

## Mail, failures and operations

An existing saved request can retry with the same UUID. Staff delivery and customer appointment acknowledgements have separate states and provider idempotency keys. Within Resend's idempotency window duplicate calls are deduplicated. Staff can retry unsent notifications. Database or provider errors surface actionable feedback and scrubbed diagnostics go to server logs. Use Vercel and Supabase logs for availability, response errors and database health, and Resend events for mail delivery. Staff manually communicate confirmation timing. There is no public appointment inventory.

## Configuration and deployment

Use NEXT_PUBLIC_SITE_URL, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SERVICE_ROLE_KEY, RATE_LIMIT_SECRET, RESEND_API_KEY, REQUEST_EMAIL_FROM, REQUEST_EMAIL_TO and WHATSAPP_VERIFIED. Only the canonical origin is public configuration. Keep Secrets in Vercel scoped environment variables. Use isolated staging and production projects. Apply migrations in order and verify schema and access before deploying application changes. Run npm ci, lint, typecheck, unit and browser tests, then npm run build. On production, verify the main routes, contact map, content links, signed-in actions and a staging request and email before public launch.

## Performance and maintenance

Cache public content on a five-minute refresh and invalidate after publication. The hero uses pre-encoded AVIF crops with a JPEG fallback to avoid runtime encoding on initial visits. Next Image optimizes authorized Supabase Storage media. System font avoids font downloads. The hero is eligible for preload, galleries and map load on demand, and the Three scene renders when needed. The deployment process should monitor field Core Web Vitals independently of lab checks. Review production advisories and update the lockfile in staging. Verify backups and rehearse export and restore on non-production data, rotate credentials during staff changes, and process data and rate-limit retention on the approved schedule.

