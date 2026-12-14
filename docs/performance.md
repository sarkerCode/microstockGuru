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

## Not yet measured

- Lighthouse was not run in the build environment; run it against the Vercel
  preview before launch (part of the I7 checklist).
