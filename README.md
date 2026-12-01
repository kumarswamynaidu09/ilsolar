# iL Solar

Next.js portfolio, solar estimator, intake and staff dashboard for iL Solar in Eluru.

## Local development and QA

Use Node 22 or 24 and npm. Run `npm ci`, then `npm run dev` and open http://localhost:3000. Run `npm run lint`, `npm run typecheck`, `npm run test:unit` and `npm run build`. Install the Playwright Chromium browser with `npx playwright install chromium` and run `npm test`. With Edge installed, set `PLAYWRIGHT_CHANNEL=msedge` in the test environment. The browser suite uses port 3100.

The SQL integration test accepts the path to a locally installed PGlite module in `IL_SOLAR_PGLITE_MODULE`. Install it in an isolated directory, then run `node --test tests/database.test.mjs`. It creates a fresh in-memory database, seeds synthetic fixtures inside the test and applies both migrations. After building the site, use the same environment variable and run `node tests/local-integration.mjs` to exercise browser project media and intake using synthetic loopback data and an actual in-memory datastore. Ports 3101 and 3205 must be free for this integration run. The main installation and production bundle do not need PGlite.

With credentials absent, requests show an outage message and provide the company phone number. The hero is labeled editorial illustration. Projects, comparison images, individual reviews and verified service structured data require approved material.

## Supabase staging setup

1. Create an isolated Supabase project. Apply `supabase/migrations/001_initial.sql` and then `002_phase_two.sql` to a fresh database. For a Phase 1 database already on migration 001, back it up, test on a clone and apply only 002. Use `supabase/seed.sql` only in a local development database. Its synthetic drafts remain unpublished.
2. Create a public bucket named `portfolio` for owner-approved JPEG, PNG, WebP or AVIF images. Upload after checking usage rights. Use public object URLs with no query parameters. Keep private approval records, customer data and unpublished assets requiring privacy out of this bucket.
3. Disable public signup. Provision approved staff in Supabase Auth and set `app_metadata.role` to `admin` using a trusted administrative tool. Enable account safeguards for the relevant Auth configuration, rotate access for departing staff and require a unique password.
4. Copy `.env.example` to `.env.local` for local integration. Set your Supabase URL, publishable key, server-side service-role key and independent rate-limit secret of at least 32 characters. For example, generate the secret using Node crypto randomBytes. Keep the service key outside any NEXT_PUBLIC variable.
5. Verify a Resend sender domain. Set `RESEND_API_KEY`, `REQUEST_EMAIL_FROM` and `REQUEST_EMAIL_TO` to the monitored staff mailbox. Test the staff notification and an optional pending acknowledgement with controlled test addresses.
6. Reconcile legacy confirmed visits without assigned slots. Confirmed entries reserve one business-wide hour; rescheduled entries remain tentative until confirmed. Staff contact the customer directly once timing is agreed.
7. Approve service claims, testimonial text, projects and media before publishing. Record approval references in the editorial dashboard. Only enable `WHATSAPP_VERIFIED=true` after confirming that +91 94403 16267 accepts business messages.

## Vercel preparation

Import the repository using the Next.js preset and a supported Node runtime. Use isolated environment scopes and databases for Preview and Production. Set `NEXT_PUBLIC_SITE_URL` to the canonical HTTPS origin. Attach the owner-approved domain, configure DNS in the domain provider and verify HTTPS, redirects and canonical URLs through Vercel. Migration changes should be applied before deploying code that uses them. No deployment is performed by the source or tests.

## Verification and maintenance

- Check home, privacy, published project pages, sitemap, social previews, phone links and on-demand map. Check mobile and keyboard layouts with reduced motion.
- Submit synthetic quotation and appointment requests in staging. Confirm stable references, duplicate protection, pending state, email delivery and staff recovery of a failed email.
- Test non-admin rejection and the staff role. Confirm conflicting appointments, inspect the audit trail, validate filtered and escaped exports and verify draft and published visibility.
- Audit Lighthouse on representative production routes and use Search Console or consented real-user performance collection to monitor field Core Web Vitals.
- Confirm provider backups and point-in-time restore coverage. Store any approved backup outside the app workspace with encrypted, restricted access. Rehearse restoring into a separate project and verify schemas, roles, counts and object availability before a recovery is considered complete.
- Review Vercel, Supabase and Resend errors without logging contacts or payloads. Remove data and expired throttle records according to the owner-approved retention schedule. Review dependency advisories, staff access, the accuracy of approved claims and domain/sender renewal periodically.

