# Handoff

Use this file to continue the build in a fresh session.

## Read first

1. `PLAN.md` - the full development plan
2. `project_status.md` - exact step status (source of truth)
3. `AGENTS.md` - rules for agents
4. This file - current state and next step

## Repo

- GitHub: https://github.com/sarkerCode/microstockGuru
- Vercel preview: https://microstock-guru.vercel.app/ (redeploy from the dashboard if stale)
- Stack: Next.js 16.5.1, React 19.3.1, Tailwind 4.3.3, shadcn/ui (Base UI), Zustand + zundo, Zod, Drizzle ORM + drizzle-kit, Neon Postgres, Better Auth, Resend, Upstash.
- Node 24, pnpm 12.29.0. Playwright uses the system Chrome locally because `cdn.playwright.dev` is blocked; CI installs Chromium.

## Current progress

- **A, B, C, D, E, F: complete** (B13 still `review`: worker fallback + 100 ms benchmark pending)
- **G: complete** - G0-G12 done. Neon + Drizzle migrations 0000-0003 applied to the database, Better Auth wired (email/password, verification/reset emails, admin plugin), shared Upstash rate limits, session guards + `src/proxy.ts`, account deletion with audit anonymization, admin users/moderation/presets, legal docs.
- **H: complete** - design CRUD, My Designs + draft import, recipe-only thumbnails, favorites, public gallery with cursor pagination, share page `/d/[id]`, remix, collections, reports.
- **I: I1-I6 done; I7 in review** - only owner-run launch items remain (Vercel env, Resend domain, first admin, Lighthouse); see `docs/runbook.md`.
- **J: complete** - J1-J10 done; J9 (BYOK AI) passed an independent review gate.
- **M: complete** - M1-M11 done: sourced dataset, pure date engine, calendar UI with filters, event cards, favorites, modal, keyword/title/prompt generators, CSV/Word/ICS export, admin event editor.
- **K: complete** - K1-K10 done (poster presets/formats, coordinated + random sets, text layers with outlining, colors/layout/banner, year templates, whole-set SVG/JPG exports with manifests, save to gallery)
- L and N are deferred future studios.

Working pages: `/studio/pattern`, `/studio/png`, `/studio/jpg`, `/studio/poster`, `/metadata`, `/calendar`, `/gallery`, `/d/[id]`, `/sign-in`, `/sign-up`, `/account`, `/account/designs`, `/account/collections`, `/admin`, `/admin/moderation`, `/admin/presets`, `/admin/users/[id]`, `/admin/audit`, `/admin/calendar`, `/legal/[slug]`.

## Environment

`.env.local` is gitignored and already contains (names only):

```
DATABASE_URL, DATABASE_URL_UNPOOLED
BETTER_AUTH_SECRET, BETTER_AUTH_URL
RESEND_API_KEY, EMAIL_FROM
GMAIL_USER, GMAIL_APP_PASSWORD, EMAIL_FROM_NODEMAILER
NEXT_PUBLIC_SITE_URL
UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN
TURNSTILE_SECRET_KEY, NEXT_PUBLIC_TURNSTILE_SITE_KEY
NEON_* (from neon init)
```

Email uses Gmail SMTP when `GMAIL_USER` + `GMAIL_APP_PASSWORD` are set, otherwise Resend.

For local development set `BETTER_AUTH_URL` and `NEXT_PUBLIC_SITE_URL` to `http://localhost:3000`. Keep the production values in Vercel.

Add the same variables to the Vercel project. Never commit `.env.local`.

## Commands

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e --workers=1
```

All five must pass before a step is considered done.

## Next step

The planned build is complete (L and N are deferred future studios). What is left:

1. Owner launch items in `docs/runbook.md`: contact email, Lighthouse rerun for the studio/gallery performance trace, GitHub branch protection/gitleaks/Dependabot confirmation.
2. B13 review: worker OffscreenCanvas fallback and the 100 ms benchmark.
3. Optional: recheck calendar source URLs and marketplace limits when online.

## Known deviations

- Some steps were committed together when they shared a file (B6/B7, B9/B10, H2/H3, H6/H7, H4/H8/H9).
- The J9 gate was run with an independent subagent review (APPROVE after two blocking fixes). Phase gates A/C/B/D/G and before I7 have no independent reviewer yet.
- `Random N` (D19) was implemented as a random-variant button after owner clarification.
- shadcn now uses Base UI instead of Radix.
- G0 uses `fetch` clients for Resend and Upstash REST (no extra SDK); Turnstile is deferred (no keys configured).
- Calendar source URLs (Wikipedia/official pages) are marked `lastVerified`; recheck them when online.
- M2 moon-based and Islamic dates are arithmetic approximations (documented ±2 days), matching the plan's tolerance.
- DB integration tests (`*.integration.test.ts`) run locally when `.env.local` provides DATABASE_URL and skip in CI.
- K1-K10 are not built yet.

## Opening message for the new session

> Read HANDOFF.md, PLAN.md, project_status.md and AGENTS.md first. Continue at the next step listed in HANDOFF.md. One step per commit, update project_status.md, and ask before any new dependency.
