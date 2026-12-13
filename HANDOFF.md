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

- **A, C, D, E, F: complete**
- **B: complete except B13** (worker fallback + 100 ms benchmark pending)
- **J: partial** - J1-J3, J5-J7 done; J4 (dHash) and J10 (embedding) in review; J8 (local file metadata) and J9 (BYOK AI) todo
- **G: not started** - G1 only has the Neon project linked; no Drizzle schema or auth yet
- **H, I, K, M: todo**; L and N are deferred future studios

Working pages: `/studio/pattern`, `/studio/png`, `/studio/jpg`, `/metadata`.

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

Start at **G0** in `PLAN.md`:

1. Install: `better-auth`, `drizzle-orm`, `drizzle-kit`, `@neondatabase/serverless`, `resend`
2. Optionally create a Neon dev branch: `neon checkout dev --create`
3. G0: email sender, shared rate-limit store (Upstash), no Turnstile for now
4. G1: Drizzle schema + committed migrations
5. G2-G3: Better Auth config and auth schema

## Known deviations

- Some steps were committed together (B6/B7, B9/B10) when they shared a module.
- Phase gates were waived by the owner with "continue"; no independent review yet.
- `Random N` (D19) was implemented as a random-variant button after owner clarification.
- shadcn now uses Base UI instead of Radix.

## Opening message for the new session

> Read HANDOFF.md, PLAN.md, project_status.md and AGENTS.md first. Continue at G0. One step per commit, update project_status.md, and ask before any new dependency.
