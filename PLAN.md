# microstockGuru — Final Development Plan v3.1 (decisions locked)

- **Date:** 13 Dec 2026
- **Owner:** MD Rukunujjaman Sarker
- **Repo:** https://github.com/sarkerCode/microstockGuru
- **Status:** v2.4 agent-executability review applied; ready for a new build session at A0
- **First admin:** rukunujjamans@gmail.com (runtime only, never committed)
- **Hosting:** Vercel Hobby (personal, non-commercial) + Neon Free + Resend Free
- **Fallback host:** Netlify Free (OpenNext adapter) only if Vercel is unavailable
- **License:** MIT
- **Preview:** https://microstock-guru.vercel.app/

---

## 0. v3.0 review changes (what this version fixes)

1. Merge strategy fixed: **rebase-merge, one commit per step**. The status file records the **base** hash in the PR; the merge SHA and PR number are backfilled in a follow-up `docs(status)` commit.
2. `typecheck` script added. CI command is `pnpm lint && pnpm typecheck && pnpm test && pnpm build`.
3. Metadata/batch moves to **guest-first release 0.3**, before accounts.
4. **B0 capability matrix**: vector-safe primitives vs raster-only FX. SVG parity is claimed only for vector-safe output.
5. **G0**: email provider + domain authentication and an explicit shared rate-limit store.
6. Review gates after **A, C, B, D, G**, before **I7**, and before **J9**.
7. Minimal legal, retention and erasure policy ships **before the public gallery**; the audit log is anonymized on account deletion.
8. Seed expansion is FNV-1a → splitmix/xmur3 → xoshiro128**, with zero-state rejection.
9. **300 DPI is written at byte level** (PNG pHYs, JPEG JFIF density), not assumed from canvas.
10. **0.1a vertical slice** ships before the full 0.1 editor.
11. Oversized steps split (D20, E9, K3, G4); T-shirt sizes added.
12. One export specification shared by all studios.
13. Glossary added so agents do not guess terms.
14. Old workspace `PLAN.md` is removed at A0 because it contradicts this plan (Next 15, no backend, old brand).

---

## 1. Product contract

**One engine, three export profiles, a full editor, marketplace-ready output.**

```
Recipe (JSON) ──► Scene builder ──► Scene graph ──┬──► Canvas renderer ──► PNG / JPEG
     ▲                                           └──► SVG renderer    ──► SVG / thumbnails
     └── URL (#), IndexedDB drafts, Postgres
```

- A design = `seed + layers + palette + params + recipeVersion + engineVersion`.
- **The editor is the product; generation is only the starting point.**
- Studios reuse the engine and the shared Editor module; they only add motifs, layouts and controls.
- Guests generate, export and remix locally. Login is required to save, publish or favorite.
- Cloud designs are stored as **recipes only**. No user image uploads and no Blob storage in the MVP.
- The server is the only authority for roles and ownership.

---

## 2. Locked decisions and defaults

**Locked**

- Name: **microstockGuru**
- One-click dark/light theme toggle
- All studios planned, built one at a time
- Better Auth with `user` and `admin` roles
- Guests can use the studios; accounts gate cloud features
- Editing levels L1 + L2 ship at launch; L3 in v1.1; L4 never

**Defaults (change only with a written decision)**

- Launch login: email + password with verification; Google after 1.0
- Dark theme: ink `#0B0D10` + citron `#C6F24E` (text on citron = ink)
- Light theme: paper `#FAFAF7` + teal `#0F766E`
- First admin email supplied at runtime, never committed
- Framework: **Next.js 16.x target**, exact patch pinned by ADR-001 after the A1 spike
- Hosting: Vercel Hobby for personal use; upgrade before commercial use
- Database: Neon Free Postgres
- Email: Resend Free
- Cloud storage: recipes only (no Blob in the MVP)
- BYOK AI keys: **session-only** (in-memory/sessionStorage), never localStorage, DB or logs
- Repo license: **MIT**
- Guest tools stay full-featured for now; a free tier will be added later

---

## 3. Editing levels and glossary

### 3.1 Editing levels

| Level | Scope | Release |
|---|---|---|
| **L1 Parameter editing** | Density, size, rotation, jitter, symmetry, colors, outline, grain, blur, vignette (JPG), hue/saturation/contrast/brightness | 0.1 |
| **L2 Layer editing** | Add, duplicate, reorder, rename, hide, lock, opacity, blend mode, delete | 0.1 |
| **L3 Direct manipulation** | Select a motif on canvas and drag, scale, rotate, snap, align | 1.1 |
| **L4 Vector path editing** | Bezier/path editing like Illustrator | Never (not our product) |

### 3.2 Glossary

| Term | Meaning |
|---|---|
| **Recipe** | The complete serializable design description (seed, layers, palette, params, version) |
| **Scene graph** | Renderer-independent list of draw nodes produced by `buildScene()` |
| **Scene hash** | Stable hash of the quantized scene, used for determinism tests |
| **Vector-safe** | Can be represented as real SVG paths/shapes without rasterization |
| **Raster-only FX** | Effects that cannot survive SVG export (blur, grain, shadow); disabled with a warning |
| **Shift test** | Render a tile, roll it by half, compare with the same scene built at that offset |
| **Vertical slice (0.1a)** | Smallest end-to-end build: one motif, one layout, export, share |
| **Marketplace profile** | Per-platform MP/MB/format/keyword limits in `config/marketplace.ts` |
| **BYOK** | Bring your own AI key; session-only, direct browser → provider |

---

## 4. Shared Editor module

Every studio uses the same editor components, driven by the recipe schema:

| Module | Capabilities |
|---|---|
| **Style browser** | Search, lock style, live thumbnails, categories, favorites |
| **Palette editor** | Swatches, per-color lock, random, harmony, image extraction (later) |
| **Tune** | Hue, saturation, contrast, brightness |
| **Effects** | Film grain, blur, vignette (JPG only), handmade finish |
| **Layer stack** | Add, duplicate, reorder, rename, hide, lock, opacity, blend, delete |
| **History** | UI over the zundo `pastStates` timeline (last 20), undo/redo |
| **Size** | Aspect presets, lock ratio, custom dimensions, 300 DPI metadata |
| **Export** | Marketplace-safe preset, PNG/JPEG/SVG, transparent toggle, MP/MB validation summary |

Schema-driven controls: each layer type declares a Zod schema; a control registry maps field types to UI components. Adding a motif or layer adds its controls automatically.

Layer model is part of the recipe, so undo/redo, URL sharing and saving include it. Scene hash = `seed + layer order + layer params + palette + engine version`.

---

## 5. Architecture and folders

```
app/
  (marketing)  (studio)  (account)  (admin)  api/
engine/
  rng  color  geometry  scene  noise  motifs/  layouts/  symmetry  seam  layers
renderers/
  canvas  svg  types
workers/
  render.worker.ts
recipe/
  schema  migrations  codec
features/
  editor/  pattern/  png/  jpg/  metadata/  poster/  calendar/
lib/
  auth  auth-client  session  env  rate-limit  analytics
db/
  schema  queries  migrations
config/
  marketplace.ts
data/
  events/          # sourced calendar dataset
public/fonts/      # licensed fonts only
docs/adr/          # ADR-001 versions, ADR-002 capability matrix, ...
tests/
  unit  e2e  fixtures  visual
```

---

## 6. Engine rules

`engine/` is framework-free and pure. Lint enforces:

- No `Math.random`, `Date` or DOM access.
- Quantize coordinates to `1e-4` before hashing. Browsers may differ in pixels, not in scene hash.
- Every motif is drawn wrapped across tile edges.
- Pattern FX must tile: periodic grain and wrap-padded blur. No vignette.
- p4m requires a square tile. p6m requires a repeat cell of ratio 1:√3, with a documented whole-pixel rounding budget at export.
- Same recipe → same scene hash. A changed hash needs a recipe version bump or a written reason.
- Layer order is deterministic and part of the hash.

### 6.1 Seeded randomness

`FNV-1a(string) → splitmix32/xmur3 expansion → xoshiro128** state`. Reject the all-zero state. Do not seed xoshiro directly from FNV (poor avalanche on sequential seeds).

### 6.2 Tileable noise

Noise used by motifs, grain or blobs must be **periodic and seeded** (value/perlin on a wrapped lattice) so patterns stay seamless.

### 6.3 B0 capability matrix (architectural risk #1)

| Feature | Canvas | SVG | Policy |
|---|---|---|---|
| Solid fills, paths, circles, groups, transforms | Yes | Yes | Vector-safe |
| Linear/radial gradients | Yes | Yes (`<defs>`) | Vector-safe |
| Opacity | Yes | Yes | Vector-safe |
| Blend modes | Yes | Partial | Vector-safe only after Illustrator check; otherwise flatten |
| Text | Yes | Yes, metrics differ | Outline before export (font strategy) |
| Blur | Yes | Not reliable | Raster-only: disable in SVG with warning |
| Grain / noise | Yes | Not reliable | Raster-only |
| Shadows | Yes | Not reliable | Raster-only |
| Embedded images | Yes | Not editable | Raster-only |

SVG export contains vector-safe layers only. Raster-only layers are disabled with a visible warning. Parity tests compare vector-safe output only.

### 6.4 Font strategy

Bundle open-licensed fonts. Canvas `measureText` and SVG text metrics differ. Poster text export offers **text as text** (editable but font-dependent) or **text as outlines** (marketplace-safe). Outlining needs font parsing (e.g. opentype.js) and is its own step (K3b).

---

## 7. Export specification (one spec for all studios)

- **Minimum:** 4 MP, and a short side of at least 800 px where the format allows.
- **PNG default:** target 24 MP long side, with a **4.2 MP floor** after trim; never upscale silently past the canvas guard.
- **JPG default:** at least 4 MP in every aspect ratio.
- **Marketplace caps:** from `config/marketplace.ts` (MP, MB, format, keywords). Values carry `sourceUrl` and `lastVerified`.
- **DPI:** written at byte level. PNG adds a `pHYs` chunk; JPEG rewrites the JFIF APP0 density. `canvas.toBlob()` does not write 300 DPI by itself.
- **sRGB:** tagged where the format allows; document when it is not.
- **4:4:4:** only claim it if a real encoder produces it; the browser JPEG encoder may be 4:2:0.
- **Progress + cancel:** every export reports progress.
- **Canvas limits:** detect and offer a smaller size or desktop.

Adobe's documented PNG checks: real alpha, 4–100 MP, sRGB, empty space trimmed, no heavy haze, soft edges, 45 MB max, no added noise.

---

## 8. Auth, data and security

### 8.1 Auth files

| File | Responsibility |
|---|---|
| `lib/auth.ts` | `betterAuth({ drizzleAdapter, emailAndPassword, admin(), nextCookies() last })` |
| `lib/auth-client.ts` | `createAuthClient` + `adminClient()` |
| `lib/session.ts` | `requireUser()`, `requireVerifiedUser()`, `requireAdmin()` |
| `app/api/auth/[...all]/route.ts` | `toNextJsHandler(auth)` |
| `proxy.ts` | Optimistic redirect only; never the security check |

### 8.2 Tables

| Table | Key fields |
|---|---|
| `user`, `session`, `account`, `verification` | Better Auth; admin plugin adds role and ban fields |
| `design` | id, userId, studio, title, recipe `jsonb`, recipeVersion, engineVersion, visibility, moderationStatus, timestamps |
| `collection`, `collectionItem` | owner, name; unique pair |
| `favorite` | unique `(userId, designId)` |
| `preset` | ownerId nullable (system), studio, name, category, recipe |
| `report` | reporterId, designId, reason, status |
| `auditLog` | actorId (nullable after erasure), action, targetType, targetId, meta, createdAt |

Indexes on every FK, `(userId, createdAt)`, `(visibility, createdAt, id)`. Use a transaction-capable Neon driver (`neon-serverless` Pool or `postgres-js`) for multi-table writes.

### 8.3 Security rules

- Require email verification before publishing.
- Rate limit sign-in, sign-up, reset, save and report. The store is shared (Upstash or DB), never in-memory only on Vercel.
- Never accept `role` or `userId` from client input.
- Last admin cannot be demoted, banned or deleted. A ban revokes sessions.
- Impersonation disabled in UI and blocked by permissions.
- Validate every recipe server-side; cap encoded and decoded size.
- Gallery thumbnails are generated from recipes only.
- Validate env at startup; CSP, HSTS, referrer and permissions headers.
- Account deletion anonymizes `auditLog.actorId` and removes personal data; audit rows remain.
- Turnstile (or equivalent) on sign-up and report.
- BYOK keys: session-only, direct to provider, never persisted or logged.

### 8.4 Share links

- Guest links carry the recipe after `#` (never reaches server logs).
- Saved designs use `/d/[id]` with their own preview image.
- Visibility: private, unlisted, public. New designs are private.

### 8.5 Environment

`DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `RESEND_API_KEY`, `EMAIL_FROM`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`; later `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.

---

## 9. Release map

| Release | Phases | Ships |
|---|---|---|
| **0.1** | A–D | Pattern Studio: 0.1a vertical slice, then 0.1b full editor |
| **0.2** | E–F | PNG + JPG studios |
| **0.3** | J | Metadata and batch tools, guest-first |
| **1.0** | G–I | Accounts, cloud gallery, admin, launch |
| **1.1** | K + O | Poster Studio, direct manipulation (L3) |
| **1.2** | M | Event Calendar |
| **future** | L, N | Icon Set, Similarity Checker, Adobe Tracker |

J needs no login; it ships before accounts. M1–M2 (date engine) can run in parallel with G/H.

---

## 10. Agent operating system

### 10.1 Repo intake (A0)

- Use the repo link above. Clone it; if empty, `git init` and add the remote.
- Archive any old workspace `PLAN.md` (it says Next 15 and "no backend for MVP") to `docs/archive/`.
- Copy this plan to `PLAN.md`.
- Create `project_status.md` and `AGENTS.md`.
- Enable branch protection, gitleaks and Dependabot.
- ADR-001 pins exact versions after the A1 spike.

### 10.2 `project_status.md`

```md
# Project status

- Updated: 2026-12-13
- Current release: 0.1
- Current step: A1
- Phase gate: none

## Steps

| ID | Step | Status | Base | Merge | PR | Notes |
|---|---|---|---|---|---|---|
| A0 | Repo intake | done | - | abc1234 | #1 | plan + status + rules |
| A1 | Next.js spike/scaffold | in_progress | abc1234 | | | |
```

Statuses: `todo` → `in_progress` → `review` → `done` (or `blocked` + reason).
`Base` is recorded in the PR; `Merge` and `PR` are backfilled after merge.

### 10.3 `AGENTS.md`

```md
# Agent rules

1. Read PLAN.md and project_status.md before touching code.
2. One step ID per branch and PR.
3. Update project_status.md in the same PR (base hash), then backfill merge SHA in a follow-up docs commit.
4. Update this file when a new rule, command or convention appears.
5. Engine purity: no Math.random, Date or DOM in engine/.
6. No `any` in engine/, renderers/, recipe/ or lib/.
7. Every step adds tests for its "Done when" column.
8. Run: pnpm lint && pnpm typecheck && pnpm test && pnpm build
9. Commit format: `<type>(<scope>): <imperative summary>`
10. Never commit secrets. Never accept role or userId from client input.
11. BYOK keys are session-only; never localStorage, DB or logs.
12. SVG export includes vector-safe layers only; warn on raster-only FX.
```

### 10.4 Commit and merge

- Conventional Commits: `feat(pattern): add tile boundary overlay`.
- Branch: `step/A1-scaffold`.
- PR title: `A1: scaffold Next.js 16 app`.
- **Rebase-merge, one commit per step.** Squash is not used because it rewrites the recorded hash.
- After merge: `docs(status): record merge SHA for A1`.

### 10.5 Review gates

A reviewer agent that did not write the code must return `APPROVE` after **A** (stack lock), **C** (schema lock), **B**, **D**, **G**, before **I7** (production deploy), and before **J9** (BYOK keys).

### 10.6 Per-step report

```
Step: A1
Files: ...
Tests: ...
Bundle delta: ... (next build route output)
Status: done
Base: abc1234
Uncertain: ...
```

---

## 11. Build plan

Every row = one branch, one PR, one commit. `(S/M/L)` is the T-shirt size.

### A. Foundation

| ID | Sub-tasks | Done when | Commit |
|---|---|---|---|
| A0 (M) | Clone repo · remove old PLAN.md · copy this plan · status + AGENTS · LICENSE (MIT) · branch protection · gitleaks · Dependabot | Files committed; protections on | `chore(repo): add project status, agent rules, plan and MIT license` |
| A1 (L) | Next 16 spike: `proxy.ts`, Turbopack build, OffscreenCanvas in Safari, Better Auth compat · scaffold TS strict, Tailwind, shadcn, pnpm · one smoke test · CI · Vercel preview · ADR-001 version pins | Spike documented; CI green; preview live | `chore(app): scaffold Next.js 16 with TypeScript, Tailwind and shadcn` |
| A2 (M) | Playwright · axe harness (serious/critical fails CI) · AGENTS test commands (Vitest landed in A1) | Sample E2E and axe tests run in CI | `test(setup): add Playwright and axe harness` |
| A3 (M) | Theme tokens · one-click toggle · persistence · no flash | Both themes pass contrast | `feat(theme): add dark and light tokens with one-click toggle` |
| A4 (M) | Header · nav · mobile rail · footer | 360/768/1440 px | `feat(shell): add responsive header, nav, mobile rail and footer` |
| A5 (S) | Logo · favicon · base metadata · social preview | Icons and preview render | `feat(brand): add logo, favicon and base metadata` |
| A6 (M) | Typed env validation · security headers · 404/error pages | Missing env fails clearly | `feat(infra): add env validation, security headers and error pages` |
| A7 (S) | Error tracking · privacy-friendly analytics | Test error captured; no recipe data sent | `feat(observability): add error tracking and privacy-friendly analytics` |

### B. Engine core

| ID | Sub-tasks | Done when | Commit |
|---|---|---|---|
| B0 (M) | Capability matrix · font strategy · ADR-002 | Matrix reviewed; every primitive classified | `docs(engine): add render capability matrix and font strategy` |
| B1 (S) | FNV-1a → splitmix/xmur3 → xoshiro128** · zero-state rejection · helpers · golden fixture | Golden sequences match | `feat(engine): add seeded PRNG with golden fixtures` |
| B1b (M) | Periodic tileable value/perlin noise · seeded | Noise wraps at the tile edge | `feat(engine): add periodic tileable noise` |
| B2 (M) | OKLCH ↔ hex · harmony · presets · WCAG warning | Valid sRGB output | `feat(engine): add OKLCH palette engine and harmony presets` |
| B3 (M) | Scene node types · `buildScene()` · quantized hash | Pure; hash stable | `feat(engine): add scene graph and stable scene hash` |
| B4 (M) | Canvas renderer · rect/circle/path/group · fixtures | Fixture per primitive | `feat(render): add canvas renderer with primitive fixtures` |
| B5 (M) | SVG renderer · same interface · parity test (vector-safe only) | Valid SVG; parity within tolerance | `feat(render): add SVG renderer with canvas parity tests` |
| B6 (S) | Motifs: dots, blob, ribbon | Each renders alone | `feat(motifs): add dots, blob and ribbon` |
| B7 (S) | Motifs: leaf, hex, chevron | Each renders alone | `feat(motifs): add leaf, hex and chevron` |
| B8 (S) | Layouts: scatter, brick, half-drop | Deterministic placement | `feat(layouts): add scatter, brick and half-drop` |
| B9 (M) | Wrapped drawing · p1/p2/pm · shift tests | Shift test passes for all motifs | `feat(symmetry): add wrapped drawing and p1, p2, pm` |
| B10 (M) | p4m square · p6m 1:√3 · rounding budget · pixel fit at export | Shift test passes at export sizes | `feat(symmetry): add p4m and p6m with locked tile ratios` |
| B11 (M) | Seam validator algorithm: roll half tile, rebuild at offset, MAE + percentile thresholds per fixture | Broken fixtures fail; presets pass | `test(seam): add shift-test validator with fixture thresholds` |
| B12 (M) | Layer model: order, visibility, opacity, blend | Deterministic scene hash | `feat(engine): add deterministic layer model` |
| B13 (L) | Worker protocol carries layers · queue · cancel · OffscreenCanvas fallback · one job | 1024² reference scene under 100 ms on a named device (manual bench, not CI) | `feat(worker): add render worker with queue, cancel and fallback` |

### C. Recipe, state and editor primitives

| ID | Sub-tasks | Done when | Commit |
|---|---|---|---|
| C0 (S) | `config/marketplace.ts` with MP/MB/format/keyword limits, `sourceUrl`, `lastVerified` | Every limit has a source | `feat(config): add marketplace limits with sources` |
| C1 (M) | Zod recipe schema · defaults · version migrations | Invalid rejected; old fixtures load | `feat(recipe): add Zod schema with defaults and migrations` |
| C2 (M) | Omit defaults · deflate · base64url · size cap | Roundtrip equal; oversized rejected | `feat(recipe): add URL codec with size cap` |
| C3 (M) | Zustand store · zundo · slider drag = one entry | Undo restores exact state | `feat(state): add studio store with undo and redo` |
| C4 (S) | JSON preset library (12+) | All validate and tile | `feat(presets): add validated JSON preset library` |
| C5 (S) | IndexedDB save/load/delete | Survives reload | `feat(drafts): persist drafts in IndexedDB` |
| C6 (M) | Field type → control registry | New schema field renders automatically | `feat(editor): add schema-driven control registry` |
| C7 (M) | Layer add/duplicate/reorder/hide/lock/opacity/blend/delete | Every op undoable and hash-deterministic | `feat(editor): add undoable layer operations` |
| C8 (L) | Shared export/tune engine: size planning, DPI byte writer (PNG pHYs, JPEG JFIF), marketplace checks, tune pipeline | D10, D15, D17, E13, F2, F5 reuse it with no duplication | `feat(editor): add shared export and tune engine` |

### D. Pattern Studio (release 0.1)

0.1a = D1–D4 + D10–D12 (one motif, one layout, export, share). 0.1b = the rest.

| ID | Sub-tasks | Done when | Commit |
|---|---|---|---|
| D1 (M) | Three-pane shell · mobile bottom sheet | Responsive | `feat(studio): add reusable three-pane studio shell` |
| D2 (M) | Live preview · low-res draft · rAF throttle | 60 fps while dragging | `feat(pattern): add live canvas preview with draft rendering` |
| D3 (M) | Density · size · rotation · jitter | Predictable output | `feat(pattern): add density, size, rotation and jitter controls` |
| D4 (M) | Palette swatches · per-color lock · shuffle | Locked colors never change | `feat(pattern): add palette editor with lock and shuffle` |
| D5 (M) | Tile 1×–3× · boundary overlay · half-offset view | Seams easy to inspect | `feat(pattern): add tile preview, boundaries and half-offset` |
| D6 (M) | Symmetry · background · outline · invalid ratio blocking | Options applied correctly | `feat(pattern): add symmetry, background and outline controls` |
| D7 (M) | Periodic grain · wrap-padded blur · no vignette · seam test with FX on | Seam test passes | `feat(pattern): add tile-safe grain and blur` |
| D8 (S) | History timeline as UI over zundo `pastStates` · last 20 | Restores exact state | `feat(pattern): add history timeline` |
| D9 (S) | Space/R/Ctrl+Z/Ctrl+Y/E/S · ignore while typing | Listed in help | `feat(pattern): add keyboard shortcuts` |
| D10 (L) | PNG/JPEG by target size via C8 · sRGB · MP/MB check · progress | Correct file, limits respected | `feat(export): add PNG and JPEG export by target size` |
| D11 (M) | SVG from vector-safe scene · grouped layers · no raster | Opens editable in Illustrator and Inkscape | `feat(export): add Illustrator-safe SVG export` |
| D12 (S) | Recipe after `#` · local remix · scene hash compare | Hash matches original | `feat(share): add recipe link and local remix` |
| D13 (S) | E2E: generate → export → share → remix | Passes in CI | `test(pattern): add release E2E for generate, export, share and remix` |
| D14 (M) | Style browser: search, lock, thumbnails | Style updates recipe | `feat(pattern): add style browser with search, lock and thumbnails` |
| D15 (M) | Tune panel via C8 | Preview equals export | `feat(pattern): add tune panel` |
| D16 (M) | Layer list · reorder · hide · lock · opacity · blend | Undo works for all | `feat(pattern): add layer panel UI` |
| D17 (S) | Marketplace summary via C8 | Summary matches config | `feat(export): add marketplace summary` |
| D18 (S) | Zoom · repeats-in-file · transparent background | Repeat matches preview | `feat(pattern): add zoom, repeats-in-file and transparent toggle` |
| D19 (M) | Preset categories · favorites · NEW badge · Random N | Persist across reload | `feat(pattern): add preset categories, favorites and random N` |
| D20a (S) | Seed prev/next/random | Undoable | `feat(pattern): add seed navigation` |
| D20b (M) | Backdrop layer: gingham, grid, dots, waves; color, density, strength | Affects scene hash | `feat(pattern): add backdrop layer` |

### E. PNG Studio (release 0.2)

| ID | Sub-tasks | Done when | Commit |
|---|---|---|---|
| E1 (M) | Reuse shell + editor · transparent canvas | No duplicated engine code | `feat(png): add transparent studio shell` |
| E2 (M) | Bokeh | Alpha correct on light/dark | `feat(png): add bokeh effect` |
| E3 (M) | Sparkles | Same test | `feat(png): add sparkles effect` |
| E4 (M) | Light flare | No dark fringe | `feat(png): add light flare effect` |
| E5 (M) | Smoke | Alpha test | `feat(png): add smoke effect` |
| E6 (M) | Halftone | Alpha test | `feat(png): add halftone effect` |
| E7 (M) | Confetti | Alpha test | `feat(png): add confetti effect` |
| E8 (M) | Shapes 1:1, 4:5, 16:9, 9:16, custom · trim · export | ≥4 MP after trim | `feat(png): add shapes, trim and export` |
| E9a (M) | Research spike: brightness→alpha vs hard key · fixtures on light/dark · algorithm note | Algorithm chosen with fixtures | `docs(png): add transparency keying spike` |
| E9b (L) | Implement smart glow / solid objects · noise cleanup · glow density · opacity | Presets reproduce looks | `feat(png): add transparency engine` |
| E10 (M) | Original/white/black/custom · edge fade | Each mode correct | `feat(png): add color modes and edge fade` |
| E11 (M) | Trim/full/square · padding · target long side · 4.2 MP guard | Min side ≥800 px when possible | `feat(png): add trim modes and target-size guard` |
| E12 (M) | 8 built-in presets · save custom · favorites | Persist | `feat(png): add presets and favorites` |
| E13 (M) | 300 DPI via C8 · Adobe check · raster FX off on transparent | DPI in file | `feat(png): add 300 DPI export and marketplace check` |
| E14 (M) | Mode categories · favorites · preview backgrounds · Fit/2×/4× | Filters work | `feat(png): add mode categories, favorites and preview zoom` |
| E15 (S) | Long-side presets · trimmed dimension/MP/DPI readout | Readout matches file | `feat(png): add long-side presets and size readout` |
| E16 (M) | Transparent light/dark checker · black · white · side-by-side | Labels distinguish preview vs download | `feat(png): add export background variants` |
| E17 (M) | READY/CHECK/FIX panel · per-rule hints | Failing fixtures show FIX | `feat(png): add Adobe Stock check panel` |

### F. JPG Studio (release 0.2)

| ID | Sub-tasks | Done when | Commit |
|---|---|---|---|
| F1 (M) | Reuse editor · JPG style library (12+ parameterized presets) | Styles validate | `feat(jpg): add studio shell and style library` |
| F2 (M) | Tune controls via C8 | Preview equals export | `feat(jpg): add tune controls` |
| F3 (M) | Film grain · vignette · handmade finish · seam/FX notes | Undoable | `feat(jpg): add grain, vignette and handmade effects` |
| F4 (M) | Aspect presets · lock ratio · custom · 300 DPI | Invalid ratios blocked | `feat(jpg): add size presets, ratio lock and DPI` |
| F5 (M) | JPEG quality · 4:4:4 only with a real encoder · transparent PNG · SVG | Format, alpha, DPI correct | `feat(jpg): add JPEG, transparent PNG and SVG export` |
| F6 (M) | History · Surprise · new palette on generate | Undoable | `feat(jpg): add history, surprise and palette behavior` |
| F7 (M) | Variant explorer | User keeps selected variants | `feat(jpg): add variant explorer` |
| F8 (S) | Release check: ≥4 MP all ratios; SVG/PNG valid | E2E passes | `test(jpg): add release checks` |
| F9 (M) | Count · size · lines variation controls | Undoable | `feat(jpg): add per-style variation controls` |
| F10 (S) | SVG Illustrator-editable verification | Documented evidence | `test(jpg): verify Illustrator-editable SVG` |

### G. Accounts and admin (release 1.0)

| ID | Sub-tasks | Done when | Commit |
|---|---|---|---|
| G0 (S) | Resend domain + SPF/DKIM · Upstash or DB rate-limit store · Turnstile keys | Test email arrives; limits shared | `chore(auth): configure email, rate-limit store and Turnstile` |
| G1 (M) | Neon · Drizzle · committed migrations · preview DB | Clean DB migrates in CI | `feat(db): add Neon, Drizzle and committed migrations` |
| G2 (M) | Better Auth config · route handler · `nextCookies()` last | `/api/auth/ok` responds | `feat(auth): configure Better Auth and route handler` |
| G3 (M) | Auth schema · `auditLog` table | Admin fields present | `feat(db): add auth schema and audit log` |
| G4a (S) | Sign-up form · validation · Turnstile | Account created; email sent | `feat(auth): add sign-up` |
| G4b (S) | Sign-in · sign-out · redirects | Session works | `feat(auth): add sign-in and sign-out` |
| G5 (M) | Email verification · password reset · single-use expiry | Links work once | `feat(auth): add email verification and password reset` |
| G6 (M) | `requireUser`, `requireVerifiedUser`, `requireAdmin` · protected layouts | Guest redirected; user 403 on admin | `feat(auth): add session guards and protected layouts` |
| G7 (M) | Rate limits for auth and app actions | Repeated attempts blocked | `feat(auth): add rate limits` |
| G8 (S) | First admin via official CLI or documented seed | No secret in repo | `chore(auth): create first admin` |
| G9 (M) | Account page · profile update · account deletion (anonymize audit) | Personal data removed; audit kept | `feat(account): add profile and account deletion` |
| G10 (M) | Admin user list · role change · ban/unban | Audited; last admin protected | `feat(admin): add user list, roles and bans` |
| G11 (M) | Escalation tests · session revocation · impersonation blocked | Role escalation tests pass | `test(auth): add security review and escalation tests` |
| G12 (S) | Minimal legal: terms, privacy, retention, erasure policy | Before public gallery | `docs(legal): add minimal terms, privacy and retention policy` |

### H. Cloud gallery

| ID | Sub-tasks | Done when | Commit |
|---|---|---|---|
| H1 (M) | `design` CRUD · ownership checks | Other users' writes refused | `feat(gallery): add design CRUD` |
| H2 (M) | My Designs · import local drafts after login | Drafts save | `feat(gallery): add My Designs and draft import` |
| H3 (M) | Thumbnails from recipe (SVG server-side) | No user images | `feat(gallery): add server-rendered thumbnails` |
| H4 (S) | Favorites · unique pair | No duplicates | `feat(gallery): add favorites` |
| H5 (M) | Public gallery · cursor pagination · visibility | Private/hidden never appear | `feat(gallery): add public gallery with cursor pagination` |
| H6 (S) | Remix from gallery | Original unchanged | `feat(gallery): add remix from gallery` |
| H7 (M) | `/d/[id]` share page · preview image | Visibility respected | `feat(gallery): add share page and preview image` |
| H8 (M) | Collections · collection items | Ownership enforced | `feat(gallery): add collections` |
| H9 (M) | Report design · rate limited · Turnstile | Reaches queue | `feat(gallery): add design reporting` |

### I. Operations and launch

| ID | Sub-tasks | Done when | Commit |
|---|---|---|---|
| I1 (M) | Moderation queue · hide/restore/remove | Audited | `feat(admin): add moderation queue` |
| I2 (M) | System preset management · JSON import | Admin only | `feat(admin): add system preset management` |
| I3 (M) | User detail · audit viewer · stats | Admin only | `feat(admin): add user detail, audit viewer and stats` |
| I4 (M) | Full legal pages · content license · DMCA | Linked from sign up | `docs(legal): add full terms, privacy and content license` |
| I5 (M) | axe fixes · keyboard-only flow · reduced motion | No serious issues | `fix(a11y): resolve axe issues and keyboard flow` |
| I6 (M) | Performance budgets · PWA · SEO · sitemap | Lighthouse 90+ | `perf(app): add performance budgets, PWA and SEO` |
| I7 (M) | Backup restore drill · rollback · E2E | Checklist complete | `chore(release): complete launch checklist` |

### J. Metadata and batch (release 0.3, guest-first)

| ID | Sub-tasks | Done when | Commit |
|---|---|---|---|
| J1 (M) | Rule-based title + keyword generator | Marketplace title rules met | `feat(metadata): add title and keyword generator` |
| J2 (M) | Keyword editor · order · dedupe · cap | Platform cap respected | `feat(metadata): add keyword editor` |
| J3 (M) | Adobe CSV export | Current Adobe CSV rules met | `feat(metadata): add Adobe CSV export` |
| J4 (M) | Near-duplicate guard · dHash + recipe diff | Recolors/flips flagged | `feat(metadata): add near-duplicate guard` |
| J5 (M) | Batch generator · contact sheet · cancel | Memory bounded | `feat(metadata): add batch generator and contact sheet` |
| J6 (M) | ZIP of images + CSV | Names match rows | `feat(metadata): add ZIP export` |
| J7 (M) | Multi-platform profiles with per-platform limits | Each profile enforced | `feat(metadata): add multi-platform profiles` |
| J8 (M) | Read metadata from uploaded files locally | Files never leave browser | `feat(metadata): read file metadata locally` |
| J9 (L) | Optional BYOK AI (Gemini, OpenRouter, OpenAI, Claude), session-only keys | Off by default; key never persisted | `feat(metadata): add optional BYOK AI assistance` |
| J10 (M) | Embed metadata where supported · CSV/JSON sidecar | Properties readable | `feat(metadata): embed metadata and export sidecar` |

### K. Poster Studio (release 1.1)

| ID | Sub-tasks | Done when | Commit |
|---|---|---|---|
| K1 (M) | Preset library · categories | Presets render | `feat(poster): add preset library and categories` |
| K2 (M) | One preset → coordinated set (N designs) | Shared palette/layout; each unique | `feat(poster): add coordinated set generator` |
| K3a (M) | Text layer model · add/edit/toggle/size/color/reorder | Undoable; in layer stack | `feat(poster): add editable text layers` |
| K3b (M) | Font strategy: text-as-text vs outlined (font parsing) | Both modes export correctly | `feat(poster): add text outlining` |
| K4 (M) | Color swap/random · layout & banner | Undoable | `feat(poster): add color swap, layout and banner controls` |
| K5 (M) | Year-aware templates (2027/2028) | Layout survives year edit | `feat(poster): add year-aware templates` |
| K6 (M) | Randomize design · Make N | N unique variants | `feat(poster): add randomize and Make N` |
| K7 (M) | Illustrator-safe SVG: no clipping mask, grouped, outlined text | Ungroup + edit works | `feat(poster): add Illustrator-safe SVG export` |
| K8 (M) | JPG per design + whole set | Names consistent | `feat(poster): add per-design and whole-set JPG export` |
| K9 (M) | SVG whole set + manifest | One file per design | `feat(poster): add whole-set SVG export` |
| K10 (S) | Save posters to gallery | Ownership enforced | `feat(poster): save posters to gallery` |

### M. Event Calendar (release 1.2)

| ID | Sub-tasks | Done when | Commit |
|---|---|---|---|
| M1 (M) | Event schema · sourced seed · sourceUrl · lastVerified · region groups | Every event has a source | `feat(calendar): add sourced event dataset schema` |
| M2 (M) | Date engine: fixed, nth weekday, Easter/Orthodox, moon-based ±1–2 days | Fixtures pass 2026–2030 | `feat(calendar): add date engine with fixtures` |
| M3 (M) | Year tabs · month grid · search · region/category/sort · focus toggles · legend · reset | Filters compose | `feat(calendar): add year tabs, month grid and filters` |
| M4 (M) | Cards: countdown, badges, score, shoot/upload windows, timeline | Matches event record | `feat(calendar): add event cards with score and timeline` |
| M5 (S) | Favorites · hero badge | Persist | `feat(calendar): add favorites and hero badge` |
| M6 (M) | Detail modal | Keyboard accessible | `feat(calendar): add event detail modal` |
| M7 (M) | Keyword generator · platform caps · first 10 weigh most | Cap respected, no duplicates | `feat(calendar): add keyword generator with platform caps` |
| M8 (S) | Title idea generator (5) | Varied output | `feat(calendar): add title idea generator` |
| M9 (L) | AI image prompt generator by type · platform presets · copy | Distinct per type | `feat(calendar): add AI image prompt generator` |
| M10 (M) | CSV · Word/DOC · ICS export | ICS imports cleanly | `feat(calendar): add CSV, Word and ICS export` |
| M11 (M) | Admin event editor/import | Admin only; audited | `feat(calendar): add admin event editor` |

### Deferred

- **L. Icon Set Studio** — future.
- **N. Similarity Checker + Adobe Tracker** — future.

They keep their roadmap slots; no work starts until the owner says so.

---

## 12. Parallel tracks

Agents still do one step per PR, but these tracks do not depend on each other:

- **Track 1 (core):** A → B → C → D → E → F.
- **Track 2 (metadata):** after C1–C3, J can run beside E/F.
- **Track 3 (calendar):** after G1–G3, M1–M2 can run beside H.
- **Track 4 (poster):** after D and the shared editor are stable, K can run beside J/M.

Only run parallel tracks if two agents can work without touching the same files.

---

## 13. Definition of done per release

| Release | Conditions |
|---|---|
| **0.1** | All presets pass seam test (with FX on); L1+L2 editor complete; JPEG/SVG limits pass; share links reproduce designs; 0.1a slice verified |
| **0.2** | PNG alpha/size/300 DPI pass; transparency engine + presets + background variants + Adobe check verified; JPG editor parity; SVG editable in Illustrator |
| **0.3** | Metadata CSV validates; multi-platform profiles pass; near-duplicate guard flags recolors; batch ZIP bounded |
| **1.0** | Auth/ownership tests pass; gallery + moderation work; legal + retention live; Lighthouse 90+; restore drill done |
| **1.1** | Poster set editable in Illustrator; direct manipulation works with undo |
| **1.2** | Calendar fixtures 2026–2030 pass; ICS imports; keyword/prompt caps respected |

---

## 14. Test strategy and quality bars

### 14.1 Test layers

- **Unit (Vitest):** RNG golden sequences, palette, scene hash, seam thresholds, codec roundtrip, export planning, date engine fixtures.
- **Renderer parity:** vector-safe fixtures only; document raster-only cases.
- **Integration:** API routes, auth guards, ownership, migrations on a fresh DB.
- **E2E (Playwright):** studio generate/export/share/remix; auth; gallery; admin; calendar ICS.
- **Accessibility (axe):** serious/critical failures fail CI from A2 onward, per UI step.
- **Cross-browser smoke:** Chrome, Firefox, Safari, iOS Safari.

### 14.2 Performance

- Landing route ≤200 KB JS gzip, measured from `next build` route output.
- Studio chunk ≤350 KB gzip.
- 1024² generation <100 ms on a named reference device (manual bench, not a flaky CI gate).
- 4096² export <10 s desktop; mobile guarded by canvas-limit detection.
- Peak memory <400 MB.
- Lighthouse 90+ on agreed pages.

### 14.3 Other bars

- WCAG 2.2 AA, keyboard-only, focus management, reduced motion.
- No `any` in `engine/`, `renderers/`, `recipe/`, `lib/`.
- No secrets in code or logs.
- Every PR reports bundle delta from the build output.

---

## 15. Risks

| Risk | Response |
|---|---|
| Canvas/SVG divergence | B0 matrix; vector-safe only; warn on raster FX |
| Editor scope grows without limit | Shared module, schema-driven controls, one step per PR, gates |
| Stock rejection for similar content | Near-duplicate guard; curate, do not bulk upload |
| Output looks generic | After 0.1, submit a small curated set and use results to plan motifs |
| AI disclosure | Code-drawn art is not assumed generative AI; label if AI creates content |
| Large exports fail on phones | Canvas-limit detection; smaller size or desktop |
| Marketplace rules change | One config file with source + lastVerified; recheck each release |
| Auth/database mistakes | Server checks, last-admin protection, shared rate-limit store, restore drill |
| Next 16 unknowns | A1 spike; fallback documented in ADR-001 |
| Long agent context | One step per session/PR; repo files are the source of truth |

---

## 16. Open decisions

Defaults apply unless changed:

- [x] Guest access to studios: yes
- [x] Google login at launch: no
- [x] Brand palette: ink + citron / paper + teal
- [x] First admin email: rukunujjamans@gmail.com (runtime only)
- [x] Hosting: Vercel Hobby for personal use; upgrade before commercial
- [x] Editing levels: L1+L2 at launch, L3 in 1.1, L4 never
- [x] Cloud storage: recipes only, no Blob in the MVP
- [x] BYOK keys: session-only, direct to provider
- [x] Next.js 16: confirmed; ADR-001 pins the exact patch after the A1 spike
- [x] JPG styles: parameterized presets (12+ at launch; 257 is data, not code)
- [x] Repo license: MIT
- [x] Guest tools stay full-featured for now; a free tier is a future decision

---

## 17. Start point

1. New build session with this plan, the repo link and `AGENTS.md`.
2. A0 repo intake.
3. A1 Next 16 spike + scaffold.

Implementation starts after switching out of Plan mode.
