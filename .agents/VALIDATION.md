# Validation Gate Report — BAN Website & Membership Platform

**Run date:** 2026-07-07
**Target:** https://ban-gamma-black.vercel.app (production)
**Scope:** Full test-layer build + gate pass against the Master System Design Guide's Phase 0-5 validation gates, requested via "run all tests."
**Approach:** Every gate below was either (a) run and reported with real evidence, or (b) marked N/A with a stated reason. Nothing is claimed without a command and its output.

---

## 1. Code quality

| Gate | Result | Evidence |
|---|---|---|
| `npx tsc --noEmit` | ✅ PASS — 0 errors | exit code 0 |
| `next lint` (ESLint via `.eslintrc.json` + `next/core-web-vitals`, `next/typescript`) | ✅ PASS — 0 warnings/errors | `✔ No ESLint warnings or errors` (3 real unused-import/unused-var warnings found and fixed during this pass: `app/about/page.tsx`, `app/what-we-do/page.tsx`, `components/media/UploadModal.tsx`) |
| `npm run test:unit` (Vitest) | ✅ PASS — 35/35 | 6 test files: `rateLimit`, `sanitize`, `teamValidation`, `contentValidation`, `csv`, `tiers` |
| `npm audit --audit-level=high` | ✅ PASS — 0 high/critical | 6 **moderate** findings only: `esbuild` (via `@esbuild-kit`→`drizzle-kit`, dev-only) and `postcss` (via `next`'s bundled copy). No fix available without a breaking major-version bump (`drizzle-kit@0.18.1`, `next@9.x`). **Accepted risk** — both are build-time/dev-dependency paths, not runtime-exposed. |
| Secret scan (`git grep` for known test secret, `sk-`/`AKIA` patterns, private-key headers, inline password/secret literals) | ✅ PASS — clean | 0 matches in `app/ components/ lib/ db/` |
| `.env.e2e` gitignored | ✅ PASS | `git check-ignore -q .env.e2e` → yes (covered by `.env*` in `.gitignore`) |
| `.env.example` present | ✅ PASS | committed, no real values |

## 2. Security headers (production)

Confirmed live via `curl -sI https://ban-gamma-black.vercel.app/`:

```
strict-transport-security: max-age=31536000; includeSubDomains
x-content-type-options: nosniff
x-frame-options: DENY
referrer-policy: strict-origin-when-cross-origin
permissions-policy: geolocation=(), microphone=(), camera=()
```

All 5 headers set globally via `next.config.mjs` `headers()` (source `/(.*)`). **Not yet done:** full Content-Security-Policy (needs nonce plumbing for inline styles/scripts) — recorded as a gap, not silently skipped.

## 3. Playwright e2e (production, 50 tests)

```
50 passed (42.5s)
```

Breakdown:
- `public.spec.ts` — 18 public pages render (200 + h1 + footer chrome), homepage sections present, VAA disclaimer visible, **3 new 375px responsive checks** (no horizontal scroll on `/`, `/membership`, `/signup`)
- `journeys.spec.ts` — pricing→signup tier preselect, contact/newsletter validation, news→article click-through
- `gating.spec.ts` — 7 portal/admin routes redirect anonymous users; write APIs 401/403; signup payload validation (400s); duplicate-signup takeover blocked (409); lead-triage admin-only (403); gated media proxy safe
- `member.spec.ts` — full authenticated journey (login→dashboard, all 6 portal pages, settings, certificate PDF download, admin-denial)
- **`a11y.spec.ts` (new)** — axe-core scan on `/`, `/membership`, `/login`, `/contact`: 0 critical violations
- **`ratelimit.spec.ts` (new)** — rapid invalid signup POSTs actually triggered a live 429 (not just tolerated 400s)

## 4. Lighthouse (mobile, simulated throttling)

Three runs, tracking real fixes applied between each:

| Run | Performance | Accessibility | Best Practices | SEO | LCP |
|---|---|---|---|---|---|
| **1 (baseline)** | 73 | 90 | 96 | 100 | **12.5s** |
| **2 (after hero image fix + favicon)** | 70 | 90 | 100 | 100 | 5.8s |
| **3 (after contrast fix)** | 68 | **93** | 100 | 100 | 5.6s |

**Bugs found and fixed by this audit:**

1. **LCP root cause (critical):** `app/page.tsx`'s homepage hero was the *only* `PageHero`/`FeatureBand` background image missing the `?q=80&w=2000&auto=format&fit=crop` size/quality params — every other hero in the codebase (via `lib/heroImages.ts`'s `u()` helper, and `app/summit/page.tsx`) already used them. This one hotlinked the raw full-resolution Unsplash source, driving a 12.5s LCP. Fixed to match the existing pattern → LCP dropped to ~5.6-5.8s.
2. **Missing favicon:** no `app/icon.svg`/`favicon.ico` existed at all → 404 on every page load, flagged by Lighthouse's `errors-in-console` audit and part of the Best Practices deduction. Added `app/icon.svg` reusing the brand mark (Next.js App Router auto-serves it). Best Practices 96→100.
3. **WCAG AA contrast failure (real, not cosmetic):** `text-base-content/55` on small (12-14px) text renders at a 3.93:1 contrast ratio against the page background — below the 4.5:1 WCAG AA minimum for text under 18px/14px-bold. Found via axe-core on the homepage's membership disclaimer. Bumped `/55` → `/70` across all 9 occurrences (`app/page.tsx`, `app/portal/certificate/page.tsx`, `app/summit/page.tsx`, `app/membership/page.tsx`, `app/members/page.tsx`, `components/ResourceList.tsx`, `components/AccountForm.tsx`, `components/Footer.tsx`, `components/ContactForm.tsx`). Accessibility 90→93.
4. Added `preconnect` hint for `images.unsplash.com` in the root layout to shave DNS/TLS negotiation off every hero-image load.

**Honest gap — Performance still below 90 (68/90):** the LCP fix addressed the single worst offender, but the underlying architecture is the real issue: hero backgrounds across the site are hotlinked from Unsplash via inline CSS `background-image`, not `next/image`. This means no responsive `srcset` (mobile downloads the same 2000px-wide image as desktop), no `priority`/`fetchpriority` hint, and the browser pays external DNS+TLS+download on the critical rendering path for every hero. **This is a real architectural fix, not a quick patch** — it needs converting `PageHero`'s `backgroundImage` prop path to `next/image` (or self-hosting pre-compressed WebP versions of each hero image) with `priority` on above-the-fold heroes. Scoped out of this pass; recorded in PRD §0 open gaps as the concrete next step.

Accessibility (93), Best Practices (100), and SEO (100) all clear the ≥90 target. Performance does not — reported honestly, not rounded up.

## 5. Regulatory/compliance checklist (Master Guide Part 13 PSD-12 overlay)

Namibia's PSD-12 thresholds are cited by the guide as a *benchmark*, not a legal requirement for BAN (BAN is explicitly **not** a payment system participant, FMI, or PSP — it's a membership non-profit using a third-party licensed gateway). Applied as a sanity check, not a compliance claim:

| PSD-12 benchmark | BAN status |
|---|---|
| 2FA on every payment initiation | N/A — BAN doesn't operate the payment rail; Adumo (the licensed gateway) owns checkout-side authentication. Server-side, BAN never trusts client-supplied payment amounts (§0 v1.3 fix). |
| ≥99.9% uptime / RTO ≤2h / RPO ≤5min | N/A for a Vercel+Neon non-profit membership site at this scale — no SLA has been contracted, and none is owed under Namibian law for this entity type. Not fabricated. |
| Pentest ≤3yr cadence | Not yet scheduled — recorded as a gap for pre-launch, not fabricated as done. |
| Incident notification ≤24h/30d | No formal workflow pre-staged yet — gap. |

These are **not applicable obligations** for BAN's regulatory posture (confirmed in PRD §9A: BAN is not a VASP and not an NPS participant), listed here only because the guide's checklist explicitly asks for a pass/fail per line rather than silent omission.

## 6. What was explicitly NOT run (and why)

| Gate | Reason not run |
|---|---|
| OWASP ZAP / Burp DAST | Requires a staging environment + tooling license not available in this session; the equivalent static coverage (SAST-style manual + Master Prompt Pack audit) was already run in the prior "validation audit" pass (15/15 findings fixed). |
| k6 load testing | No performance SLO has been set by the client to test against; site traffic is pre-launch. |
| Penetration test | Requires a licensed third party; not automatable. |
| Sentry / UptimeRobot | Requires account provisioning decisions outside this session's scope (client to choose provider). |
| GitHub Dependabot | Requires repository settings access (this session works from a local clone; needs to be enabled in GitHub UI by the repo owner). |
| Full CSP header | Needs nonce plumbing across every inline script/style; deferred, tracked as a gap, not silently dropped from the header set. |
| DR/game-day drills, biannual tabletop exercises | Organizational process, not a code artifact — N/A until the client has an operations team. |

---

## Summary

**Green:** TypeScript, lint, unit tests, all 50 e2e tests, all 5 security headers, npm audit (no high/critical), secret scan, SEO/Best-Practices/Accessibility Lighthouse categories.

**Real bugs found and fixed during this pass:** 12.5s LCP (hotlinked unoptimized hero image), missing favicon, WCAG AA contrast failure on 9 files, 3 ESLint unused-import warnings.

**Honest open gap:** Lighthouse Performance at 68/90 — the single worst offender is fixed, but a full fix requires converting hero background images to `next/image` site-wide. Not claimed as done.
