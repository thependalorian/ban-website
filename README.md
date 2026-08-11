# Blockchain Association of Namibia (BAN)

Public website and membership platform for the Blockchain Association of Namibia.

Live: [ban-gamma-black.vercel.app](https://ban-gamma-black.vercel.app)

Marketing site, membership applications (Corporate / Associate), signup after approval (NAD, Adumo), member portal, and staff CMS/admin. Fiat-only. Virtual Assets Act compliance posture is documented in the product PRD, not implemented as a crypto product.

## Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS 4 + daisyUI 5 (light theme only, `data-theme="ban"`)
- Neon Postgres + Drizzle ORM
- Auth.js v5 (credentials; roles `member` / `admin`)
- Vercel Blob + sharp for media
- Adumo Online Virtual for membership payments (test mode until go-live)

Brand rules live in `BRAND.md`. Tokens live in `lib/brand.ts`. Product spec lives in `.agents/PRDs/PRD.md`.

## Local setup

```bash
npm install
cp .env.example .env.local
```

Fill `DATABASE_URL` (Neon pooled connection string) and `AUTH_SECRET` in `.env.local`. Never commit that file.

```bash
npm run db:migrate
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Next.js dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint (`next/core-web-vitals`) |
| `npm run db:generate` | Drizzle kit generate |
| `npm run db:migrate` | Apply migrations |
| `npm run test:unit` | Vitest |
| `npm run test:e2e` | Playwright |

## Layout

```
app/            routes (marketing, portal, admin, API)
components/     UI, blocks, brand primitives
db/             Drizzle schema
lib/            authz, CMS, payments, validation, copy
e2e/            Playwright
tests/          Vitest
```

## Security

Do not commit `.env*`, `.vercel`, or payment credentials. Adumo secrets are required at runtime and fail closed when missing. This GitHub repository is public: treat every commit as world-readable.
