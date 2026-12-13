# ADR-002: Render capability matrix and font strategy

- **Status:** accepted
- **Date:** 2026-12-13

## Context

Canvas can draw effects that SVG cannot reproduce reliably. Illustrator also ignores many SVG filters. Claiming "canvas/SVG parity" without limits would create a false test and broken marketplace exports.

## Decision

Every scene primitive and effect is classified as **vector-safe** or **raster-only**.

| Feature | Canvas | SVG | Policy |
|---|---|---|---|
| Solid fills, paths, circles, groups, transforms | Yes | Yes | Vector-safe |
| Linear/radial gradients | Yes | Yes (`<defs>`) | Vector-safe |
| Opacity | Yes | Yes | Vector-safe |
| Blend modes | Yes | Partial | Only after an Illustrator check; otherwise flatten |
| Text | Yes | Yes, metrics differ | Outline before export |
| Blur | Yes | Not reliable | Raster-only; disabled in SVG with a warning |
| Grain / noise | Yes | Not reliable | Raster-only |
| Shadows | Yes | Not reliable | Raster-only |
| Embedded images | Yes | Not editable | Raster-only |

SVG export contains vector-safe layers only. Raster-only layers are disabled with a visible warning. Parity tests compare vector-safe output only.

## Font strategy

Bundle open-licensed fonts. Canvas `measureText` and SVG text metrics differ. Poster text export offers:

- **Text as text** — editable, font-dependent.
- **Text as outlines** — marketplace-safe, requires font parsing (e.g. opentype.js).

## Consequences

- No test may assert pixel parity for raster-only effects.
- Export UI must explain when an effect is dropped from SVG.
- Font outlining is its own step (K3b), not a hidden subtask.
