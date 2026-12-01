# iL Solar Phase 2 report

Phase 2 extends the existing Next.js site and Supabase schema. The original business identity, home route, request references and historical rows carry forward.

## Delivered

- Portfolio filters, published project detail routes, galleries with descriptive text, optional verified before-and-after comparison, related projects and project-linked quotations.
- Solar estimator with configurable yield, roof density and self-use, plus monthly generation, monthly and annual savings, capacity and simple payback when cost is entered.
- Consent and qualification data in the quote form, pending appointment acknowledgements, stable references, retry protection and clear backend-unavailable feedback.
- Appointment statuses and IST scheduling with one confirmed slot per hour, database conflict protection, stale-edit protection and an audit trail.
- Admin overview, search, state filters, pagination, spreadsheet-safe CSV, staff notification retries and controlled publishing for projects, services, testimonials and supported business settings.
- Local business SEO, approved Service records, project breadcrumbs, canonical metadata, social previews, sitemap and a branded 404.

## Design and architecture

The site retains the architectural hero and approved palette. Phase 2 adds a mobile contact bar, an on-demand map, a clearer estimator breakdown, improved admin and utility typography, and a 3D scene with instanced cells, shadows and a user-triggered current trace. The calculator, request form, validation library, gallery motion and 3D code load near use. Reduced-motion users receive a static flow trace and skip decorative transitions. Pending sections and modal content have loading or error fallbacks.

Supabase stores the leads and retains separate states for staff and customer e-mails. The additive migration extends constraints and indexed reads while preserving previous records. The admin role is checked server-side and through RLS. Request payloads and credentials are excluded from routine application logs. Database scheduling protection is independent of the form UI. Authenticated exports use no-store headers and guard spreadsheet formula prefixes.

## Bugs found and fixed

- Unavailable project URLs now return HTTP 404 and use the themed fallback.
- The mobile contact bar yields when intake is in view. Every requested viewport fits without horizontal document overflow.
- The focusable skip link stays visually clipped until focused.
- Form retries after a transport failure retain the same reference key. Receipts include a reference only after persistence.
- The favicon is served by Next metadata. The hero image receives high fetch priority, and below-fold code is deferred.

## Local verification

- ESLint, TypeScript, production build and all three Node unit tests passed.
- Playwright finished with 13 passed and one intentional skip. It covers desktop and mobile navigation, all seven requested widths, accessibility, request validation, network retry, unauthorized admin and CSV access, and the WebGL fallback. The responsive viewport sweep runs once in the desktop project.
- The local database test applied both migrations, loaded unpublished seed rows and verified record preservation, the rate limit, request idempotency, schedule conflicts, the audit trail, and authorization and publication policies.
- The loopback HTTP fixture uses synthetic project data and a real in-memory PostgreSQL store. It exercises metadata, the gallery, keyboard focus restoration, comparison, quotations, retry references and persistent pending appointments. Resend remains unconfigured in this fixture.
- A browser rendered the WebGL viewer and exposed its rotation and energy controls without page errors. The release homepage and privacy route were inspected on desktop and mobile, and project detail was reviewed with a private fixture.
- The production npm audit reported zero known vulnerabilities at the time of the audit.

## Performance measurements

Lighthouse 13.6.0, local production build, Edge, standard mobile and desktop lab settings. The server was warmed before the release pass. Scores are out of 100.

| Route and preset | Performance | Accessibility | Best practices | SEO | LCP | CLS | Total blocking time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home, mobile | 90 | 100 | 100 | 100 | 1.99 s | 0 | 376 ms |
| Home, desktop | 99 | 100 | 100 | 100 | 0.72 s | 0 | 90 ms |
| Privacy, mobile | 87 | 100 | 100 | 100 | 0.78 s | 0 | 503 ms |

The initial mobile home score was 73 with a 3.13-second LCP. The final home meets the lab target. Mobile privacy remains below the 90 performance target in this run. Final JSON reports are in the ignored .hallmark/phase2-captures directory. INP and the 75th-percentile field metrics require traffic on the deployed domain. Total blocking time here is a lab diagnostic. [Google Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals)

## Launch status

The externally credentialed acceptance pass remains pending. Configure an isolated Supabase project with migrations 001 and 002, publishable and service keys, a staff account with admin app metadata and an approved portfolio bucket. Configure the canonical Vercel HTTPS domain, rate-limit secret, Resend API key, verified sender and staff inbox. Obtain owner approval for project photos, individual testimonials, service claims and WhatsApp before enabling them. Confirm the embedded map, customer mail delivery, authenticated staff workflows and field Core Web Vitals using the real deployment.

The project tracks a single appointment calendar and retains the Phase 1 hero as a labeled illustration. Project media and testimony are only published from owner-approved records. The setup, migration order and backup procedure are in README.md.

