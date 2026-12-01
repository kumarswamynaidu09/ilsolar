# iL Solar product

## Vision and mission

Help property owners around Eluru understand whether a solar installation fits their site, then give them a direct way to discuss construction with iL Solar. Give staff one place to review, respond to and track requests and publish approved evidence of work.

## Objectives and value

Convert relevant local visits into reachable enquiries. Collect enough context to start a useful conversation while keeping sensitive or speculative fields optional. Make it clear when a visit is pending. Publish only owner-approved work, service claims and testimonials. Explain the estimator's assumptions and invite a site-specific quotation.

| Persona | Problem | Journey |
| --- | --- | --- |
| Homeowner evaluating roof solar | Uncertain about space and billing impact | Reviews scope, enters usage and roof area, requests a quotation and receives a reference. |
| Commercial or industrial decision-maker | Needs a credible company and a defined installation scope | Reviews approved projects, uses the project quotation link and shares requirements. |
| Landowner planning a plant | Unsure about site readiness and access | Reads the assessment process and requests a consultation or site visit. |
| Staff coordinator | Needs reliable intake, contact details and scheduling | Signs in, filters leads, reads context, assigns a confirmed time or reschedules, then contacts the customer. |
| Content owner | Needs control over public claims and publication rights | Creates a draft, checks facts and consent, publishes, verifies the result and withdraws stale content. |

## Information architecture and conversion

Home → What iL Solar does → Planning and approved services → Portfolio → Process → Savings estimate → Google snapshot and verified testimonials → FAQs → Intake → Contact. Published projects have detail routes, galleries and related work. A mobile contact bar exposes telephone and quotation actions after the hero. The primary funnel is discovery, scope or evidence, enquiry, staff qualification and follow-up.

## Intake and admin workflows

- Quotation collects name, telephone and site location. Optional email, property type, bill, rooftop area, service needs and free text improve qualification. Consent is required. A project detail page passes the associated slug. A receipt and reference follow database persistence.
- Appointment requests collect visit type and optional preferred date and hour in Asia/Kolkata. Preferences are treated as requests. Email is optional. Where configured, customers with email receive a pending acknowledgement and staff receive a dashboard link.
- Staff search by contact or site, filter by type and status, page results and export a filtered CSV. Quotation and enquiry states progress from pending to in progress, closed or declined. Appointments use pending, confirmed, rescheduled, completed and cancelled. The system reserves one business-wide confirmed appointment per hour. Staff relay confirmed timing to customers.
- Projects, services, testimonials and supported business text settings have draft and publication controls. Required project image descriptions and approval confirmation guard publication. Testimonial evidence stays private.

## Priorities, measurement and release

| Priority | Scope |
| --- | --- |
| Launch | Verified company information, accessible quote and visit flows, role-protected operations, content approvals and live checks. |
| Next | Evaluate qualified-lead conversion, first-response time, outcome by request type, missed appointments and notification delivery. |
| Later | Separate staff roles, technician calendars, lead routing, approved CRM and analytics integrations, multilingual content, ongoing content review. |

Establish baselines from real consented analytics and staff outcomes before setting numerical business targets. Track request completion and scheduling conflicts from actual operational data. The technical release targets are WCAG 2.2 AA and Core Web Vitals p75 LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1, alongside Lighthouse 90+ on representative pages. Launch requires owner-verified services and content, a working staging delivery path, accessibility checks and a production verification plan.

