# PRD — Blockchain Association of Namibia (BAN) Website & Membership Platform

- **Status:** In build (v1.10)
- **Owner:** George Nekwaya (Ketchup Solutions)
- **Client:** Blockchain Association of Namibia — Aminah Ndeulita
- **Date:** 2026-07-06
- **Repository:** `ban/` (Next.js 15 + Neon, live)

---

## 0. Implementation Status (2026-07-07)

**Stack live:** Next.js 15 App Router + TypeScript + Tailwind 4 + daisyUI 5 (**light mode only**); **Neon** Postgres `ban-website` (`silent-forest-93160012`, org `smartpay`); Drizzle ORM; **Auth.js v5** (roles + tiers); **Vercel Blob** + **sharp** media; Montserrat display + IBM Plex Mono; Phosphor icons. Deployed on Vercel (`ban-gamma-black.vercel.app`).
**Done**
- **Design system / standard:** `BRAND.md` (canonical page template + rules), `lib/brand.ts` tokens, `/brand` living style guide, BAN Blue locked, **single light theme** (light mode only; `dark:` neutralised), hero background images on every `PageHero`, shared primitives (`Section`, `PageHero`, `FeatureBand`, `ClosingCTA`, `IconCard`, `Prose`, `RenderedHtml`) + Tailwind Typography.
- **Full marketing IA (ACT-modelled):** Home, About, What We Do + 6 pillar sub-pages, Membership, Events + Summit + event detail, Resources hub + News/Press/Publications/Webinars (+ detail), Incubation, Partners, Members, Scholarship, Regulation (Virtual Assets Act explainer + tracker), Contact, legal (Privacy/Terms/Cookies/Disclaimer). Grouped nav with dropdowns; footer + sitemap in sync. No dead-end links.
- **Data layer:** schema applied to Neon (`profiles, memberships, payments, leads, media, content, team, partners`); content + team seeded.
- **CRUD (verified end-to-end against Neon):**
  - **Create** — `POST /api/signup` (member + membership + payment), `POST /api/leads` (contact/partner/etc), `POST /api/admin/content`.
  - **Read** — admin Members + Leads pages read live from Neon; `GET /api/admin/content`.
  - **Update** — Adumo webhook updates payment + membership status; `PATCH /api/admin/content/:id`.
  - **Delete** — `DELETE /api/admin/content/:id`.
  - Admin **Content manager** UI (`/admin/content`) does create/edit/delete against the `content` table.
- **Payments:** Adumo Online Virtual (Namibia/SA gateway) wired in test mode — JWT init on signup, webhook verifies `_RESPONSE_TOKEN` + `cuid`, `_RESULT` 0/1 = success. Secrets moved to env with test fallbacks.
- **Logging:** all server code uses `lib/logger.ts` (no `console.*`).

**Since v1.1 (now done):**
- **Auth + tiers:** Auth.js v5 credentials (bcrypt on `profiles`); session carries `role` + active `tier`; middleware gates `/admin` (admin) + `/portal` (member); `/api/admin/*` + media write APIs role-gated; tier gating on private media. Auth consolidated in `lib/authz.ts`. Login + logout live.
- **CMS swap:** public News/Press/Publications/Webinars/Events + legal policies **read from Neon** (`lib/cms.ts`); Tiptap WYSIWYG editor with cover images; covers render publicly.
- **Media (Vercel Blob):** validated + sharp-processed upload, gated delivery proxy, metadata edit/replace/delete, search/filter/pagination library with "used by", avatar cropper.
- **Settings & account:** editable Organisation (`site_settings`), legal policies, avatar + profile + password.

**Since v1.2 (now done):**
- **Member portal fully wired to Neon:** Directory (opted-in members via `profiles.showInDirectory` + active membership), Resources (publications + webinars from `content`), Events (`content` type=event), Opportunities (new `content` type=opportunity, admin-manageable, role fields in `meta`) — all replacing hardcoded stub data, each with a proper empty state.
- **Admin Payments** reads live from the `payments` table (joined to memberships + profiles); fake rows removed.
- **Leadership team** renders from the `team` table (no placeholder people, no external images); real Executive Director seeded.
- **Payment success page hardened:** removed browser-exposed JWT secret + insecure client-side token verification + raw JSON dump; now a server component that reflects DB membership status (activation stays in the signed Adumo webhook).
- **Reusable primitives:** `components/ui/{EmptyState, StatCard, SectionHeading}`.

**Since v1.3 (now done):**
- **Signup hardened (critical fixes):** password is now hashed + stored at signup (was silently discarded — paying members could never log in); pricing is server-authoritative from the canonical tier table (client-supplied amounts ignored); full payload validation (tier enum, name, email, password >= 8); existing profiles never have passwords overwritten.
- **Member login routes by role** (member -> /portal/dashboard, admin -> /admin/overview); directory opt-in toggle in portal settings wired through the account API to `profiles.show_in_directory` (column added to Neon).
- **Lead triage:** admin Leads page is interactive (new -> contacted -> closed) via `PATCH /api/admin/leads/:id` (admin-only).
- **Partners table integrated:** `lib/partners.ts` + `PartnerWall` on Home and Partners pages; renders only when real partners exist (no placeholder logos).
- **Playwright e2e:** 41 tests green against production, incl. signup API rejection payloads and lead-triage authz.

**Since v1.4 — validation & security audit (all 15 findings fixed):**
- **Critical:** Adumo secrets no longer have committed fallbacks (`lib/adumo.ts` fails closed; ADUMO_* set in Vercel env); anonymous signup can no longer modify an established account (409 on existing email — takeover regression-tested).
- **High:** webhook verifies the paid amount against the membership before activating; IP rate limiting on public POSTs (`/api/signup`, `/api/leads`) via shared `lib/rateLimit.ts`; avatar linking checks media ownership (IDOR closed).
- **Medium:** WYSIWYG HTML sanitized server-side on write (`lib/sanitize.ts`, strict allowlist) for all content create/update; per-field type/length/enum validation on content POST+PATCH (shared `lib/contentValidation.ts`, cover image existence checked, `opportunity` type included); leads length caps; org settings validate email format + http(s) URLs; unbounded `preferences` passthrough removed.
- **Low:** password form min-length + busy state; upload modal client pre-checks (type/size); media DELETE wrapped with logging; signup surfaces specific server errors.
- **E2E:** 42 tests green against production, incl. duplicate-signup 409, invalid-payload 400s, and admin-only triage.

**Since v1.5 — full validation-gate pass (Master System Design Guide Phases 0-5):**
- **Test layers built:** ESLint (`eslint.config` via `.eslintrc.json` + `next/core-web-vitals`), Vitest unit suite (`npm run test:unit`, 35 tests over `lib/rateLimit`, `lib/sanitize`, `lib/teamValidation`, `lib/contentValidation`, `lib/csv`, `lib/tiers`), security headers (`next.config.mjs`: HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy — confirmed live via `curl -I`), axe-core a11y scans + 375px responsive checks + rate-limit probe added to the Playwright suite (now 50 tests).
- **Results:** `tsc` 0 errors; `next lint` 0 warnings/errors; Vitest 35/35; Playwright **50/50 green against production**; `npm audit` 6 moderate (0 high/critical) — transitive esbuild/postcss via drizzle-kit/next dev deps, no fix without a breaking major-version bump, accepted risk; secret scan clean; `.env.e2e` confirmed gitignored.
- **Real bugs found and fixed by the audit:** homepage hero image was the only `PageHero` background missing the `?q=80&w=2000` size/quality params every other hero used — full-resolution Unsplash hotlink was driving a 12.5s LCP; fixed to match the existing pattern (LCP now ~5.6-5.8s). Missing favicon (best-practices 96→100). WCAG AA contrast failure on small muted text (`text-base-content/55` = 3.93:1, needs 4.5:1) across 9 files — bumped to `/70` (accessibility 90→93).
- **Lighthouse (mobile, simulated throttling) — final:** Performance **68**, Accessibility **93**, Best Practices **100**, SEO **100**. Performance has not reached 90; root cause is architectural, not a quick fix — multiple `PageHero`/`FeatureBand` background images site-wide are hotlinked from Unsplash via inline CSS rather than `next/image`, so there's no responsive `srcset`, no `priority` hint, and the browser pays external DNS+TLS+download on the critical rendering path. Recommended next step: convert hero backgrounds to `next/image` (or self-host pre-compressed WebP) with `priority` on above-the-fold heroes.
- Full evidence trail in `.agents/VALIDATION.md`.

**Open gaps (next phases)**
- **Vercel Blob store connection** — created; must be connected to the project in the Vercel dashboard to inject `BLOB_READ_WRITE_TOKEN` (CLI can't link non-interactively); uploads go live once connected.
- **Payments go-live** — replace Adumo test creds with live credentials + confirm BoN posture; recurring-billing decision.
- **Transactional email** (receipts, confirmations, password reset) — not wired.
- ~~Content admin for new types~~ — done: ContentEditor has tailored fields for events (where/kind) and opportunities (company/location/job type/apply URL) with validated `meta`; `/admin/team` CRUD manages the About-page leadership.
- ~~Automated tests~~ — done: Playwright e2e (50 tests: public pages, journeys, auth gating, member portal, a11y, responsive, rate-limit) + Vitest unit suite (35 tests), both run against production.
- **Password reset** — no self-service "forgot password" flow (blocked on transactional email); members can change their password when signed in.
- ~~RSVP / event registration~~ — done: per-event registration form stores `event` leads with the event reference; staff triage them in admin.
- **Performance (Lighthouse mobile)** — 68/90, below the ≥90 target; LCP down from 12.5s to ~5.6s after fixing the homepage hero, but hero background images across the site still need conversion to `next/image` (or self-hosted, pre-compressed) for a real fix. Accessibility (93) and Best Practices/SEO (100/100) already clear ≥90.

**Since v1.6 — membership applications CRM (Jotform replacement):**
- Public **Corporate** and **Associate** application forms (`/apply`, `/apply/corporate`, `/apply/associate`) replace pay-first Jotform capture. Field labels, radio/checkbox values, nationality list, authorised-representative name/position, drawn signature, and user-entered date match the live BAN Jotforms (`262221290379557`, `262223840928560`). Declaration copy matches those forms: submission does not guarantee membership; fees are payable after approval.
- Neon tables (Wiebe): `type_definition`, `application`, `application_status_log` (immutable), `application_document`, `crm_activity`. Types and statuses are config rows, not new enums. No FK/CASCADE/triggers on the new tables. Money is `NUMERIC(15,2)` + `currency_code`. UUIDs generated in the app. Soft delete on operational rows. `org_id` on every new table.
- Admin CRM at `/admin/applications`: filter, open a record, change status through an allowed path (logged), add notes/calls/emails, download PDF pack, print view, CSV export, convert an approved application into a pending `memberships` row.
- Supporting documents upload to Vercel Blob as `visibility=admin` and are served only through the gated media proxy.
- Existing `/signup` remains the **post-approval payment** path (Adumo). Marketing CTAs now point at `/apply`.

**Since v1.6.1 — frontend audit close-out:**
- Application form maps API and client errors onto named fields (including checkbox groups and signature) and focuses the first failing control. Signature can be typed or drawn. Supporting documents sit after the declaration.
- `/signup` tier picker is a real radio group. Marketing footer is hidden on `/admin` and `/portal`. Reveal no longer starts at `opacity: 0`.
- Applications inbox shows empty and filtered-empty states. Apply, header, footer, login, and signup copy live in `lib/copy/`. Nationality is a searchable combobox over the Jotform list. Hero and feature-band images use `next/image` instead of CSS Unsplash backgrounds.

**Since v1.7 — signup gate, live catalog, party spine:**
- `POST /api/signup` is post-approval only. It requires an `approved`/`fee_due` application for that email, or a pending membership created by convert. Ungated pay-first signup returns 403. Payment attaches to the converted membership when one exists.
- Runtime catalogs read `type_definition` (cached per request) with a seed-aligned TypeScript fallback. Unused `draft` status removed. Activity codes aligned to `note` / `call` / `email` / `review` / `status_change` / `document_request`. Jotform option lists (persona, industry, nationality, why-join, …) are INSERTs in `type_definition`.
- Additive party spine: `organization` (BAN row = `BAN_ORG_ID`), `party`, `party_party` (`signatory_of`), `application.party_id`, `membership_status_log`. Submit uses client UUIDs and links `party.profile_id`. No `crm_contacts` table.
- Generated documents persist to Blob + `generated_document` (`application_pack`, `certificate`, `receipt`). Signature raster is stored as `application_document` / media, not a data-URL in `answers`.
- `/admin/members/[id]` is the member 360 (party, applications, memberships, payments, documents, activity). Overview “Applications to review” counts `submitted` + `under_review` + `more_info`.

**Since v1.8 — admin membership plans (no hardcoded billing tiers):**
- Legacy `student` / `individual` / `corporate` billing enum and hardcoded N$150 / N$300 / N$1000 marketing prices removed. Membership fees, benefits, and labels are admin-managed `membership_plan` rows in `type_definition`.
- Admin **Plans** portal at `/admin/plans`: create, edit, reorder, soft-delete plans (default fee, benefits, application-type eligibility, published/featured flags).
- Application CRM: admin assigns `plan_code` + `proposed_amount` on application detail; convert to pending membership requires both; inbox shows plan and fee columns; CSV export includes plan label and amount.
- Signup/payment: no client tier picker; `/api/signup/preview` and pay charge the admin-set amount on the pending membership only.
- Public marketing (`MembershipPathCards`, homepage, `/membership`) renders published plans from the database. Member portal certificates, directory, and status cards use plan labels. Media gating uses `min_plan_code`.

**Since v1.9 — payment-gated activation + CRM/ops UX:**
- Application status machine no longer allows free `activated` from status buttons. Activation requires Adumo paid webhook **or** admin **Record manual payment** (EFT/cash/scholarship/waived, including fee `0`).
- Admin membership API: edit pending plan/fee/seats, cancel pending (returns application to approved), manual-pay activate, active plan/seat change, lapse/cancel. `memberships.seat_count` supports corporate multi-seat (admin-managed).
- Application detail: workflow stepper, toasts, approve-without-offer warning, copy pay link, fee-due email via Resend when configured (otherwise mailto), CRM notes rail, admin answer edits + document upload.
- Inbox: search, saved views (awaiting plan / fee due / needs review), overview deep-links. Members list is person-centric with search/filters; member 360 has actions + profile edit.
- Plans: usage counts, restore archived, duplicate, tighter delete guard, public/CRM form sections + live card preview. Distinct Plans vs Payments nav icons.
- Signup is email-first with `?email=` deep link and offer hero before account/pay. Apply form is multi-step (About → Documents → Declaration). Marketing path cards are path-first with “from N$X · confirmed after review”.

**Since v1.10 — CMS hardening:**
- Partners admin CRUD at `/admin/partners` (logo via media, soft-delete). Public partner wall ignores deleted rows.
- Content soft-delete + unique live `(type, slug)`. Unpublished/deleted content is not reachable by public slug getters.
- Events: rich `body` HTML on detail pages; Upcoming vs Past listing via `meta.timing`. Content editor auto-slugs from title until the slug field is edited.

---

## 1. Executive Summary

The Blockchain Association of Namibia (BAN) is a national non-profit positioning Namibia as a leading blockchain innovation hub in Africa. Today BAN has marketing copy, a logo, and three proposed membership tiers — but no digital presence. This PRD specifies a public marketing website **and** a membership platform that lets BAN recruit, bill, and serve members; publish events and news without a developer; and present a credible face to regulators, corporates, and international partners.

The core value proposition is a single destination that (a) explains what BAN does and why it matters, (b) converts visitors into paying members across three tiers (Student N$150, Individual N$300, Corporate N$1000 per month), and (c) gives members ongoing value through a portal (directory, events, job board, resources, digital certificate). The build must fit the Namibian context: pricing in Namibian Dollars (NAD), local payment methods, and forthcoming Namibian data-protection expectations.

**Launch goal:** A production-grade, mobile-first marketing site with working membership signup and payment collection, a CMS-backed events/news system, and a member portal — acquiring paying members and promoting the flagship Blockchain Summit, with an admin back office BAN staff can operate themselves.

---

## 2. Mission

**Product mission:** Give BAN a trustworthy, self-serviceable digital home that turns national interest in blockchain into an active, paying, engaged membership community.

**Core principles:**
1. **Credibility first** — the site must read as an official national body: professional, accurate, compliant, and free of hype or unlicensed financial claims.
2. **Self-service for staff** — non-technical BAN staff manage content, members, and events without engineering help.
3. **Namibia-native** — NAD pricing, local payment rails, local context, and readiness for Namibian data-protection law.
4. **Conversion-oriented** — every page has a clear path to Become a Member or Partner With Us.
5. **Accessible & fast** — mobile-first, WCAG 2.1 AA basics, performant on low-bandwidth connections.

---

## 3. Target Users

### Primary personas

| Persona | Who | Tech comfort | Key needs | Pain points |
|---|---|---|---|---|
| **Prospective member** | Student, developer, entrepreneur, professional | Medium–high | Understand value, compare tiers, join & pay quickly | Unclear benefits, no local payment option, distrust of "crypto" orgs |
| **Corporate / partner** | Company, bank, gov agency, sponsor | Medium | Assess legitimacy, partnership options, talent pipeline | No proof of legitimacy, no clear partnership path |
| **Existing member** | Any tier | Medium | Access benefits, events, directory, job board, certificate, renew | Nowhere to "use" the membership after paying |
| **BAN staff / admin** | Aminah + team | Low–medium | Publish events/news, manage members & payments, export data | Dependence on a developer for every change |
| **Regulator / policymaker** | Ministry, BoN, NAMFISA | Medium | Verify who BAN is, governance, positioning | Cannot find leadership, mandate, or contact |

---

## 4. Scope

### In Scope — Core Functionality
- [x] Public marketing site: Home, About, What We Do, Membership, Events, News, Incubation Hub, Partner With Us, Contact
- [x] Membership signup flow for all 3 tiers with account creation
- [x] Formal Corporate + Associate application forms with document upload, review CRM, PDF/print pack (v1.6)
- [ ] Online payment collection in NAD (Adumo wired in **test mode**; live credentials + recurring-billing decision pending)
- [ ] Automated receipts/invoices and membership confirmation email
- [x] Digital membership certificate (auto-generated PDF)
- [x] Member portal: profile, membership status, downloadable certificate, member-only resources, events list, opportunities, member directory (opt-in)
- [x] Events system: list, detail pages, featured Summit landing page, and per-event RSVP (stored as `event` leads, triaged in admin)
- [x] News/blog system
- [ ] "Partner With Us" inquiry + "Contact" forms: DB capture + newsletter capture done; email notification pending
- [x] Admin back office: members, applications CRM, content (incl. event/opportunity meta), payments, leads triage, media, team, overview (live counts), CSV export (members/payments/leads/applications)

### In Scope — Technical
- [x] CMS for non-technical editing of events, news, and key page content
- [ ] Authentication: email/password done (Auth.js v5 + bcrypt); magic link pending
- [x] Role-based access (public / member / admin), server-enforced
- [x] **Media & asset management** — uploads, image processing, gated file access, admin media library (see §10A)
- [x] Responsive, mobile-first UI using BAN brand (light mode only)
- [x] SEO basics: metadata, sitemap, robots, branded OG image (`app/opengraph-image.tsx`), Vercel Analytics
- [ ] Transactional email (receipts, confirmations, password reset)

### In Scope — Compliance
- [x] Privacy Policy, Terms of Service, Cookie notice/consent (DB-editable policies)
- [x] Payment data handled by PCI-compliant gateway (no card data stored by BAN)
- [x] Financial/crypto disclaimers ("not financial advice") — footer + membership + resources

### Out of Scope (future phases)
- [ ] Native mobile apps
- [ ] On-chain membership NFTs / token-gated access
- [ ] Crypto/stablecoin payment acceptance
- [ ] Online AGM voting / governance module
- [ ] Full-featured job board (employer accounts, applications) —
- [ ] Incubation Hub application & cohort management workflow —
- [ ] LMS / hosted courses — 
- [ ] Multi-language (Afrikaans/Oshiwambo/German) localization
- [ ] Corporate multi-seat **self-management** dashboard (admin can set `seat_count` on memberships today)

---

## 5. User Stories

1. **As a prospective member**, I want to compare the three membership tiers side by side, so that I can pick the one that fits me. *(Example: a UNAM student sees Student N$150/mo highlighted with "most popular for students.")*
2. **As a prospective member**, I want to sign up and pay in Namibian Dollars using a method I have, so that I can join without a foreign card. *(Example: pays via PayToday/EFT and instantly gets a receipt.)*
3. **As a new member**, I want to receive a digital certificate and badge, so that I can prove and share my membership. *(Example: downloads a branded PDF certificate from the portal.)*
4. **As a member**, I want a portal where I can see my status, renewal date, events, and member-only resources, so that my membership has ongoing value.
5. **As a corporate prospect**, I want to submit a partnership inquiry and see partnership benefits, so that my company can sponsor or recruit. *(Example: a bank submits interest in Summit sponsorship.)*
6. **As BAN staff**, I want to publish a new event and a news post without a developer, so that the site stays current. *(Example: Aminah posts the 2026 Summit date from an admin editor.)*
7. **As BAN staff**, I want to see who joined, their tier, and payment status, and export it, so that I can manage the membership and finances.
8. **As a regulator**, I want to find BAN's mandate, leadership, and contact details, so that I can verify legitimacy before engaging.

### Technical user stories
9. **As an admin**, I want role-based access so that only staff can edit content and view member PII.
10. **As a developer**, I want member/payment data in a managed Postgres database with enforced server-side access control and audit trails, so that PII is protected and auditable.

---

## 6. Core Architecture & Patterns

**Approach:** A single Next.js (App Router) application deployed on Vercel, backed by **Neon (serverless Postgres)** for data, **Auth.js v5** for identity/sessions, and **Vercel Blob** for media. Marketing pages are statically generated / ISR for speed and SEO; the member portal and admin are dynamic, auth-gated routes. Editable content (events, news, resources, opportunities, policies, select page copy) lives in Neon tables surfaced through the custom admin, so staff never touch code. Payments are delegated to the Adumo Online gateway via a signed webhook that updates subscription status.

Because Neon (unlike Supabase) is Postgres-only, three concerns that were "batteries-included" now need explicit components: **auth**, **object storage**, and **authorization** (no Supabase RLS+JWT out of the box). This aligns with the Master System Design Guide house stack (Next.js App Router + Neon + Drizzle + daisyUI on Vercel).

```
ban/
├─ app/
│  ├─ layout.tsx  page.tsx  globals.css        # root shell + home + design tokens
│  ├─ loading.tsx  error.tsx  not-found.tsx     # global UI states
│  ├─ robots.ts  sitemap.ts                     # SEO
│  ├─ about/  what-we-do/[slug]/  incubation/   # marketing: mission, pillars, hub
│  ├─ membership/  scholarship/  partners/      # marketing: join, funding, partners
│  ├─ events/[slug]/  summit/                   # marketing: events + flagship summit
│  ├─ news/[slug]/  resources/[section]/[slug]/ # marketing: news + resource library
│  ├─ regulation/  contact/                     # marketing: VAA stance + contact
│  ├─ privacy/  terms/  cookies/  disclaimer/   # legal (DB-editable policies)
│  ├─ brand/                                    # living style guide
│  ├─ login/  signup/  members/                 # auth entry + member landing
│  ├─ payment/success/  payment/failed/         # Adumo redirect targets
│  ├─ portal/                                   # auth-gated member area
│  │  ├─ layout.tsx (DashboardLayout + nav)
│  │  ├─ dashboard/  membership/  certificate/
│  │  ├─ directory/  resources/  events/  opportunities/  settings/
│  ├─ admin/                                    # role=admin only
│  │  ├─ layout.tsx  overview/  members/  leads/
│  │  ├─ content/  content/new/  content/[id]/edit/   # CMS CRUD
│  │  ├─ media/ (MediaClient)  payments/  settings/
│  └─ api/
│     ├─ auth/[...nextauth]/                    # Auth.js handlers
│     ├─ signup/  account/  account/password/   # registration + profile
│     ├─ leads/                                 # contact / partner / scholarship
│     ├─ media/  media/[id]/  media/upload/     # gated proxy + secure upload
│     ├─ admin/content/  admin/settings/        # admin write APIs
│     ├─ portal/certificate/                    # PDF generation
│     └─ webhooks/adumo/                         # signed payment webhook
├─ components/
│  ├─ Header  Footer  Logo  Icon  blocks  BentoCard  Reveal   # marketing/system
│  ├─ Header/nav, DashboardLayout, DataTable                  # shells
│  ├─ ContentEditor  RichTextEditor  MediaPicker  AccountForm # editors/forms
│  ├─ AvatarEditor  media/(UploadModal, MediaLibraryDialog)   # media
│  ├─ portal/(MembershipStatusCard, PortalNav, CertificateTemplate)
│  └─ ui/(EmptyState, StatCard, SectionHeading)               # reusable primitives
├─ lib/    # db (Drizzle+Neon), authz, blob (Vercel Blob + sharp), cms, members,
│          # account, logger, brand, heroImages, content, siteSettings, site
└─ db/     # schema.ts (Drizzle schema as code) + migrations
```

**Key patterns:**
- **Server-enforced RBAC** — `profiles.role ∈ {member, admin}`; every portal/admin route and API handler checks the session server-side (no trust in the client). Authorization is centralized in `lib/auth`.
- **Webhook-driven subscription state** — gateway is source of truth for payment; app reconciles `memberships.status`.
- **Content-as-data** — events/news/resources are Neon rows managed through admin CRUD, not hardcoded.
- **Media through a proxy** — private/gated files never served from a public URL; access checked per-request (see §10A).
- **Brand design tokens** — colors, type, spacing defined once as a **daisyUI theme** (light only) from the logo palette.
- **Reusable primitives** — shared UI (`EmptyState`, `StatCard`, `SectionHeading`) keep list/empty/metric states consistent across portal, admin, and marketing.

---

## 6A. Information Architecture, Navigation & Layouts

### 6A.1 Site map (page tree)
```
PUBLIC (marketing layout)
├─ Home  /
├─ About  /about
│   ├─ Our Story / Vision / Mission
│   ├─ Core Values
│   ├─ Leadership & Board  /about/team
│   └─ Legal status & governance
├─ What We Do  /what-we-do            (6 pillars, anchored sections)
├─ Membership  /membership            (3-tier compare + FAQ)
├─ Events  /events
│   ├─ Event detail  /events/[slug]
│   └─ Blockchain Summit  /summit     (flagship landing)
├─ News  /news  →  /news/[slug]
├─ Incubation Hub  /incubation  (+ apply)
├─ Partner With Us  /partners
├─ Contact  /contact
└─ Legal  /privacy · /terms · /cookies · /disclaimer

AUTH (auth layout — centered card)
└─ /login · /signup · /forgot-password · /reset-password · /verify

MEMBER PORTAL (dashboard layout — drawer + topbar, role≥member)
├─ Dashboard  /portal
├─ My Membership  /portal/membership   (status, renewal, invoices)
├─ Certificate & Badge  /portal/certificate
├─ Member Directory  /portal/directory
├─ Resources  /portal/resources        (tier-gated)
├─ Events (member view)  /portal/events
├─ Opportunities / Jobs  /portal/opportunities
└─ Profile & Settings  /portal/settings (avatar, data export, delete account)

ADMIN (dashboard layout, role=admin)
├─ Overview  /admin
├─ Members  /admin/members
├─ Payments  /admin/payments
├─ Content  /admin/content  (events · news · resources · pages)
├─ Media Library  /admin/media
├─ Leads  /admin/leads  (partner · contact · incubation)
└─ Settings  /admin/settings
```

### 6A.2 Global navigation
- **Primary header (marketing):** logo (links home) · Home · About ▾ (Story, Team, Values) · What We Do · Membership · Events ▾ (Upcoming, Summit) · News · Get Involved ▾ (Incubation, Partner, Contact) · **[Log in]** · **[Become a Member]** (primary pill CTA). Collapses to a daisyUI **drawer** on mobile.
- **Footer (global):** short about + logo · columns — *Organization* (About, Team, Values, Contact), *Get Involved* (Membership, Partner, Incubation, Events), *Resources* (News, Summit, FAQ), *Legal* (Privacy, Terms, Cookies, Disclaimer) · newsletter signup · socials · reg-number + copyright · "Educational only — not financial advice" line.
- **Portal nav (drawer):** Dashboard, My Membership, Certificate, Directory, Resources, Events, Opportunities, Settings, Log out; topbar shows avatar + tier badge.
- **Admin nav (drawer):** Overview, Members, Applications, Payments, Content, Media, Leads, Team, Settings.

### 6A.3 Layouts (3 + auth)
| Layout | Used by | Structure | Notes |
|---|---|---|---|
| **Marketing** | all public pages | Header + full-bleed sections + Footer | SSG/ISR; Guide §9.5 blueprint |
| **Auth** | login/signup/reset | Centered card, focused layout | rate-limited forms (Gap 8) |
| **Portal (dashboard)** | member area | daisyUI **drawer** + topbar + content | Guide §9.6 blueprint; role-gated |
| **Admin (dashboard)** | admin area | Drawer + topbar + data tables | Guide §9.12 internal-tools patterns |

### 6A.4 Component inventory (daisyUI → where used)
| Component | Where |
|---|---|
| navbar, drawer, dropdown, menu | global nav, portal/admin |
| hero, card, stat | home, dashboards, pillar/benefit cards |
| table, pagination, badge, tabs | admin lists, membership compare, directory |
| steps | signup → payment → confirmation flow |
| timeline / calendar list | events |
| modal, alert, toast | confirmations, errors, notifications |
| avatar + cropper, file-input | profile picture, media uploads (§10A) |
| form-control (input, select, checkbox, textarea) | all forms |
| collapse / accordion | FAQ, What-We-Do pillars |
| carousel | event galleries, partner logos |
| breadcrumbs, skeleton/loading | portal/admin, perceived perf |
| **pill buttons (default)** | all CTAs (Guide §9.3) |

### 6A.5 Key navigation flows (click-paths)
- **Join:** Home/Membership → Associate or Corporate application (`/apply`) → staff review → `/signup` payment after approval → `/portal`.
- **Member return:** `/login` → `/portal` → Certificate / Resource (gated) / Directory.
- **Partner:** `/partners` → inquiry form → thank-you → lead lands in `/admin/leads`.
- **Staff publish:** `/login` → `/admin/content` → new event/news (+ pick media from `/admin/media`) → live.

---

## 7. Features (detailed)

### 7.1 Marketing site
- **Home:** hero with value prop + primary CTAs (Become a Member / Partner With Us), What We Do pillars, membership teaser, upcoming events, partner logos, newsletter signup.
- **About:** mission, vision, core values, leadership/board, legal status, founding story. *(Needs client input — see Risks.)*
- **What We Do:** the 6 pillars, each with a dedicated section/anchor.
- **Membership:** Associate (Student N$150 / Individual N$300) and Corporate (Startup / Enterprise / Corporate Membership, N$1 000) apply paths, benefits, FAQ, apply CTAs. Fees are due only after approval.
- **Events:** upcoming/past list; each event has detail + register/RSVP; a dedicated **Blockchain Summit** landing page.
- **News/Blog:** article list + detail, categories, share.
- **Incubation Hub:** program overview + application form (info-stage; cohort management in a later phase).
- **Partner With Us:** partnership benefits/tiers + inquiry form.
- **Contact:** form + email/phone/location/socials + map.

### 7.2 Membership & payments
- **Apply → review → approve → pay → activate.** Corporate and Associate applications are captured on-site (not Jotform), stored in Neon, and reviewed in admin before any fee is due.
- Tier selection → account creation → payment → active membership remains available at `/signup` after approval.
- **Currency:** NAD (N$). Billing cadence configurable; recommend **annual billing** displayed alongside the monthly figure (e.g., "N$150/mo, billed N$1,800/yr") — confirm with client.
- Auto receipt/invoice (with VAT line if BAN is VAT-registered — confirm).
- Renewal reminders; grace period; lapsed → restricted portal access.
- Corporate tier: staff seat count captured; seats provisioned by admin.

### 7.3 Member portal
- Dashboard (status, renewal date, quick links), profile edit, **certificate download** (auto-generated, branded), **badge** asset, member-only **resources**, **events** with member pricing, opt-in **directory**, curated **job/opportunity board**.

### 7.4 Admin back office
- **Applications CRM:** inbox of Corporate/Associate applications; status path `submitted → under_review → more_info | approved | rejected`; approved applications can be converted to a pending membership (fee due); immutable status log; CRM notes; document review; PDF pack and print-out; CSV export.
- Members: search, filter by tier/status, view, edit, add manual/comp members, export CSV.
- Content: CRUD for events, news, resources, partner logos, select page copy.
- **Media Library:** browse/search/upload/replace/delete assets; attach to events/news/pages (§10A.5).
- Payments: list transactions/subscriptions, status, refunds handled in gateway (link out).
- Leads: partner + contact + incubation inquiries with status.

---

## 7A. Content & Copy Inventory (what we have vs. need)

Legend: ✅ have · 🟡 partial · ❌ needed. "Owner" = who must supply it.

### 7A.1 Page copy
| Surface | Copy status | Notes / gaps | Owner |
|---|---|---|---|
| About / Vision / Mission | ✅ | Client-supplied | BAN |
| What We Do (6 pillars) | ✅ | Supplied | BAN |
| Core Values | ✅ | Supplied | BAN |
| Membership tiers + benefits | ✅ | Have tiers/pricing; **need FAQ + billing-cadence + T&Cs copy** | BAN + us |
| Home (hero headline, subheads, section intros, CTAs) | 🟡 | Assemble from pillars; **hero headline/subhead + CTA copy needed** | us → BAN sign-off |
| Leadership & Board (names, roles, bios) | ❌ | Blocks credibility/regulator trust | BAN |
| Legal status / governance blurb + reg number | ❌ | | BAN |
| Events index + individual event copy | ❌ | Need at least Summit + 1–2 events to launch | BAN |
| Blockchain Summit landing | ❌ | Date, venue, agenda, speakers, ticket copy | BAN |
| News / blog (launch articles) | ❌ | 2–3 posts for a non-empty launch | BAN + us |
| Incubation Hub page + application questions | ❌ | Program overview, eligibility, form fields | BAN |
| Partner With Us (benefits, tiers, pitch) | ❌ | CTA exists in brochure; **content undefined** | BAN + us |
| Contact (address, email, phone, hours, socials, map) | ❌ | | BAN |
| Legal: Privacy, Terms, Cookies, VAA disclaimer | ❌ | Draft from templates → **legal review** (§9A) | us + lawyer |
| FAQ (membership, payments, general) | ❌ | | us → BAN |

### 7A.2 Microcopy & system text (all ❌ — to be written by us)
- Buttons/labels; form field labels + **inline validation errors**; empty states (no events yet, no resources); success/confirmation screens; 404/500 pages; cookie/consent banner; toast/notification strings; membership-status messages (active/lapsed/pending).

### 7A.3 Transactional email copy (all ❌)
- Welcome + certificate; payment receipt/invoice; renewal reminder + lapse notice; email verification; password reset; partner/contact inquiry acknowledgements.

### 7A.4 SEO/metadata (all ❌)
- Per-page `<title>` + meta description; OG title/description; structured data for events; sitemap entries.

### 7A.5 Image & visual asset plan (per surface)
Legend: ✅ have · ❌ needed. **We only have the 5 logo files (raster) today.**
| Asset | Status | Where used | Source |
|---|---|---|---|
| Logo variants (light/dark/icon) | 🟡 | global | Have raster; **need SVG** |
| Favicon set + OG/social images | ❌ | browser tab, shares | generate from logo |
| Home hero image/illustration | ❌ | `/` | shoot/stock/AI + art direction |
| Pillar icons/illustrations (×6) | ❌ | What We Do, Home | icon set/custom |
| Leadership/team headshots | ❌ | `/about/team` | BAN to supply |
| Event / Summit photography | ❌ | events, summit, home | BAN (past events) or stock |
| Speaker photos | ❌ | summit | BAN |
| Partner logos | ❌ | home, partners | partners to supply |
| News article images | ❌ | news | per article |
| Membership certificate template art | ❌ | portal cert PDF | design from brand |
| Section backgrounds / textures | ❌ | marketing | design |

> **Bottom line:** the platform *accommodates* images fully (§10A), but launch needs an asset-gathering pass (Phase 0/1) — most imagery and ~60% of copy is still outstanding, and much of it (team, legal status, contact, events) only BAN can provide.

---

## 8. Technology Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | **Next.js 15 (App Router), React 19, TypeScript** | SSG/ISR for marketing, RSC for portal/admin (house stack) |
| Styling/UI | **Tailwind CSS + daisyUI 5** | Mandated by Master System Design Guide §9; theme = brand tokens; iOS pill buttons default; light + dark themes |
| Database | **Neon (serverless Postgres)** | HTTP driver `@neondatabase/serverless`; branch-per-CI-job for tests |
| ORM / migrations | **Drizzle** | Typed schema + migrations as code in `db/` |
| Auth | **Neon Auth (Stack Auth)** — syncs users into Neon; **Auth.js v5** as alternative | Email/password + magic link; roles via `profiles.role`. Confirm in Phase 0 |
| Object storage | **Cloudflare R2** (S3-compatible) | Media/files; presigned uploads; no egress fees. AWS S3 acceptable alternative |
| Image processing | **sharp** | Re-encode (strips scripts/EXIF), resize, WebP/AVIF, thumbnails (Gap 7) |
| Payments | **BoN-licensed PSP** (e.g. DPO Pay / PayToday — verify BoN authorisation) + **manual EFT** fallback | See §9A.4. **NAD/fiat only.** Must use a licensed Payment Service Provider; Stripe not available in NA |
| Email | **Resend** (or Postmark) | Transactional: receipts, confirmations, resets |
| PDF/cert | `@react-pdf/renderer` or serverless HTML→PDF | Branded certificate generation |
| Hosting | **Vercel** | CI/CD from Git |
| Analytics | Plausible or GA4 | Privacy-friendly preferred |
| CMS | Custom admin over Neon; consider Sanity/Payload later | Avoids extra vendor cost |
| Testing | **Vitest + RTL**, **Playwright** (thin E2E on money paths), **k6** (load), **Testcontainers/Neon branch** (DB) | Per Guide Part 14 |

**Brand assets on hand:** full-color gradient lockup (light bg), electric-blue/charcoal lockup, **dark-mode lockup (white text on black)**, gradient icon, dark-mode icon — all raster (JPEG). Two naming forms seen: "Blockchain Association Namibia" and "Blockchain Association **of** Namibia" — **standardize one** in Phase 0.
**Assets still to produce:** vectorized **SVG** of each variant, favicon set, OG/social images, brand token sheet. Dark variants already exist, so the site should ship **light + dark themes**.

---

## 9. Security & Configuration

**Auth/authorization:** Auth provider (Neon Auth / Auth.js) issues the session. There is **no Supabase RLS** — authorization is **enforced in the application layer**: every Server Component, Route Handler, and Server Action verifies the session and `role` before reading/writing. All DB access is centralized so no query bypasses the check. Follows the Master System Design Guide Security Pack — Gap 4 (broken access control), Gap 1 (never trust client-side validation).

**Payments/PCI:** No card data touches BAN infrastructure — gateway-hosted checkout / tokenization only. Webhook signatures verified. Per Guide/PSD-12: **2FA on money-moving actions** where the gateway supports it.

**Security baseline (from the Guide's 14-gap pack — applied):** parameterized Neon SQL only (Gap 6); secrets server-side, never in repo (Gap 2); rate limiting on auth/signup/upload endpoints and generic auth errors (Gap 8); file-upload hardening (Gap 7 — see §10A); PII handling + delete/export (Gap 10 — see below); audit logging on admin actions and money paths (Gap 13); HTTPS/HSTS (Gap 9).

**Non-functional baseline (PSD-12 benchmark, Guide Part 13):** target **≥99.9%** availability for the payment/signup path, **RTO ≤2h / RPO ≤5min** via Neon PITR backups, preliminary incident notice discipline, and 2FA ahead of payment initiation. (Applied as engineering targets; BAN is not itself a licensed PSP.)

**Configuration (env vars):**
```
DATABASE_URL=                 # Neon pooled connection
AUTH_SECRET=                  # Auth.js / Neon Auth session secret
AUTH_* / STACK_*=             # auth provider keys
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET=                    # or separate buckets/prefixes per §10A
PSP_API_KEY=                  # BoN-licensed gateway creds (e.g. DPO/PayToday)
PAYMENT_WEBHOOK_SECRET=
RESEND_API_KEY=
NEXT_PUBLIC_SITE_URL=
```

**Compliance:**
- Privacy Policy, ToS, cookie consent published before launch.
- Data-minimization; explicit consent on signup; readiness for Namibia's Data Protection framework.
- **User data deletion + export** endpoints (Gap 10): account deletion cascades all tables **and removes files from R2**; export returns the member's own data only.
- "Not financial/investment advice" disclaimers on relevant pages.
- HTTPS everywhere; secrets in Vercel env, never in repo.
- **Regulatory positioning per the Virtual Assets Act, 2023 — see §9A. This is mandatory, not optional.**

---

## 9A. Regulatory & Compliance Framework (Namibia-specific)

Source documents reviewed: **Virtual Assets Act, 2023 (Act 10 of 2023)** and the Bank of Namibia National Payment System corpus (Payment System Management Act 14 of 2023; PSD-1 Licensing of Payment Service Providers 2026; PSD-3 e-money; PSD-4 cards; PSD-9 EFT; PSD-11/12/13; NamQR QR Code Standards; Namibia Open Banking Standards; Electronic Transactions Act 4 of 2019).

### 9A.1 Is BAN a Virtual Asset Service Provider (VASP)? — No (as designed)
- The Act (s2 + Schedule 2 Part 1) regulates persons who **by way of business provide virtual asset services**: initial token offerings, exchange (VA↔VA, VA↔fiat), transfer, operating a VA exchange, custody/safekeeping, administration, and financial services tied to a token issuer's offer.
- BAN is a **non-profit education/advocacy/policy body**. Its six pillars (education, skills, policy, incubation, events, international collaboration) are **not** virtual asset services. Schedule 2 **Part 2 (Excluded services)** further excludes "a person acting in a professional capacity on behalf of persons engaged in… the organisation, promotion, issuance, sale or trade of virtual assets," plus ancillary tech/education services.
- **Conclusion:** As scoped, BAN and this website do **not** require a VASP licence. The design must keep it that way — the site must never itself perform a regulated VA service.

### 9A.2 Hard "do NOT build" list (unlicensed-VASP triggers)
Operating any of these without a licence is an offence (fines up to **N$10,000,000** and/or up to **10 years** imprisonment, s7(2)):
- [x] **No token sale / ITO / fundraising token** by or through BAN.
- [x] **No exchange or swap** (crypto↔crypto or crypto↔NAD) on the site.
- [x] **No custodial wallet** or "hold funds on behalf of members."
- [x] **No accepting crypto/virtual assets as payment** for membership — fiat NAD only via Adumo. Receiving VA and converting to fiat risks classification as a Class "M" broker-dealer service; deferred and gated on legal advice.
- [x] **No advertising of any member/third-party ITO** — s28 restricts ITO advertising to licensed token issuers with a published prospectus; misleading statements are an offence (s50).

### 9A.3 Content & advertising rules that shape copy
- All content must be **accurate and not misleading** (s50 general offence). No "guaranteed returns," no investment solicitation.
- Any educational content about specific assets carries a persistent **"Educational only — not financial or investment advice"** disclaimer.
- If BAN publishes a **member/partner directory that includes VASPs**, cross-check them against the Regulatory Authority's **public register of licence holders** (the Authority must publish and keep this register public, s10). Show a "Licensed VASP (Reg. Authority register)" badge only when verified; otherwise no regulatory-status claim.
- Governance/legitimacy pages should correctly reference the Act, the designated **Regulatory Authority** (designated by the Minister of Finance, s5), and the **supervisory authority = Financial Intelligence Centre**, and Bank of Namibia's role. This raises credibility with regulators — a stated BAN goal.

### 9A.4 Payments must run through a licensed provider (Bank of Namibia NPS)
- Collecting recurring NAD membership fees means moving money in the **National Payment System**, governed by the **Payment System Management Act 14 of 2023** and BoN determinations. BAN must **not** operate a payment system itself — it must use a **licensed Payment Service Provider (PSP)** / authorised Payment System Operator (PSD-1 2026 licensing regime).
- **E-money / wallet float** is regulated (PSD-3) — do not hold member balances; charge per invoice/subscription only.
- **Card** and **EFT** conduct rules (PSD-4, PSD-9) are the PSP's responsibility; BAN stays PCI-out-of-scope via hosted checkout.
- **QR payments**: if offering a QR option, it must conform to **NamQR QR Code Standards**. Optional, future phase.
- **Implication for gateway choice:** select a provider already **licensed/authorised by BoN** for Namibia (confirm status during Phase 0). This is a gating item for launch.

### 9A.5 If BAN ever wants blockchain-native membership (future, gated)
- A **non-transferable, non-exchangeable "soulbound" membership badge/NFT** that cannot be sold on a secondary market likely falls under Schedule 2 Part 2(a) **excluded "closed-loop items"** — plausibly permissible. A **tradeable** membership NFT would **not** be excluded and is out of scope.
- Any such feature requires written legal sign-off before build.

**Out of scope (security):** formal pen-test, SOC2, on-chain custody, storing card data.

---

## 10. API / Data Model (indicative)

**Core tables:**
```
profiles      (id, full_name, email, role, tier, org_name, created_at)
memberships   (id, profile_id, tier, status, cadence, started_at, renews_at, gateway_sub_id)
payments      (id, membership_id, amount_nad, status, gateway_ref, paid_at)
events        (id, slug, title, body, cover_media_id, starts_at, venue, is_summit, published)
news          (id, slug, title, body, cover_media_id, author, published_at, published)
resources     (id, title, media_id, min_tier, published)
leads         (id, type[partner|contact|incubation], name, email, message, status, created_at)
type_definition (id, org_id, domain, code, label, sort_order, meta, deleted_at)
organization  (id = BAN_ORG_ID, org_id, legal_name, status_code, deleted_at)
party         (id, org_id, kind_code, status_code, display_name, email, phone, profile_id, deleted_at)
party_party   (from_party_id, to_party_id, rel_code e.g. signatory_of)
application   (id, org_id, reference, type_code, status_code, party_id, contact_*, legal_name, answers jsonb, proposed_amount numeric(15,2), currency_code, deleted_at)
application_status_log (immutable; from/to status, note, actor_id)
application_document (application_id, media_id, type_code)
generated_document (type_code application_pack|certificate|receipt, application_id, membership_id, party_id, media_id)
membership_status_log (immutable; membership_id, from/to status, note, actor_id)
crm_activity  (application_id, type_code, body, actor_id) — immutable notes
media         (id, bucket, object_key, kind, owner_id, uploaded_by, mime, size_bytes,
               width, height, alt_text, visibility[public|member|tier|owner|admin],
               min_tier, status[active|quarantined|deleted], created_at)
```

**Key endpoints:**
- `POST /api/checkout` → create subscription/checkout session, return redirect.
- `POST /api/webhooks/payment` → verify signature, upsert `payments`, update `memberships.status`.
- `GET  /api/certificate` → authed; generate branded PDF for current member.
- `POST /api/media/upload-url` → authed; validate declared type/size, return **presigned R2 PUT** + create pending `media` row.
- `POST /api/media/commit` → authed; server re-encodes via sharp, sets dimensions, marks `active`.
- `GET  /api/media/:id` → **gated proxy**: checks `visibility`/`min_tier`/ownership before streaming from R2 (sets `Content-Disposition` for downloads).

---

## 10A. Media & Asset Management

Media spans four access levels, so it cannot live in one public folder. Storage backend is **Cloudflare R2** (S3-compatible); every object is described by a `media` row in Neon (the DB is the source of truth for access, not the URL).

### 10A.1 Media types & access
| Kind | Uploaded by | Visibility | Bucket / prefix |
|---|---|---|---|
| Profile pictures / avatars | Member | public or member | `public/avatars` |
| Corporate & partner logos | Member/admin | public | `public/logos` |
| Event covers + galleries | Admin | public | `public/events` |
| News hero + inline images | Admin | public | `public/news` |
| Speaker photos (Summit) | Admin | public | `public/speakers` |
| Resources (PDFs, decks, guides) | Admin | **tier-gated** | `private/resources` |
| Membership certificates + badges | System | owner-only | `private/certificates` |
| **Incubation applications (pitch decks)** | Applicant | **admin-only, confidential** | `private/incubation` |
| Brand / OG / site assets | Admin | public | `public/brand` |

### 10A.2 Buckets & delivery
- **`public` bucket** — served via CDN with cache headers; used for marketing imagery. Safe to expose object URLs.
- **`private` bucket** — **no public URL**. Served only through `GET /api/media/:id`, which authorizes the request (owner / role / `min_tier`) then streams from R2. Certificates, resources, and incubation docs live here.

### 10A.3 Upload pipeline (every user upload)
1. Client requests `POST /api/media/upload-url` with declared mime + size.
2. Server validates against an **allow-list** and **size caps** (avatars 2MB, images 5MB, docs 25MB), then returns a short-lived **presigned PUT** and a pending `media` row.
3. Client uploads directly to R2 (keeps large files off the app server).
4. `POST /api/media/commit` → server **re-encodes with sharp** (strips scripts + EXIF/geolocation, verifies real content via magic bytes, rejects double extensions like `.php.jpg`), generates a **new random object key** (never the original filename), produces **WebP/AVIF thumbnails** (avatar 400 / card 800 / hero 1600), records `width/height` + `alt_text`, and marks the row `active`.
5. Delivery via **Next.js `<Image>`** for responsive/lazy loading (critical for low-bandwidth NA connections).

### 10A.4 Security (Master System Design Guide — Gap 7 & Gap 10)
- Validate **actual content type (magic bytes)**, not the extension; reject executables and double extensions.
- **Server-side** size limit (middleware, not just the browser); rate-limit uploads (5–10/min/user); async processing.
- **Re-encode all images** to strip embedded payloads and metadata; quarantine (`status=quarantined`) anything that fails validation and log attempts with user id + IP.
- Documents (`resources`, incubation decks): scan for macros/embedded scripts; always serve with `Content-Disposition: attachment`.
- **Never** put private media on a public URL; the incubation bucket is admin-only with access logged.

### 10A.5 UX & authoring
- **Avatar cropper** (square, zoom) before upload for a clean directory.
- **Alt-text required** at upload (WCAG 2.1 AA + SEO).
- **Admin media library**: browse, search, reuse (attach existing image to an event/news), replace, delete — so staff don't re-upload.
- **Moderation**: admin can flag/remove any user-generated image; optional pre-publish screening for directory avatars.

### 10A.6 Lifecycle & data protection
- **Orphan cleanup** job: delete R2 objects whose `media` row is gone (and vice versa).
- **Delete-on-account-closure**: account deletion removes the member's avatars, certificates, and uploads from R2 (ties to Gap 10 deletion endpoint).
- R2 included in backup policy; certificates regenerable from data.

### 10A.7 Out of scope (future phases)
- Video hosting / Summit recordings (defer to Mux/Cloudflare Stream when needed).
- AI content moderation; DRM; advanced DAM taxonomies.

---

## 11. Success Criteria

**The launch is successful when:**
- [ ] A visitor can go from Home → choose tier → pay in NAD → receive receipt + certificate, unassisted. (Works end-to-end in **test mode**; receipt email pending.)
- [x] BAN staff can publish an event and a news post with zero developer involvement.
- [x] Admin can view and export (CSV) the member list with tier + payment status.
- [ ] Partner and contact inquiries are stored and visible in admin (done); email notification pending.
- [ ] Site scores well on mobile Lighthouse (Perf/SEO/Best-Practices ≥ 90) and passes WCAG 2.1 AA basics. **Measured**: SEO 100 ✅, Best Practices 100 ✅, Accessibility 93 ✅ (axe-core: 0 critical violations on `/`, `/membership`, `/login`, `/contact`; one real WCAG AA contrast failure found and fixed), Performance **68** ❌ — LCP cut from 12.5s to ~5.6s by fixing the homepage hero's missing image-optimization params, but full ≥90 needs converting hero backgrounds to `next/image` site-wide (tracked as an open gap in §0).
- [x] Legal pages (Privacy, ToS, Cookies) are live and DB-editable.

**Quality indicators:** no card data stored by BAN; **server-side authorization tested (a member cannot reach another member's data or private media, an anon cannot reach gated files)** — verified via Playwright (`e2e/gating.spec.ts`); file uploads reject unsupported MIME/oversized files (magic-byte check in `lib/blob.ts`); all forms validated server-side (`lib/contentValidation.ts`, `lib/teamValidation.ts`, signup/leads); transactional emails not yet wired (open gap); brand consistent across light theme (light-only by design, no dark mode).

---

## 12. Implementation Phases

### Phase 0 — Discovery & Brand (0.5–1 wk)
- **Goal:** Close content/brand gaps; finalize decisions.
- **Deliverables:** [ ] **content & copy gathering per §7A** (team bios, contact, legal status, ≥1 event + Summit, partner content) · [ ] **image/asset gathering per §7A.5** (team photos, event imagery, partner logos) + SVG logo + favicon/OG generated · [ ] confirmed contact/leadership/legal content · [ ] billing cadence + VAT decision · [ ] **BoN-licensed PSP selected + merchant account started** · [ ] **legal review of positioning vs Virtual Assets Act + "do NOT build" list confirmed (§9A)** · [ ] brand token sheet (daisyUI theme) · [ ] name standardized (with/without "of") · [ ] IA/nav/sitemap sign-off (§6A).
- **Validation:** client sign-off on IA + brand + pricing; compliance sign-off on regulatory positioning.

### Phase 1 — Marketing Site (1.5–2 wks)
- **Goal:** Public site live.
- **Deliverables:** [ ] all marketing pages · [ ] responsive brand system · [ ] contact/partner forms → email + DB · [ ] SEO + analytics · [ ] legal pages.
- **Validation:** Lighthouse ≥ 90 mobile; forms deliver; stakeholder review.

### Phase 2 — Membership & Payments (2–3 wks)
- **Goal:** Paying members.
- **Deliverables:** [ ] auth · [ ] signup by tier · [ ] NAD payment + webhooks · [ ] receipts + confirmation email · [ ] certificate/badge generation.
- **Validation:** end-to-end paid signup in gateway sandbox → active membership + certificate.

### Phase 3 — Portal, CMS, Media & Admin (2–3 wks)
- **Goal:** Ongoing value + staff self-service.
- **Deliverables:** [ ] member portal (dashboard, directory, resources, job board) · [ ] **media pipeline (R2 upload → sharp re-encode → gated proxy) + avatar cropper + admin media library** · [ ] events/news CMS · [ ] admin members/payments/leads + CSV export.
- **Validation:** staff publishes content and manages a member unaided; **authorization + media-access audit passes** (private files unreachable without auth; upload validation blocks spoofed types).

*Indicative total: ~6–9 weeks depending on gateway onboarding and content readiness.*

---

## 13. Future Considerations
- **Regulator-facing features:** a public-facing lookup that verifies whether a listed member/partner is on the Regulatory Authority's licensed-VASP register (adds real trust value; see §9A.3).
- Crypto/stablecoin payments and **on-chain membership NFTs** — **regulatory-gated** (see §9A.2 and §9A.5). Fiat crypto acceptance is deferred pending legal advice; only a **non-transferable "soulbound"** membership badge is a candidate, and only with written legal sign-off.
- Online **AGM voting** / governance module (referenced in Individual tier benefits).
- Full **job board** with employer accounts + applications.
- **Incubation Hub** cohort/application management workflow.
- **LMS** for hosted courses; certificates on completion.
- Multi-language (Afrikaans, Oshiwambo, German).
- Corporate self-service **seat management** dashboard.
- Community features (forum/Discord integration), sponsor/partner directory.

---

## 14. Risks & Mitigations

| # | Risk | Mitigation |
|---|---|---|
| 1 | **Missing content** (contact, leadership, legal status, event dates) blocks launch | Phase 0 content checklist to client; ship with placeholders behind feature flags; launch marketing before content-complete portal |
| 2 | **Payment gateway onboarding** in Namibia is slow / needs a registered merchant account | Start gateway/merchant application in Phase 0; support manual EFT + admin activation as fallback so signups aren't blocked |
| 3 | **Recurring billing expectations** unclear (monthly vs annual, NAD subscription support varies by gateway) | Confirm cadence early; default to annual invoice if recurring NAD rails are limited; make cadence configurable |
| 4 | **Regulatory / financial-claims exposure** for a body engaging regulators | Legal review of copy; disclaimers; avoid investment/return language; publish governance + mandate |
| 5 | **Data protection / PII** for a national member registry | Server-enforced access control, data minimization, consent, privacy policy; restrict admin PII access; delete/export endpoints (Gap 10); EXIF-stripped media |
| 6 | **Staff can't maintain the site** post-launch | Prioritize CMS/admin usability; provide a short admin guide + training session |
| 7 | **Unlicensed-VASP exposure** — a well-meaning feature (crypto payments, token, exchange widget, ITO promo) crosses into a regulated VA service under the Virtual Assets Act (fines to N$10m / 10 yrs) | Enforce the §9A.2 "do NOT build" list; fiat-only platform; legal sign-off before any blockchain-native feature; correct disclaimers on all educational content |
| 8 | **Payments outside the licensed National Payment System** (BoN) | Use only a BoN-licensed PSP; never hold member float/e-money; confirm PSP authorisation in Phase 0 (§9A.4) |
| 9 | **Misleading-content offence** (s50) from marketing copy | Legal/compliance review of all asset-specific and "join/benefit" copy; "not financial advice" disclaimers; no return/investment language |

---

## 15. Appendix

**Open questions for client (Aminah / BAN):**
1. Legal registration type + number; registered address; official contact email/phone.
2. Leadership/board names, roles, photos, bios.
3. Billing: monthly or annual? VAT-registered? Preferred payment methods locally.
4. Blockchain Summit 2026: date, venue, ticketing model.
5. Do you have a bank merchant account, or should we onboard one with a **BoN-licensed PSP**?
6. Preferred admin/editor: the custom admin, or a hosted CMS (Sanity/Payload)?
7. Correct legal name: "Blockchain Association Namibia" or "Blockchain Association **of** Namibia"?
8. Has BAN taken (or does it want) legal advice on its positioning under the Virtual Assets Act? Any intent to ever offer blockchain-native features (token, NFT badge, crypto payments)?
9. **Content:** who writes the missing copy in §7A (Home hero, Partner, News, FAQ, Incubation, legal) — BAN, us, or split? Any existing brand/style guide or tone of voice?
10. **Imagery:** does BAN have photography (team, past events, Summit) and partner logos, or should we source stock / commission?

**House engineering standard (governs this build):** `MASTER SYSTEM DESIGN GUIDE.docx` — mandates Next.js App Router + **Neon** + **Drizzle** + **daisyUI** on Vercel; the 14-gap AI Security Prompt Pack (Gap 7 file uploads, Gap 10 PII applied in §10A/§9); Part 13 **PSD-12** NFR baseline; Part 14 testing pyramid (Vitest/RTL, Playwright, k6, Testcontainers/Neon branches).

**Regulatory source documents (reviewed):**
- Virtual Assets Act, 2023 (Act 10 of 2023) — VASP licensing, ITO rules, advertising, offences.
- Payment System Management Act, Act 14 of 2023; BoN determinations **PSD-1 (2026), PSD-3, PSD-4, PSD-9, PSD-11, PSD-12, PSD-13**; NamQR QR Code Standards; Namibia Open Banking Standards; Electronic Transactions Act 4 of 2019.
- Located in `~/Downloads/Regulation & Compliance Resources 2/`.

**Assets needed:** vector SVG of each logo variant, favicon set, OG images, brand token sheet, member benefit copy finalization, partnership tier definitions.

**Brand:** Logo variants supplied (light/gradient, dark-mode white-text, icon-only, dark icon). Palette: electric blue ~#1E1EF5, lavender inner faces ~#A9B4F5, charcoal ~#2B2B2B, white / near-black backgrounds. Ship **light + dark themes**.
