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
- Stack: Next.js 16.5.1, React 19.3.1, Tailwind 4.3.3, shadcn/ui (Base UI), Zustand + zundo, Zod, Drizzle (pending), Neon, Better Auth (pending), Resend, Upstash.
- Node 24, pnpm 12.29.0. Playwright uses the system Chrome locally because `cdn.playwright.dev` is blocked; CI installs Chromium.

## Current progress

- **A, B, C, D, E, F: complete** (B13 still `review`: worker fallback + 100 ms benchmark pending)
- **J: complete** - J1-J10 done; J9 (BYOK AI) passed an independent review gate (APPROVE)
- **G: partial** - G0 (email sender + shared Upstash rate limit, no new deps) and G12 (legal docs) done; G1 in progress (Neon linked, Drizzle migrations pending); G2-G11 need `drizzle-orm`, `drizzle-kit`, `@neondatabase/serverless` and `better-auth`, which could not be installed in the last session (npm registry unreachable)
- **M: in progress** - M1 (sourced event dataset), M2 (date engine), M3 (calendar UI) done; M4-M11 todo
- **K: not started**; **H, I: todo** (blocked by auth + database); L and N are deferred future studios

Working pages: `/studio/pattern`, `/studio/png`, `/studio/jpg`, `/metadata`, `/calendar`.

## Environment

`.env.local` is gitignored and already contains (names only):

```
DATABASE_URL, DATABASE_URL_UNPOOLED
BETTER_AUTH_SECRET, BETTER_AUTH_URL
RESEND_API_KEY, EMAIL_FROM
NEXT_PUBLIC_SITE_URL
UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN
NEON_* (from neon init)
```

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

Dependency-blocked (needs network to install packages):

1. G1: `pnpm add drizzle-orm drizzle-kit @neondatabase/serverless` (ask the owner first), then Drizzle schema + committed migrations
2. G2-G3: Better Auth config, route handler, auth schema + audit log

Offline-capable next steps (no new dependencies):

1. M4: event cards with countdown, badges, score and shoot/upload windows
2. M5-M11: favorites, detail modal, keyword/title/prompt generators, CSV/DOC/ICS export, admin editor
3. K1+: Poster Studio (K3b text outlining needs a font-parsing package - ask the owner)

## Known deviations

- Some steps were committed together (B6/B7, B9/B10) when they shared a module.
- Phase gates were waived by the owner with "continue"; the J9 gate was run with an independent subagent review (APPROVE).
- `Random N` (D19) was implemented as a random-variant button after owner clarification.
- shadcn now uses Base UI instead of Radix.
- G0 uses `fetch` clients for Resend and Upstash REST because the npm registry was unreachable; Turnstile is deferred (no keys configured).
- Calendar source URLs (Wikipedia/official pages) were added offline and are marked `lastVerified`; recheck them when online.
- M2 moon-based and Islamic dates are arithmetic approximations (documented ±2 days), matching the plan's tolerance.

## Opening message for the new session

> Read HANDOFF.md, PLAN.md, project_status.md and AGENTS.md first. Continue at the next step listed in HANDOFF.md. One step per commit, update project_status.md, and ask before any new dependency.
