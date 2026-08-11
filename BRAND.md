# BAN Web Standards

The single written standard for the Blockchain Association of Namibia website. Every page must follow it. Two companions:

- **`lib/brand.ts`** — machine-readable tokens (colours, fonts, layout rhythm). Import these, do not hardcode.
- **`/brand`** — the living style guide (rendered), showing logos, palette, type, and layout in the real theme.

If this document and the code ever disagree, fix the code to match this document.

---

## 1. Brand foundations

**Name:** Blockchain Association of Namibia (BAN). Always "of". Short form: BAN.

**Accent — BAN Blue, locked.** One accent colour across the whole site: `#1E1EF5` (`--color-primary`). No second accent, no purple glows, no gradients-as-decoration. Neutrals are the cool `base-*` scale.

| Token | Hex | Use |
| :-- | :-- | :-- |
| Blue | `#1E1EF5` | primary actions, links, active nav |
| Lavender | `#A9B4F5` | secondary, subtle fills |
| Charcoal | `#2B2B2B` | wordmark line 1 |
| Ink | `#16162A` | body text (`base-content`) |
| Surface | `#F4F5FB` | tinted sections (`base-200`) |

**Typography.** Display + body = **Montserrat** (`--font-ban-display`), the closest match to the logo lockup until the official face is supplied. Mono = **IBM Plex Mono** (`--font-ban-mono`), used only for eyebrows/labels. Swap the display font in `app/layout.tsx` if the licensed logo font arrives.

**Theme.** **Light mode only** — a single `ban` theme (`data-theme="ban"`); the Tailwind `dark:` variant is neutralised so it never applies. No dark theme, no theme toggle.

---

## 2. The page blueprint (mandatory)

Every marketing page is built from the primitives in `components/blocks.tsx` — never raw `<section>` + `Container`.

```
PageHero(title, lead?, cta?)          // one per page, top
  Section / Section tint                // repeat; each wraps a Container
    SectionHeading(title, lead?)        // vertical stack, never split-header
    …content (card grid, RenderedHtml, ArticleList, table)…
  FeatureBand(title, lead) { cta }      // optional: one flagship story (e.g. Summit)
ClosingCTA(title, lead?) { cta }        // one per page, before the footer
```

Legal/long-form pages use `PageHero` → `Section` → `RenderedHtml`.

**Primitives:** `Container`, `Section` (`tint`, `size="sm"`), `SectionHeading`, `PageHero`, `FeatureBand`, `ClosingCTA`, `RenderedHtml`, `Eyebrow`. Cards are currently hand-rolled per page (`rounded-box border border-base-300 bg-base-100 p-6/7` + icon tile + heading + body) — consolidating that repeated markup into a shared card primitive is a known follow-up, not yet done.

---

## 3. Rules that keep it consistent (and un-templated)

- **Buttons:** daisyUI `.btn`, pill by default. Primary = `btn-primary`; secondary = `btn-ghost`/`btn-outline`. Labels ≤ 3 words, one line, never two CTAs of the same intent on a page.
- **Icons:** Phosphor only (`components/Icon.tsx`), one weight family (`duotone` for feature icons, `bold` for inline). Never hand-roll SVG icons.
- **Eyebrows:** at most **one per three sections** (hero counts as one). Prefer no eyebrow — the headline is enough. Use `Eyebrow`, never a section-number label (`01 / Capabilities`).
- **Motion:** scroll-reveal via `components/Reveal.tsx` only; honours reduced motion. No parallax, no marquees beyond one per page, no scroll-hijack.
- **Corners:** `rounded-box` for cards/panels, pill for buttons. One radius system, no mixing.
- **Copy:** plain, credible, national-institution register. **No em-dashes** (`—`) anywhere — use a comma, period, or parentheses. No emojis. No investment/returns language (see §4).
- **Images:** logo lives on a white tile/panel so it reads in both themes (raster placeholders until SVGs). Every image needs alt text.
- **Spacing:** section rhythm via `ban-section` / `ban-section-sm`; page width `max-w-7xl`; text measure ≤ `65ch`.

---

## 4. Compliance guardrails (non-negotiable)

BAN is a non-profit membership body, **not** a licensed virtual asset service provider (Virtual Assets Act, 2023). Therefore, across all copy and features:

- No token sale, exchange, swap, custody, wallet, or crypto payments. Membership is fiat (NAD) only and is not an investment product.
- No "returns", "invest", "guaranteed", or price-promotion language.
- Educational content about specific assets carries the standard "not financial advice" line.
- The global footer disclaimer and `/disclaimer` must remain live. See PRD `.agents/PRDs/PRD.md` §9A.

---

## 5. Information architecture

Top-level nav (grouped, one line at desktop; accordion on mobile):

- **About**
- **What We Do** — overview + a page per pillar (`/what-we-do/[slug]`)
- **Membership**
- **Resources** — News, Press Releases, Publications, Webinars
- **Events** — Upcoming, Blockchain Summit
- **Community** — Partners, Members, Scholarship
- **Regulation** — plain-language Virtual Assets Act explainer + adoption tracker

Structure is modelled on ACT (joinact.org), rendered in BAN Blue with BAN's compliance guardrails. Nav + footer + `app/sitemap.ts` must always stay in sync (`lib/site.ts` is the source).
