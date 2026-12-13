# Agent rules

1. Read `PLAN.md` and `project_status.md` before touching code.
2. One step ID per branch and PR.
3. Update `project_status.md` in the same PR (record the base hash), then backfill the merge SHA and PR number in a follow-up `docs(status)` commit.
4. Update this file when a new rule, command or convention appears.
5. Engine purity: no `Math.random`, `Date` or DOM access in `engine/`.
6. No `any` in `engine/`, `renderers/`, `recipe/` or `lib/`.
7. Every step adds tests for its "Done when" column.
8. Run: `pnpm lint && pnpm typecheck && pnpm test && pnpm build`
9. Commit format: `<type>(<scope>): <imperative summary>`
10. Never commit secrets. Never accept `role` or `userId` from client input.
11. BYOK keys are session-only; never `localStorage`, DB or logs.
12. SVG export includes vector-safe layers only; warn on raster-only FX.
13. One step per session/PR. Stop after the step is reported; do not start the next one.
