# Monochrome collection

Vector artwork in the santi020k.com v6 Monochrome style, drawn in Figma and exported as PNG
masters at native size. No image generation was used. `source.json` records the Figma file and
the node behind each master.

- **Arc**: one sheet rising on a shallow curve, a violet glow behind the crest, the prompt tile
  on top, and four column marks with a violet caret.
- **Crosshair**: two hairlines crossing at a violet dot with a faint glow. Phone editions keep
  only the vertical line and leave the upper canvas clear for the clock.
- **Crest**: Arc reshaped as a wide banner and a square cover.

The Figma file uses a `Monochrome` variable collection with Light and Dark modes mapped to the
v4 neutrals (`#f5f5f5`/`#0a0a0a` stage, `#ffffff`/`#141414` sheet, `#161616`/`#dadada` ink) and
the violet stop (`#6319be`/`#b48df7`). The `>_` tile stays `#5a0fdb` in both appearances. The
Mark, Lockup, and Column marks components are shared by every frame.

| Master                                         | Size        |
| ---------------------------------------------- | ----------- |
| `arc-*-desktop.png`, `crosshair-*-desktop.png` | 3840 × 2160 |
| `arc-*-mobile.png`, `crosshair-*-mobile.png`   | 1179 × 2556 |
| `crest-*-wide.png`                             | 2160 × 720  |
| `crest-*-square.png`                           | 1200 × 1200 |

`pnpm run generate:wallpapers` writes the PNG/WEBP display exports to
`packages/theme/assets/wallpapers/monochrome-v1/` and the eight-file WEBP pack (Arc and Crosshair)
`santi020k-monochrome-wallpapers-v1.zip`. The website build runs
`scripts/generate-wallpaper-downloads.mjs` and `scripts/generate-banner-downloads.mjs` for the
per-size downloads. To revise the artwork, edit the Figma frames, export the changed frame at
1x, and give a changed design a new versioned directory instead of replacing these URLs.

The Figma file also holds text banners (LinkedIn, X, wide, square) and 1200 × 630 Open Graph
cards in the same style. They are brand material, not gallery downloads, so they are not
exported here.
