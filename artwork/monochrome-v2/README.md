# Monochrome, second edition

Echo places a violet sun above six overlapping mountain ridges and reflects it on a lake.
Pleat lights a single fold in a curved paper fan. Both designs use the same geometry for light
and dark modes. Each format has its own composition, including a lower focal point on phones.

[The renderer](render.mjs) draws the artwork with deterministic functions of pixel position.
It has no fonts or external artwork dependencies. Echo uses a repeatable noise function for the
ridges and ripples. Pleat renders at twice the output dimensions to smooth the paper edges.

| Master suffix | Width × height | Download                                                  |
| ------------- | -------------- | --------------------------------------------------------- |
| desktop       | 3840 × 2160    | 1920 × 1080, 2560 × 1440, 3840 × 2160 and paired Mac HEIC |
| mobile        | 1179 × 2556    | 1080 × 2340 and 1170 × 2532                               |
| wide          | 2160 × 720     | Profile banner                                            |
| square        | 1200 × 1200    | Square cover                                              |

## Reproduce the collection

Run these commands from the repository root. The appearance steps use macOS ImageIO.

```sh
node artwork/monochrome-v2/render.mjs
node scripts/export-raster-wallpapers.mjs
pnpm run generate:appearance
pnpm run validate:appearance
pnpm run site:build
```

Keep the PNG masters with their source. The site build creates the individual files, smaller
gallery thumbnails, social previews and the banners and covers ZIP. The Monochrome wallpaper
ZIP includes Echo, Pleat, Arc and Crosshair. The first edition remains at its own URL.

Use new slugs and a new versioned directory for different artwork so existing downloads stay stable.
