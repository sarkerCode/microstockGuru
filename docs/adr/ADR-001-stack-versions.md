# ADR-001: Stack and version pins

- **Status:** accepted
- **Date:** 2026-12-13
- **Owner:** MD Rukunujjaman Sarker

## Context

The A1 spike must prove that the chosen stack works before the build depends on it. Agents trained on older Next.js versions may assume `middleware.ts`, the Pages Router, or old caching APIs, so the exact versions are pinned here.

## Decision

| Package | Version |
|---|---|
| Next.js | 16.5.1 |
| React / React DOM | 19.3.1 |
| Tailwind CSS | 4.3.3 (Turbopack plugin) |
| TypeScript | 5.x |
| Node.js | 24 LTS |
| pnpm | 12.29.0 |
| Hosting | Vercel Hobby (personal, non-commercial) |

- App Router only; `proxy.ts` replaces `middleware.ts`.
- Pin exact Next.js patch versions; upgrade only through a reviewed PR.
- Tailwind v4 uses `@tailwindcss/turbopack`; there is no `tailwind.config.js` by default.

## Spike checklist

- [x] `pnpm build` succeeds on Next 16.5.1 (Turbopack).
- [x] Vercel preview deployed: https://microstock-guru.vercel.app/
- [ ] `proxy.ts` behaves as the optimistic redirect layer (verify with the first protected route).
- [ ] OffscreenCanvas in Safari (manual device test; not available in this environment).
- [ ] Better Auth compatibility (verify at G2).

## Consequences

- Agents must read `node_modules/next/dist/docs/` for Next 16 specifics instead of relying on training data.
- If the spike fails, falling back to Next 15 requires the owner's approval and a new ADR.
- Vercel Hobby is personal-use only; commercial deployment requires a paid plan or another host.
