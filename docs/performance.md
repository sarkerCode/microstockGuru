# Performance budgets

Measured from `next build` route output where available; Lighthouse 90+ on the
agreed pages.

| Surface | Budget |
|---|---|
| Landing route JS | ≤ 200 KB gzip |
| Studio chunk | ≤ 350 KB gzip |
| 1024² generation | < 100 ms on a named reference device (manual bench) |
| 4096² export | < 10 s desktop; mobile guarded by canvas-limit detection |
| Peak memory | < 400 MB |

## Current practice

- The studios render to canvas with a draft pass while dragging (D2), and
  export work runs through the queue (B13).
- No image or font is fetched at runtime except bundled fonts; thumbnails are
  inline SVG generated from recipes.
- Run `pnpm build` and compare route output after each large step. Record a
  regression here with the date and the route.

## Lighthouse results (2026-12-14, production preview)

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| `/` | 92 | 100 | 100 | 100 |
| `/studio/pattern` | not measured* | 96 → fixed | 96 | 100 |
| `/gallery` | not measured* | 100 | 100 | 100 |

\* The trace recorder failed with `NO_NAVSTART` in this headless Windows environment;
rerun on a normal machine or in CI before launch.

The only accessibility finding was `target-size` on the palette lock buttons
(20 px, WCAG 2.2 needs 24 px). They are now 24 px.

## Not yet measured

- Lighthouse performance on the studio and gallery pages (trace flake above).
