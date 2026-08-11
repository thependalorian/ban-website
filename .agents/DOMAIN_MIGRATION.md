# Domain & Social Update — banamibia.org

Status as of 2026-07-13: **site is live on Vercel, custom domain is blocked on a Sitesox platform bug.**

## What was requested

Update the site's contact email, add an Instagram link, and move the canonical domain from
`blockchainnamibia.org` to the org's actual registered domain, then connect that domain in Vercel.

## Code & data changes (done, deployed)

- `lib/site.ts` — canonical `url`, `email`, and `socials.instagram` updated.
- `lib/siteSettings.ts` — added `instagram` to the `SiteSettings` type/defaults (DB-backed, overrides
  the file defaults).
- `components/Icon.tsx` — added `InstagramLogo` (Phosphor icons).
- `components/Footer.tsx` — renders the Instagram icon/link alongside LinkedIn and Facebook.
- `components/OrgSettingsForm.tsx` + `app/api/admin/settings/route.ts` — admin can edit the
  Instagram URL from `/admin/settings`, with the same `https?://` validation as LinkedIn/Facebook.
- `app/opengraph-image.tsx`, `app/payment/success/page.tsx`, `.env.e2e` — remaining hardcoded
  domain/email strings updated to match.
- Production Neon DB (`ban-website` project, `site_settings` table, row `id=1`) — updated directly
  via SQL since this row overrides the `lib/site.ts` defaults at runtime. Without this, the live
  site would keep showing the old email even after a redeploy.

### A spelling correction mid-flight

The domain was first entered as `bannamibia.org` (double "n"). WHOIS against the authoritative
`.org` registry (Public Interest Registry) showed that spelling was unregistered. The real,
Namecheap-registered domain is **`banamibia.org`** (single "n"). All of the above was corrected to
the right spelling before deploying. Lesson: always verify a domain via WHOIS before wiring it into
code/env, typos are cheap to make and expensive to unwind once DNS and payment redirect URLs depend
on them.

## Current deployment

- Live, working URL: **`https://ban-gamma-black.vercel.app`** (Vercel project `ban`, team `buffr`).
  Vercel reports this as "Valid Configuration."
- `NEXT_PUBLIC_SITE_URL` (production env var) is still `https://ban-gamma-black.vercel.app`. This
  drives the real Adumo payment redirect/webhook URLs (`app/api/signup/route.ts`). **Do not** point
  this at `banamibia.org` until the custom domain actually verifies in Vercel — doing so earlier
  would send real payment redirects to a domain that isn't resolving yet.
- `lib/site.ts`'s `url: "https://banamibia.org"` only feeds metadata/Open Graph tags. It's safe to
  leave pointed at the target domain even before that domain goes live; it's cosmetic, not runtime.

## Custom domain: banamibia.org — blocked, not a config error

The domain is registered on Namecheap, DNS is hosted at **Sitesox** (nameservers
`ns1.linusite.com` / `ns2.linusite.com`, IP `152.53.231.178`), with a working mail setup (MX, SPF,
DKIM, DMARC, MTA-STS, autoconfig/autodiscover) that must be preserved.

Vercel was added as a project domain (`banamibia.org` and `www.banamibia.org`) and asked for:

| Type  | Name  | Value |
|-------|-------|-------|
| A     | `@`   | `216.198.79.1` |
| CNAME | `www` | `d27aafba575d964b.vercel-dns-017.com.` |

This is the correct approach (**keep Sitesox's nameservers, just change these two records** —
switching nameservers to Vercel's would take the mail server offline).

### What went wrong

Across multiple rounds (2026-07-08 through 2026-07-13), the Sitesox DNS panel repeatedly showed the
correct records as "saved," but querying the authoritative nameservers directly
(`dig A banamibia.org @ns1.linusite.com`) kept returning the **old** values
(`152.53.231.178`, old `www` CNAME). Confirmed independently on both `ns1` and `ns2.linusite.com`,
and via public resolvers (1.1.1.1, 8.8.8.8) — ruling out client-side caching.

The clearest evidence this is a Sitesox platform bug, not a records mistake: the zone's **SOA
serial number never incremented** — it stayed at `2026050499` across every check over 4+ days,
including after the panel showed edits and deletes as saved. A zone that's actually being
republished always bumps its serial. Additionally, the panel's displayed MX record
(`10 mail.banamibia.org`) never matched what the live server actually served
(`0 banamibia.org.`), even before any of these edits — meaning the panel and the authoritative
servers were out of sync from the start, for records nobody touched.

One real fix did land along the way: an invalid `CNAME www` + `AAAA www` coexistence (DNS forbids a
name having a CNAME alongside any other record type) was cleaned up. That's necessary but wasn't
sufficient — the A/CNAME changes for `@`/`www` still never reached the live zone.

A Sitesox support ticket was filed citing the frozen SOA serial and the MX mismatch as concrete,
checkable evidence for their team.

### Decision (2026-07-13)

Given 4+ days with zero movement on Sitesox's end, the decision was made to **stop blocking on the
custom domain** and keep running on `ban-gamma-black.vercel.app` until Sitesox resolves it (or the
domain is moved to a different DNS host).

## Resuming this later

When `banamibia.org` is ready (Sitesox fixes it, or DNS moves elsewhere):

1. Verify: `dig +short A banamibia.org @ns1.linusite.com` returns `216.198.79.1`, and
   `vercel domains inspect banamibia.org` shows a valid configuration.
2. Update the production env var `NEXT_PUBLIC_SITE_URL` to `https://banamibia.org`.
3. Redeploy so the Adumo payment redirect/webhook URLs (`app/api/signup/route.ts`) pick up the new
   domain.
4. Confirm SSL issues cleanly — the existing CAA records already allow `letsencrypt.org`, which is
   what Vercel uses, so no CAA change should be needed.

## Open question, resolved

Whether member/admin areas need their own subdomains (`members.banamibia.org`,
`admin.banamibia.org`): **no.** `middleware.ts` already gates `/admin/*` and `/portal/*` by
NextAuth session/role on a single domain. Subdomains would add per-domain TLS certs and require
scoping the auth cookie to `.banamibia.org` to share sessions — real cost, no benefit here. Revisit
only if there's a future need for independent scaling/deployment of the portal, or a branding
reason to show a distinct subdomain in the URL bar.
