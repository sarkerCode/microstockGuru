# Agent rules

1. Read `PLAN.md` and `project_status.md` before touching code.
2. One step ID per branch and PR.
3. Update `project_status.md` in the same PR (record the base hash), then backfill the merge SHA and PR number in a follow-up `docs(status)` commit.
4. Update this file when a new rule, command or convention appears.
5. Engine purity: no `Math.random`, `Date` or DOM access in `engine/`.
6. No `any` in `engine/`, `renderers/`, `recipe/` or `lib/`.
7. Every step adds tests for its "Done when" column.
8. Run: `pnpm lint && pnpm typecheck && pnpm test && pnpm build`; E2E: `pnpm test:e2e`
9. Commit format: `<type>(<scope>): <imperative summary>`
10. Never commit secrets. Never accept `role` or `userId` from client input. First admin: `node --env-file=.env.local scripts/grant-admin.mjs <email>` (email at runtime only).
11. BYOK keys are session-only; never `localStorage`, DB or logs.
12. SVG export includes vector-safe layers only; warn on raster-only FX.
13. Default to one step per commit/PR. Continue to the next step only when the owner explicitly asks for continuous building.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
