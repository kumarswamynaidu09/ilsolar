# Requirements

Build an Eluru solar construction portfolio that supports discovery, a quotation and a consultation or site visit. The supplied name, address, phone, hours and screenshot rating are the business facts available. Services require owner confirmation. Projects and individual reviews need verified source material.

## Acceptance
- Responsive navigation, solar hero and 3D option, company profile, services, project filter and gallery, process, benefits, calculator, rating, FAQ, request forms, location and footer.
- Validate every request server side. Persist before reporting success. Use spam controls and business email notifications. Appointments start pending.
- Require authentication and an administrator role for all dashboard reads and mutations. Enforce database permissions independently.
- Target WCAG 2.2 AA, maintain native keyboard access and reduced-motion support, and retain a static hero when WebGL is unavailable.
- Include metadata, sitemap, robots and local business structured data. Verify the production build and critical flows with Playwright.

## Visitor and staff journeys

| Journey | Expected result |
| --- | --- |
| Navigate from any screen width | The menu exposes the main sections. The phone opens a dialler, and the map has a directions link. |
| Explore the hero model | The dialog opens on demand, can be used with keyboard controls and restores focus on closing. Devices without WebGL receive a static module diagram. |
| Filter projects | Only matching published projects appear. Each project opens a gallery, or the selected filter explains the absence of approved projects. |
| Estimate savings | Valid changes update the annual estimate. Invalid values show feedback. Assumptions are disclosed alongside the result. |
| Send a quotation or enquiry | Invalid fields identify corrections. A saved record returns a receipt. Unavailable services show a telephone fallback and preserve entered values. |
| Request a consultation or site visit | The visitor chooses a visit type and may suggest a date. A new record begins pending and staff can update its status. |
| Manage requests | Authorized staff can filter and page through records, progress requests, confirm appointments and retry failed staff emails. |
| Manage the portfolio | Staff can create, edit, publish and withdraw projects. Public requests to the database can read only published projects. |

## Phase 2 release additions

- Provide verified project detail pages, galleries with descriptive image text, optional genuine comparisons and related project links.
- Estimate capacity, monthly and annual savings, generation and payback when cost is entered. Disclose how inputs and assumptions are used.
- Collect consent and relevant qualification fields. Return a stable reference only after persistence. Send an optional appointment acknowledgement.
- Keep requested times distinct from confirmed slots. Assign one confirmed business-wide appointment per hour in Asia/Kolkata and surface conflicts.
- Add searchable, paged staff request management, private CSV export, audit history and verified editorial publishing.
- Verify 320, 375, 390, 768, 1024, 1440 and 1920 pixels. Measure Lighthouse lab scores and report production field measurement separately.

## Release verification

The launch gate includes a successful production build, approved content, an authorized staff account, real staging requests and verified email delivery. Review responsive behavior, keyboard access, third-party map rendering and deployed Core Web Vitals before announcing the domain.

