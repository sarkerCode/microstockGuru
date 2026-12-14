# Project status

- Updated: 2026-12-14
- Current release: 1.0
- Current step: K10
- Phase gate: none

## Steps

| ID | Step | Status | Base | Merge | PR | Notes |
|---|---|---|---|---|---|---|
| A0 | Repo intake | done | - | fde4548 | - | Initial commit on main |
| A1 | Next.js spike/scaffold | done | 26b5a4a | 38dc988 | - | Next 16.5.1; local lint/typecheck/test/build green; preview live at https://microstock-guru.vercel.app/ |
| A2 | Test harness | done | 86ebb3f | c578e84 | | Local Chrome e2e + axe passed; CI workflow configured; Chromium CDN blocked locally |
| A3 | Theme tokens + toggle | done | c578e84 | 6712c03 | | Brand tokens (ink/citron, paper/teal); custom provider, no next-themes; contrast pairs 5.47+ |
| A4 | App shell | done | 6712c03 | d04195d | | Header, nav, mobile rail, footer + placeholder studio routes; axe e2e passes |
| A5 | Brand | done | d04195d | abe4e8d | | Brand mark, icon.svg, metadata and viewport |
| A6 | Env + security + errors | done | abe4e8d | 068fa42 | | Typed env, CSP/security headers, 404/error/global-error; tests pass |
| A7 | Observability | done | 3faa3a6 | b2f48ae | | Vercel Analytics + Speed Insights; sanitized server error logging; provider DSN later |
| B0 | | done | fca172c | 23247a3 | | |
| B1 | | done | 23247a3 | 295cc4c | | |
| B1b | | done | 295cc4c | aeff90b | | |
| B2 | | done | aeff90b | c11aafb | | |
| B3 | | done | c11aafb | 3fd6801 | | |
| B4 | | done | 3fd6801 | d99fee4 | | |
| B5 | | done | d99fee4 | da27f43 | | |
| B6 | | done | da27f43 | 11a9e4b | | |
| B7 | | done | - | - | | Combined with B6 in 11a9e4b |
| B8 | | done | 11a9e4b | 1c2a4e5 | | |
| B9 | | done | 1c2a4e5 | 52d438d | | |
| B10 | | done | - | - | | Combined with B9 in 52d438d |
| B11 | | done | 52d438d | 60a9efb | | |
| B12 | | done | 60a9efb | 1ed3ddf | | |
| B13 | | done | 1ed3ddf | 187cf5a | | OffscreenCanvas fallback added in lib/render-client.ts; 1024² reference scene median 0.9 ms on Intel i5-3210M (Chrome, Windows) |
| C0 | | done | 99b2d4e | 40c22d9 | | |
| C1 | | done | 40c22d9 | c3ecafe | | |
| C2 | | done | c3ecafe | f90bb4d | | |
| C3 | | done | f90bb4d | bd44cdb | | |
| C4 | | done | bd44cdb | c8334fd | | |
| C5 | | done | c8334fd | 1ef8326 | | |
| C6 | | done | 1ef8326 | d3d5296 | | |
| C7 | | done | d3d5296 | 2a4f735 | | |
| C8 | | done | 2a4f735 | 14235a9 | | |
| D1 | | done | 9bca94e | a702c7e | | |
| D2 | | done | 9bca94e | a702c7e | | |
| D3 | | done | 9bca94e | a702c7e | | |
| D4 | | done | 9bca94e | a702c7e | | |
| D5 | | done | 9bca94e | a702c7e | | |
| D6 | | done | 9bca94e | a702c7e | | |
| D7 | | done | 538e555 | c15b4b2 | | Tile-safe grain + wrap-padded blur; blur visual check manual |
| D8 | | done | 538e555 | 19e4cdd | | History timeline over zundo pastStates |
| D9 | | done | 538e555 | 9b4a79a | | Space, Ctrl+Z/Y and E shortcuts |
| D10 | | done | 9bca94e | 14368e9 | | |
| D11 | | done | 9bca94e | 14368e9 | | |
| D12 | | done | 9bca94e | 14368e9 | | |
| D13 | | done | 538e555 | 72e752b | | E2E: generate, export, share, remix |
| D14 | | done | 538e555 | a702c7e | | Search, categories, favorites, thumbnails; style lock deferred until Surprise exists |
| D15 | | done | 538e555 | d83b059 | | Tune schema exists; panel UI pending |
| D16 | | done | 538e555 | 6e3047d | | Layer store actions done; panel UI pending |
| D17 | | done | 9bca94e | 14368e9 | | |
| D18 | | done | 538e555 | c15b4b2 | | Zoom at 9b4a79a; repeats-in-file at c15b4b2; transparent background |
| D19 | Preset categories, favorites and random | done | 46a17af | 8b30583 | | Random variant implemented (changes left-panel params); owner confirmed reference behavior |
| D20a | | done | 9bca94e | a702c7e | | |
| D20b | | done | 538e555 | 10ee455 | | Gingham, grid, dots and waves backdrop |
| E1 | | done | 8844f60 | f6bb28b | | |
| E2 | | done | 8844f60 | 499cfb2 | | |
| E3 | | done | 8844f60 | 499cfb2 | | |
| E4 | | done | 8844f60 | 499cfb2 | | |
| E5 | | done | 8844f60 | 499cfb2 | | |
| E6 | | done | 8844f60 | 499cfb2 | | |
| E7 | | done | 8844f60 | 499cfb2 | | |
| E8 | | done | 8844f60 | f6bb28b | | |
| E9a | | done | 8844f60 | 63bf43a | | Algorithm implemented and covered by keyer tests |
| E9b | | done | 8844f60 | 63bf43a | | |
| E10 | | done | 8844f60 | 63bf43a | | |
| E11 | | done | 8844f60 | f6bb28b | | |
| E12 | | done | 7bb7d42 | 0e42a27 | | 8 built-in presets done; custom preset save and favorites pending |
| E13 | | done | 7bb7d42 | 0e42a27 | | Grain auto-disabled on transparent export |
| E14 | | done | 7bb7d42 | 0e42a27 | | Categories/search, preview backgrounds and zoom done; mode favorites pending |
| E15 | | done | 7bb7d42 | 0e42a27 | | Scene-bounds estimate before export |
| E16 | | done | 8844f60 | f6bb28b | | |
| E17 | | done | 8844f60 | f6bb28b | | |
| F1 | | done | 0a81259 | 8350dbd | | |
| F2 | | done | 0a81259 | 8350dbd | | |
| F3 | | done | 0a81259 | 8350dbd | | |
| F4 | | done | 0a81259 | 8350dbd | | |
| F5 | | done | 0a81259 | 8350dbd | | |
| F6 | | done | 0a81259 | 8350dbd | | |
| F7 | | done | 0a81259 | 8350dbd | | |
| F8 | | done | 0a81259 | 0fde029 | | |
| F9 | | done | 0a81259 | 8350dbd | | |
| F10 | | done | 0a81259 | 1ea6578 | | SVG vector-safe unit test |
| G0 | Email + shared rate limit | done | e3c4478 | 6fa5820 | | Resend + Upstash via REST (no new deps: npm registry unreachable); Turnstile enabled later once keys were provided; mocked unit tests |
| G1 | Neon + Drizzle + migrations | done | e315fe5 | b37e979 | | Schema for design/collection/items/favorites/presets/reports; migration committed and applied to Neon; better-auth + resend also installed |
| G2 | Better Auth config | done | b37e979 | 505abf8 | | Lazy `lib/auth.ts` + `/api/auth/[...all]` route + `lib/auth-client.ts`; `/api/auth/ok` responds in unit test |
| G3 | Auth schema + audit log | done | 505abf8 | 2b50aae | | user/session/account/verification with admin fields + audit_log; domain-table FKs; migration 0001 applied |
| G4a | Sign-up | done | 2b50aae | 84049d2 | | Form + zod validation + inline errors + axe e2e; Turnstile widget on sign-up; live sign-up email check deferred to G5 |
| G4b | Sign-in and sign-out | done | 84049d2 | a1ba603 | | Sign-in form + header link; sign-out wired in G6 with session UI; axe e2e |
| G5 | Email verification + reset | done | a1ba603 | dfa6472 | | Resend-backed verification/reset emails with escaped templates; /verify-email, /reset-password/[token], /forgot-password pages; single-use expiry is Better Auth's default |
| G6 | Session guards + layouts | done | dfa6472 | 7c97651 | | `requireUser`/`requireVerifiedUser`/`requireAdmin`; `src/proxy.ts` optimistic cookie redirect; account + admin pages; 403 view for non-admins (status stays 200 until authInterrupts is stable) |
| G7 | Rate limits | done | 7c97651 | d1b1ebc | | Shared-store limits on auth routes (sign-in 10/5min, sign-up/reset 5/15min, rest 60/min per IP); Better Auth's memory limiter disabled; unit tested |
| G8 | First admin | done | d1b1ebc | 9d681ab | | `scripts/grant-admin.mjs <email>`; email is runtime-only and never committed; test asserts no address in the script |
| G9 | Account page + deletion | done | 9d681ab | feccb86 | | Profile name update; account deletion via Better Auth; `audit_log.actor_id` is ON DELETE SET NULL so any deletion path anonymizes; integration test against Neon passed |
| G10 | Admin user list | done | feccb86 | d33502d | | User table with promote/demote and ban/unban server actions; last admin protected; every change audited; ban revokes sessions; integration test passed |
| G11 | Escalation tests | done | d33502d | 46c4562 | | Impersonation endpoints return 403 at the route; admin core re-checks the actor's role in the DB; tests for escalation, smuggled role fields, session revocation |
| G12 | Minimal legal docs | done | 0a46393 | 269449e | | Terms, privacy, retention/erasure in docs/legal; contact placeholder filled at deploy |
| H1 | Design CRUD | done | 46c4562 | f3d1b9b | | Create/list/get/update/delete with ownership checks, server-side recipe validation + 100 KB cap; save panel in the pattern studio; integration test passed |
| H2 | My Designs + draft import | done | f3d1b9b | d9f027e | | Account designs page with delete; imports IndexedDB drafts; committed together with H3 |
| H3 | Server-rendered thumbnails | done | f3d1b9b | d9f027e | | SVG from recipe only (no user images); thumbSvg unit tested |
| H4 | Favorites | done | 7721d2f | 60bc105 | | Heart toggle on share page, favorites list in My Designs; unique pair; committed together with H8/H9 (shared files) |
| H5 | Public gallery + pagination | done | d9f027e | 3a81b64 | | Public-only listing with cursor pagination (id tie-breaker); private designs never appear; integration test |
| H6 | Remix from gallery | done | d9f027e | 7721d2f | | Remix button loads the recipe into the studio store; committed together with H7 |
| H7 | Share page | done | d9f027e | 7721d2f | | `/d/[id]` with recipe-only preview, owner badge, visibility enforced (private answers 404) |
| H8 | Collections | done | 7721d2f | 60bc105 | | Collections page (create/delete/list), add-to-collection from share page; ownership enforced; committed together with H4/H9 |
| H9 | Design reporting | done | 7721d2f | 60bc105 | | Report form on share page, rate limited (5/10 min), validated reason; Turnstile on reports; queue UI is I1 |
| I1 | Moderation queue | done | 60bc105 | dd3880f | | Reports + hidden designs in /admin/moderation; hide/restore/remove audited; hidden designs excluded from the public gallery; integration test |
| I2 | System preset management | done | dd3880f | a8f361a | | /admin/presets JSON import (validated, max 100) and delete; system presets only; audited |
| I3 | User detail, audit and stats | done | a8f361a | 3336864 | | Stats on /admin; user detail with designs + audit trail; /admin/audit viewer; adminStats integration tested |
| I4 | Full legal pages | done | 3336864 | d1a40ba | | /legal/[slug] for terms, privacy, content license, DMCA; contact token resolved via NEXT_PUBLIC_CONTACT_EMAIL; linked from sign-up and footer |
| I5 | Accessibility pass | done | d1a40ba | 8a3a91c | | Skip-to-content link, reduced-motion CSS; full Playwright/axe suite: 15/15 pass (404 spec hardened against a dev HMR race) |
| I6 | Performance, PWA and SEO | done | 8a3a91c | 40e816f | | sitemap.ts, robots.ts, manifest.ts, offline-fallback service worker; budgets documented in docs/performance.md; Lighthouse not run here |
| I7 | Launch checklist | review | 40e816f | 732c26a | | Restore drill passed, rollback documented, full E2E reviewed, production deployed, first admin created, Lighthouse partial (home passes); owner items left: contact email, Lighthouse rerun |
| J1 | | done | 8fde624 | 9ebca12 | | |
| J2 | | done | 8fde624 | 041ff8c | | |
| J3 | | done | 8fde624 | 9ebca12 | | |
| J4 | Near-duplicate guard | done | 3be629c | 659ec41 | | Recipe-diff + dHash guard (flip-aware); flags recolors and flips; mirror hashing made exact after J9 review |
| J5 | | done | 8fde624 | 041ff8c | | |
| J6 | | done | 8fde624 | 041ff8c | | |
| J7 | | done | 8fde624 | 041ff8c | | |
| J8 | Read file metadata locally | done | 634465b | d7c9ef1 | | PNG tEXt/iTXt + JPEG EXIF/XMP parsed in browser; files never leave the browser |
| J9 | Optional BYOK AI | done | 0a46393 | cfd3733 | | Four providers, direct browser calls, in-memory keys; review APPROVE after fixes (Claude CORS header, exact mirror hashing, Gemini key header) |
| J10 | Embed metadata + sidecar | done | 124a53c | 0a46393 | | CSV + JSON sidecar; metadata embedded in PNG tEXt and JPEG XMP |
| K1 | Preset library | done | 0c50a70 | | | 12 poster presets in 4 categories, 4 formats; `/studio/poster` page + nav; preset/format e2e |
| K2 | Coordinated set | done | 3b7e2cf | | | Deterministic N-variant set (2-8) sharing palette/layout/format with unique seeds and density; engine tested, set strip in the studio |
| K3a | Editable text layers | done | 782ae40 | | | Text node in the scene graph, canvas + SVG renderers, bounds, recipe kind `text`; layer panel text/size/color controls; poster presets carry a title |
| K3b | Text outlining | done | 038ab2d | | | opentype.js + bundled Bebas Neue (OFL); curves flattened to polylines; outlined SVG export (no `<text>`); unit tested |
| K4 | Colors, layout and banner | done | 251c9db | | | Palette swap/random (undoable via the store), symmetry layout buttons, optional banner behind text with its own color; unit tested |
| K5 | Year-aware templates | done | 381be48 | | | `{year}` (or an existing 4-digit year) replaced in text layers only; year buttons; layout/palette untouched; unit tested |
| K6 | Randomize and Make N | done | 78522a2 | | | Deterministic random variants; "Make random" fills the set strip and "Randomize design" applies one immediately; unit tested |
| K7 | Illustrator-safe SVG | done | 37ae7cf | | | Poster SVG is grouped with no clipPath/mask/image (unit tested); outlined-text variant is K3b |
| K8 | JPG per design + set | done | 37ae7cf | | | ZIP of 300-DPI JPEGs with stable names + manifest; per-design export via the shared ExportPanel; committed together with K7/K9 |
| K9 | SVG whole set + manifest | done | 37ae7cf | | | ZIP of one SVG per design + manifest.json; committed together with K7/K8 |
| K10 | Save posters to gallery | done | 0c5a5a7 | | | SaveDesign takes a studio prop; poster saves with studio `poster`; ownership enforced by the session-based save action |
| M1 | Sourced event dataset | done | 269449e | b17ea0d | | 50 events across 8 regions with sourceUrl + lastVerified; links unverified offline |
| M2 | Date engine | done | b17ea0d | 0439356 | | Fixed, nth/last weekday, western+orthodox Easter, Meeus moon phases, tabular Islamic; fixtures 2026-2030 |
| M3 | Year tabs, month grid and filters | done | cfd3733 | df0619c | | Year tabs, search, region/category/sort, legend toggles, month grid, reset; unit + axe e2e |
| M4 | Event cards with score and timeline | done | 732c26a | 55fbd26 | | Score, countdown, shoot/upload state badges and a 90-day timeline bar per event; pure engine tested |
| M5 | Favorites + hero badge | done | 55fbd26 | d1c42c3 | | localStorage favorites via useSyncExternalStore, hero card for the next favorite, star toggle; unit + e2e |
| M6 | Event detail modal | done | d1c42c3 | c53791b | | Dialog with date, windows, regions, keywords and source; keyboard e2e (Enter opens, Escape closes) |
| M7 | Keyword generator | done | c53791b | 8de94ad | | Marketplace-capped keywords, deduped, event-specific terms first so the top 10 weigh most; platform select + copy in the modal |
| M8 | Title idea generator | done | 8de94ad | b612794 | | Five distinct title templates per event; copy-to-clipboard in the modal; unit tested |
| M9 | AI image prompt generator | done | b612794 | 9003b5a | | Four styles � platform aspect presets, copy button in the modal; distinct output per style unit tested |
| M10 | CSV, Word and ICS export | done | 9003b5a | 646c320 | | CSV, Word-compatible .doc and RFC 5545 ICS (folded, escaped) for the filtered year; export buttons; unit tested |
| M11 | Admin event editor | done | 646c320 | d749755 | | DB-backed overrides with JSON import, hide/show and reset on /admin/calendar; audited; calendar merges overrides with the seed; unit + integration tests |
