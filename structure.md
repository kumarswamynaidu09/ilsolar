# Repository structure

Files created by package installation, builds and test runs are ignored below.

~~~text
.
├── app/
│   ├── admin/
│   │   ├── actions.ts
│   │   ├── export/route.ts
│   │   ├── login/page.tsx
│   │   └── page.tsx
│   ├── api/requests/route.ts
│   ├── privacy/page.tsx
│   ├── projects/[slug]/
│   │   └── page.tsx
│   ├── error.tsx
│   ├── globals.css
│   ├── icon.png
│   ├── layout.tsx
│   ├── not-found.tsx
│   ├── page.tsx
│   ├── robots.ts
│   └── sitemap.ts
├── components/
│   ├── ui/button.tsx
│   ├── editorial-ui.tsx
│   ├── hero-viewer.tsx
│   ├── project-media.tsx
│   ├── interactive-slots.tsx
│   ├── navigation.tsx
│   ├── portfolio.tsx
│   ├── request-panel.tsx
│   ├── savings-calculator.tsx
│   └── solar-scene.tsx
├── lib/
│   ├── admin.ts
│   ├── business.ts
│   ├── lead-tools.ts
│   ├── notify.ts
│   ├── savings.ts
│   ├── schema.ts
│   └── supabase.ts
├── public/
│   ├── solar-field.jpg
│   ├── solar-portrait.avif
│   ├── solar-wide-960.avif
│   └── solar-wide.avif
├── supabase/
│   ├── migrations/
│   │   ├── 001_initial.sql
│   │   └── 002_phase_two.sql
│   └── seed.sql
├── tests/
│   ├── site.spec.ts
│   ├── database.test.mjs
│   ├── local-integration.mjs
│   └── domain.test.mjs
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package-lock.json
├── package.json
├── playwright.config.ts
├── postcss.config.mjs
├── proxy.ts
├── tsconfig.json
├── requirements.md
├── design.md
├── tasks.md
├── product.md
├── tech.md
├── structure.md
├── README.md
├── PHASE_2_CHECKLIST.md
└── PHASE_2_REPORT.md
~~~

## Responsibilities

The root layout wraps public and admin entry points with common landmarks, tokens and metadata. The home page composes its service and portfolio data with client navigation, estimator, intake, viewer and contact controls. Project detail routes compose a media viewer, factual installation details, related project links and a project-scoped intake. The admin queue uses Server Components and validated Server Actions. CSV export has its own authenticated route.

Keep filenames lowercase and hyphenated outside framework conventions. Use PascalCase component names, camelCase functions and snake_case database fields. Use the @/ alias for source roots and relative imports for nearby shared modules. Keep small shared UI primitives in components/ui and domain concerns in lib. Avoid putting secrets, database access, form payloads or production contact data in client bundles and fixtures.

Form, navigation, modal and gallery state is local. Search state lives in URL parameters. Persistent status, approved content and notification state live in Postgres. CSS drives section reveals and dialog entry. Motion loads on demand for gallery transitions and the 3D viewer handles reduced motion. The 3D viewer owns feature detection and the loading boundary. The scene owns cameras, geometry, lights and the finite animation. Keep assets in local public storage or the approved Supabase bucket. Use factual alt text and never substitute illustration for project evidence.

Add schema changes as forward migrations, validate permissions independently of UI visibility and load configuration at environment boundaries. Unit tests cover deterministic domain functions and browser tests cover public interaction and unauthorized routes. Validate migration and credentialed journeys in isolated staging before production releases.

