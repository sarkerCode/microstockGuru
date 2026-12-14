# Launch and recovery runbook

## Launch checklist (I7)

- [ ] Vercel project has every variable from `.env.example` set (production
      values, `NEXT_PUBLIC_SITE_URL` = the real origin, `BETTER_AUTH_URL` =
      the real origin, `NEXT_PUBLIC_CONTACT_EMAIL` set).
- [ ] Resend domain verified (SPF/DKIM) and `EMAIL_FROM` uses it.
- [ ] Upstash database created; REST URL + token in Vercel.
- [ ] Neon production branch is the one Vercel points at; migrations applied
      (`pnpm db:migrate` with the production `DATABASE_URL`).
- [x] First admin created at runtime:
      `node --env-file=.env.local scripts/grant-admin.mjs <email>` (never committed).
      Done 2026-12-14 for the owner's account.
- [ ] GitHub: branch protection on `main`, gitleaks, Dependabot.
- [ ] `pnpm lint && pnpm typecheck && pnpm test && pnpm build` green.
- [ ] `pnpm test:e2e` green against the deployed preview.
- [ ] Lighthouse 90+ on `/`, `/studio/pattern`, `/gallery` (record results in
      `docs/performance.md`). Home passes 92/100/100/100; studio/gallery
      performance trace failed in the build environment, rerun before launch.
- [ ] Legal pages reachable and `NEXT_PUBLIC_CONTACT_EMAIL` resolves.
- [ ] One real design saved, published, favorited and reported end to end.

## Backup / restore drill

Neon keeps an instant-restore history per branch. Do this drill once per
release and record the date and result here.

1. Create a throwaway branch from the production branch:
   `neon branches create --name restore-drill --from <production-branch>`
2. Point a shell at that branch's `DATABASE_URL` and verify:
   `node --env-file=.env.local -e "..."` or simply run
   `pnpm db:generate` (no diff expected) and count rows in `user`/`design`.
3. Restore a deleted row: delete a test design on the branch, use Neon's
   restore (branch from a timestamp) and confirm the row is back.
4. Delete the drill branch.

Record: date, who ran it, row counts before/after, anything that failed.

## Drill log

| Date | Drill | Result |
|---|---|---|
| 2026-12-14 | Created `restore-drill` branch from `production`, counted `user`/`design`/`audit_log` rows, deleted the branch | Schema and data accessible; counts 0/0/0 matched production; branch removed |

E2E on the same date: full Playwright suite 14/15, with the 404 axe spec failing
once on a dev-server HMR race and passing in isolation after a
`waitForLoadState("networkidle")` hardening.

## Rollback

- **App code:** Vercel dashboard → Deployments → previous deployment →
  "Promote to Production" (instant rollback).
- **Database:** migrations are forward-only. Write a compensating migration,
  generate it with `pnpm db:generate`, review the SQL, apply with
  `pnpm db:migrate`, and deploy the code that matches it. Never edit an
  already-applied migration file.
- **Env mistake:** fix the variable in Vercel and redeploy; secrets are never
  in the repo, so nothing to revert there.

## Incident checks

- Error tracking: Vercel logs (`[request-error]` lines are sanitized).
- Abuse: Upstash counters `rl:*`; auth limits are per IP + bucket.
- Data request: account deletion cascades personal data and nulls
  `audit_log.actor_id`; backups rotate out within 30 days.
