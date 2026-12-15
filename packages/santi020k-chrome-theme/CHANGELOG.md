# Changelog

## 5.0.1

### Patch Changes

- [#90](https://github.com/santi020k/santi020k-theme/pull/90) [`8904dbe`](https://github.com/santi020k/santi020k-theme/commit/8904dbe82c550a03f43322249bdd3fdf7312f7c8) Thanks [@santi020k](https://github.com/santi020k)! - Soften the dark and light palettes in VS Code and Chrome with charcoal and soft white backgrounds and muted violet accents. Distinguish types, functions and strings with blue, teal and sand. Refresh the editor ports and previews that use these colors. Match the website to the new palette and compare it with 5.0.0 in the live VS Code preview.
- Updated dependencies [[`8904dbe`](https://github.com/santi020k/santi020k-theme/commit/8904dbe82c550a03f43322249bdd3fdf7312f7c8), [`8904dbe`](https://github.com/santi020k/santi020k-theme/commit/8904dbe82c550a03f43322249bdd3fdf7312f7c8)]:
  - @santi020k/theme@5.0.1

## 5.0.0

### Major Changes

- [#87](https://github.com/santi020k/santi020k-theme/pull/87) [`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d) Thanks [@santi020k](https://github.com/santi020k)! - Start the Santi020k theme family at 5.0.0. The themes and shared libraries now share a major version. Each package receives its own feature updates and fixes. Existing theme names and settings stay the same.

### Patch Changes

- [#87](https://github.com/santi020k/santi020k-theme/pull/87) [`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d) Thanks [@santi020k](https://github.com/santi020k)! - Make selected text easier to read in dark, light and high contrast themes, including in diffs and search results. Improve bracket guides, diagnostics, terminal prompts and keyboard focus. Refresh the previews and downloadable presets.
- Updated dependencies [[`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d), [`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d), [`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d), [`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d)]:
  - @santi020k/theme@5.0.0

## 2.1.0

### Minor Changes

- Adopt the v4 Monochrome design, matching the santi020k.com v6 era. Every theme moves its
  interface surfaces, lines, and ink from violet-tinted neutrals to true neutrals (near-black
  night and white/whitesmoke paper), and keeps violet as the single accent for focus, cursor,
  selection, active states, badges, and links. Accent, syntax, and status hues are kept, so code
  keeps its distinctions; comments and other low-chroma ink move to neutral grays. The light VS Code status bar, activity bar, and inactive tab text are now
  neutral.
  
  Breaking for `@santi020k/theme` consumers: shared color tokens are neutral, and `typography`
  switches from Montserrat (Google Fonts, `importUrl`) to self-hosted Inter Variable
  (`source: 'self-hosted'`, no `importUrl`). Load `@santi020k/theme/typography.css` through a bundler to get the font.
  The Montserrat files under `@santi020k/theme/assets/fonts/` are removed; import
  `typography.css` instead.
  
  Migration: no settings change. Reinstall or update each theme; anyone who customized colors with
  `workbench.colorCustomizations` against the old lavender surfaces should review those overrides.

### Patch Changes

- Updated dependencies [`bc882c1`]:
  - @santi020k/theme@4.0.0

## 2.0.7

### Patch Changes

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Refresh package READMEs with the shared theme identity, section navigation, and resource links. Preserve installation instructions and marketplace image URLs, and replace an unavailable Chrome screenshot with the product preview link. Add full-width light and dark banners and a centered badge row to the root, app, and package guides.
- Updated dependencies [[`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af)]:
  - @santi020k/theme@3.0.0

## 2.0.6

### Patch Changes

- Updated dependencies [[`2d8716a`](https://github.com/santi020k/santi020k-theme/commit/2d8716a28fa5a7ef64c24170997af4e7b0bf5368), [`2d8716a`](https://github.com/santi020k/santi020k-theme/commit/2d8716a28fa5a7ef64c24170997af4e7b0bf5368), [`2d8716a`](https://github.com/santi020k/santi020k-theme/commit/2d8716a28fa5a7ef64c24170997af4e7b0bf5368), [`2d8716a`](https://github.com/santi020k/santi020k-theme/commit/2d8716a28fa5a7ef64c24170997af4e7b0bf5368), [`2d8716a`](https://github.com/santi020k/santi020k-theme/commit/2d8716a28fa5a7ef64c24170997af4e7b0bf5368)]:
  - @santi020k/theme@2.0.0

## 2.0.5

### Patch Changes

- [`887c2a5`](https://github.com/santi020k/santi020k-theme/commit/887c2a5e9768084fb8e6fab8c3b9897c4347627b) Thanks [@santi020k](https://github.com/santi020k)! - Removed the New Tab Page background image from the Chrome theme (both dark and light variants) in favor of a solid `ntp_background` color. The bundled PNG background image was a recurring source of "could not decode image" errors in Chrome's theme engine; a solid color background avoids that failure mode entirely while keeping the same violet palette.

- Updated dependencies [[`887c2a5`](https://github.com/santi020k/santi020k-theme/commit/887c2a5e9768084fb8e6fab8c3b9897c4347627b), [`887c2a5`](https://github.com/santi020k/santi020k-theme/commit/887c2a5e9768084fb8e6fab8c3b9897c4347627b)]:
  - @santi020k/theme@1.2.1

## 2.0.4

### Patch Changes

- [#27](https://github.com/santi020k/santi020k-theme/pull/27) [`adfe079`](https://github.com/santi020k/santi020k-theme/commit/adfe0794e6f61021a3a0eec800fd62372f6a8837) Thanks [@santi020k](https://github.com/santi020k)! - Add Chrome Web Store service account authentication for release automation.

- Updated dependencies [[`4c95993`](https://github.com/santi020k/santi020k-theme/commit/4c95993bc291a82c29e9290beb36e69366322478)]:
  - @santi020k/theme@1.1.0

## 2.0.3

### Patch Changes

- [#23](https://github.com/santi020k/santi020k-theme/pull/23) [`38f609a`](https://github.com/santi020k/santi020k-theme/commit/38f609acdf26bb4c2bfc99e92c4b992a2c0c083d) Thanks [@santi020k](https://github.com/santi020k)! - Always regenerate NTP background images in CI before packaging to prevent RGBA PNGs from being bundled. Adds a `sync:ntp-images` script (portable, no Chrome dependency) wired into the release workflow, and a packaging-time guard that fails with a clear error if a PNG is not opaque RGB.

  Tighten the Chrome Web Store package by rasterizing NTP backgrounds as 1920x1080 store-safe RGB PNGs without ancillary chunks, validating that encoding, and shipping only the manifest-referenced image and icons in each variant zip.

- Updated dependencies [[`38f609a`](https://github.com/santi020k/santi020k-theme/commit/38f609acdf26bb4c2bfc99e92c4b992a2c0c083d)]:
  - @santi020k/theme@1.0.2

## 2.0.2

### Patch Changes

- [#21](https://github.com/santi020k/santi020k-theme/pull/21) [`9f0e5e3`](https://github.com/santi020k/santi020k-theme/commit/9f0e5e3a773a797aad6ce2a4acef4fd668b56e7a) Thanks [@santi020k](https://github.com/santi020k)! - Always regenerate NTP background images in CI before packaging to prevent RGBA PNGs from being bundled. Adds a `sync:ntp-images` script (portable, no Chrome dependency) wired into the release workflow, and a packaging-time guard that fails with a clear error if a PNG is not opaque RGB.

- Updated dependencies [[`9f0e5e3`](https://github.com/santi020k/santi020k-theme/commit/9f0e5e3a773a797aad6ce2a4acef4fd668b56e7a)]:
  - @santi020k/theme@1.0.1

## 2.0.1

### Patch Changes

- [#19](https://github.com/santi020k/santi020k-theme/pull/19) [`3baf4b7`](https://github.com/santi020k/santi020k-theme/commit/3baf4b7b0e6e1c00f1c70081df8fa43860d58e5a) Thanks [@santi020k](https://github.com/santi020k)! - Add `generate-store-assets.mjs` to generate Chrome Web Store promotional images for the dark theme variant (promo tile, marquee banner, and three screenshots) from the same HTML-rendered approach used by the light variant. Both themes are now regenerated together via `pnpm run sync:assets`.

- [#19](https://github.com/santi020k/santi020k-theme/pull/19) [`3baf4b7`](https://github.com/santi020k/santi020k-theme/commit/3baf4b7b0e6e1c00f1c70081df8fa43860d58e5a) Thanks [@santi020k](https://github.com/santi020k)! - Fix "could not decode image" error for `theme_ntp_background.png` in both dark and light variants. The PNG was generated as RGBA by `sips`, which Chrome's theme engine cannot decode. Switched to `sharp` to produce an opaque RGB PNG.

## 2.0.0

### Major Changes

- [#15](https://github.com/santi020k/santi020k-theme/pull/15) [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a) Thanks [@santi020k](https://github.com/santi020k)! - Launch the v2 theme-family architecture: move the Chrome theme into the monorepo, add a theme hub for theme.santi020k.com, and move the VS Code theme site metadata to vscode.santi020k.com.

### Patch Changes

- [#15](https://github.com/santi020k/santi020k-theme/pull/15) [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a) Thanks [@santi020k](https://github.com/santi020k)! - Make the Chrome New Tab wallpapers more adaptive across viewport crops by tightening the artwork into a safer central composition.

- [#15](https://github.com/santi020k/santi020k-theme/pull/15) [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a) Thanks [@santi020k](https://github.com/santi020k)! - Refresh the Chrome New Tab wallpapers, strengthen Chrome theme contrast validation, and add an interactive browser preview for dark, light, and incognito states.

- [#15](https://github.com/santi020k/santi020k-theme/pull/15) [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a) Thanks [@santi020k](https://github.com/santi020k)! - Restore full-size Chrome New Tab wallpapers by generating 3840x2160 PNG runtime assets for both dark and light themes, and add validation to prevent undersized wallpaper assets from shipping again.

- [#15](https://github.com/santi020k/santi020k-theme/pull/15) [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a) Thanks [@santi020k](https://github.com/santi020k)! - Fix the VS Code Chrome theme runner for Chrome 137+ by loading dev themes through Chrome DevTools Protocol.

- Updated dependencies [[`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a), [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a), [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a), [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a), [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a), [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a), [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a), [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a), [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a), [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a), [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a)]:
  - @santi020k/theme@0.1.0

## [1.3.3] - 2026-05-08

### Fixed

- Ultimate fix for "could not decode `theme_ntp_background.png`": reduced dark background resolution to **1920×1080** (standard 1080p) and applied `--deleteColorManagementProperties` during `sips` conversion to strip all ICC color profiles, ensuring maximum compatibility with Chrome's image decoder.
- Resolved manifest encoding issues: replaced non-standard characters in `manifest.json` descriptions with plain UTF-8 text to prevent potential parsing errors.

## [1.3.2] - 2026-05-08

### Added

- Added a dedicated light theme icon set (`icons/icon-light*.png` and `icons/icon-light.svg`) matching the dark icon shape with the light theme palette.
- Added the published light theme Chrome Web Store listing to the website install actions, `README.md`, and store publishing docs.

### Changed

- `manifest-light.json` now points to the light icon assets instead of reusing the dark theme icons.

### Fixed

- Fixed incorrect light theme background: `images/theme_ntp_background_light.png` is now correctly generated from the high-quality **1920×1080** `theme_ntp_background_light.webp` source.
- Both dark and light image generation scripts now use `sips` with standardized PNG output settings and a resolution limit (2560px → 1920px).

## [1.3.1] - 2026-05-06

### Fixed

- `theme_ntp_background.png` (dark) was only 256×256 px; Chrome renders it as a tiny centred square on the New Tab page when `ntp_background_repeat` is `no-repeat`.
- Replaced the procedural dark PNG generator with a `sips`-based conversion: the authoritative **3840×2160** `theme_ntp_background.webp` is now re-encoded as PNG so Chrome can load it correctly.
- Replaced the procedural light PNG generator: `images/light.png` (**1920×1080**) is now copied directly to `theme_ntp_background_light.png` as the authoritative light NTP background.
- Both `scripts/generate-ntp-image.mjs` and `scripts/generate-ntp-image-light.mjs` rewritten to use real source assets instead of synthetic generation.

## [1.3.0] - 2026-05-06

### Fixed

- `theme_ntp_background` was referencing `.webp` files that Chrome could not decode; switched both dark and light manifests to use the PNG files produced by the generate scripts
- CI workflow NTP image check updated from `.webp` to `.png` (dark and light)

### Improved

- Added `Accessibility and contrast validation` step to CI workflow (`pnpm run validate:a11y`), ensuring contrast ratios are checked on every push and pull request

## [1.2.0] - 2026-05-01

### Added

- `images/adaptive_assets_diagonal.webp`, `dark.png`, `light.png`, `wallpaper.heic` — adaptive, dark/light mode, and wallpaper assets
- `scripts/generate-ntp-image-light.mjs` — pure Node.js PNG generator for the light NTP background (1920×1080, lavender with terminal prompt motif)
- `manifest-light.json` — Light theme variant with soft lavender palette
- Website: web manifest, sitemap, `robots.txt`, and social meta tags for improved SEO/discoverability

### Changed

- NTP background migrated to a stylized WebP for both dark and light variants
- `package-extension.mjs` updated to package both dark and light variants
- Migrated from npm to pnpm; added `.github/FUNDING.yml`

## [1.1.0] - 2026-05-01

### Added

- Expanded `theme.colors` from 19 to 29 keys, all derived from `santi020k-dark-color-theme.json`:
  - `background_tab` — inactive tab background (`tab.inactiveBackground`, `#0b0712`)
  - `tab_line` — active tab accent line (`tab.activeBorder`, `#752df0`)
  - `tab_background_text_inactive` — inactive tab text in unfocused window (`#8d8896`)
  - `tab_background_text_incognito` / `tab_background_text_incognito_inactive`
  - `frame_incognito` / `frame_incognito_inactive` — darkened frame variants
  - `toolbar_text` — address bar and toolbar label text
- `images/theme_ntp_background.png` — 256×256 vertical gradient (`#110c1d` → `#1c1528`) for the New Tab page
- `scripts/generate-ntp-image.mjs` — pure Node.js PNG generator for the NTP background
- `scripts/sync-from-vscode-theme.mjs` — emits `theme.colors` snippet from the VS Code JSONC source
- `scripts/package-extension.mjs` — cross-platform zip via `archiver`, with dry-run validation and version sync check
- `package.json` with `npm run validate|sync|generate:ntp|package|package:dry`
- `.nvmrc` (Node 20)
- `store/PUBLISHING.md`, `store/listing-en.md`, `store/image-specs.md`
- `PRIVACY.md`

### Changed

- `manifest.json` bumped to `1.1.0`
- CI (`validate.yml`) now runs `npm ci` + package dry-run; adds NTP image presence check

## [1.0.0] - 2026-04-01

### Added

- Initial Chrome theme with 19 color keys covering frame, toolbar, tabs, NTP, and omnibox
- Icons at 16, 48, and 128 px
- `README.md` and `LICENSE`
- GitHub Actions workflow: JSON validity check
