# @santi020k/theme

## 5.0.1

### Patch Changes

- [#90](https://github.com/santi020k/santi020k-theme/pull/90) [`8904dbe`](https://github.com/santi020k/santi020k-theme/commit/8904dbe82c550a03f43322249bdd3fdf7312f7c8) Thanks [@santi020k](https://github.com/santi020k)! - Soften the dark and light palettes in VS Code and Chrome with charcoal and soft white backgrounds and muted violet accents. Distinguish types, functions and strings with blue, teal and sand. Refresh the editor ports and previews that use these colors. Match the website to the new palette and compare it with 5.0.0 in the live VS Code preview.

- [#90](https://github.com/santi020k/santi020k-theme/pull/90) [`8904dbe`](https://github.com/santi020k/santi020k-theme/commit/8904dbe82c550a03f43322249bdd3fdf7312f7c8) Thanks [@santi020k](https://github.com/santi020k)! - Bring charcoal and soft white backgrounds to Codex, JetBrains, Raycast, Slack and the terminal. Soften Starship prompts and diagnostic colors across editors. Refresh the app previews, Obsidian screenshots and downloadable presets.
- Updated dependencies [[`8904dbe`](https://github.com/santi020k/santi020k-theme/commit/8904dbe82c550a03f43322249bdd3fdf7312f7c8)]:
  - @santi020k/theme-core@5.0.1

## 5.0.0

### Major Changes

- [#87](https://github.com/santi020k/santi020k-theme/pull/87) [`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d) Thanks [@santi020k](https://github.com/santi020k)! - Start the Santi020k theme family at 5.0.0. The themes and shared libraries now share a major version. Each package receives its own feature updates and fixes. Existing theme names and settings stay the same.

- [#87](https://github.com/santi020k/santi020k-theme/pull/87) [`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d) Thanks [@santi020k](https://github.com/santi020k)! - Move gallery wallpaper downloads out of the npm package to reduce install size. Replace imports from assets/wallpapers with a downloaded local file or a gallery download URL. The shared asset manifest now lists package files, and the gallery keeps its current and Classic downloads.

### Patch Changes

- [#87](https://github.com/santi020k/santi020k-theme/pull/87) [`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d) Thanks [@santi020k](https://github.com/santi020k)! - Use a white terminal prompt and cursor in the dark wordmark across the SVG, PNG, and WebP downloads.

- [#87](https://github.com/santi020k/santi020k-theme/pull/87) [`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d) Thanks [@santi020k](https://github.com/santi020k)! - Make selected text easier to read in dark, light and high contrast themes, including in diffs and search results. Improve bracket guides, diagnostics, terminal prompts and keyboard focus. Refresh the previews and downloadable presets.
- Updated dependencies [[`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d)]:
  - @santi020k/theme-core@5.0.0

## 4.1.0

### Minor Changes

- Add the Monochrome artwork collection: Arc and Crosshair wallpapers and the Crest banner and cover, in light and dark, drawn as vector artwork in the santi020k.com v6 style. Masters are native size, display sizes are never upscaled, and the gallery credits them as vector artwork rather than AI-generated. The gallery, theme package assets, macOS appearance downloads, and a new Monochrome WEBP pack include them; existing downloads keep their URLs.

## 4.0.0

### Major Changes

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
  - @santi020k/theme-core@4.0.0

## 3.0.0

### Major Changes

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Remove unused compatibility aliases and redundant screenshot wrappers for v3. The Tailwind entry point exports only `theme`; replace imports of `tailwindTheme` with `theme`. VS Code previews are lossless PNGs; replace `.svg` screenshot imports with the corresponding `.png` paths. Remove the stale Chrome incognito JPG manifest entry in favor of the existing PNG.
  
  Repository scripts use `site:dev` instead of the removed `sites:dev` alias. Internal contrast tooling uses `scripts/lib/color-contrast.mjs` directly. Add asset manifest integrity checks and remove the duplicate-export lint exemption.

### Minor Changes

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Adopt the Sculpted visual direction from the personal website v4: medium-weight Montserrat typography, a shared 72rem grid, solid surfaces, neutral primary controls, and visible violet focus. Add a live visual guide and align product pages and terminal documentation while preserving their interactions.
  
  Add Fold, Orbit, and Monolith wallpapers in paired light/dark desktop/mobile formats, with a separate Sculpted download archive and gallery filters. Keep Classic wallpaper paths and downloads available. Refresh paired VS Code button and focus colors and regenerate derived themes.
  
  Migration: v3 changes the visual treatment of editor primary actions and focus indicators; syntax and installed theme variant names remain available. Websites adopt the Sculpted layout and typography. Classic wallpaper URLs and downloads remain available alongside the new collection. Shared-package consumers must replace the removed `tailwindTheme` export with `theme` and VS Code `.svg` screenshot imports with the corresponding `.png` paths, as documented in the compatibility cleanup changeset.
  
  Keep the Fira Code monospace stack consistent across CSS, JSON, JavaScript, and Tailwind exports.

### Patch Changes

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Replace cluttered VS Code screenshots with matching real captures of all four theme modes. Use a readable TypeScript sample, a compact Explorer, and lossless PNG masters without repeated occurrence highlights or clipped code. Preserve native image proportions and synchronize website, shared-package, and marketplace previews.

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Refresh package READMEs with the shared theme identity, section navigation, and resource links. Preserve installation instructions and marketplace image URLs, and replace an unavailable Chrome screenshot with the product preview link. Add full-width light and dark banners and a centered badge row to the root, app, and package guides.

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Add the Minimal wallpaper collection with Contour artwork inspired by the personal website's
  quiet canvas and sculpted corners. Include dark and light desktop and phone compositions,
  PNG and WEBP downloads, a dedicated gallery filter, and a compact WEBP pack.

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Replace synthetic VS Code previews with real editor screenshots in dark, light, and both high-contrast modes. Synchronize previews from canonical captures and preserve existing PNG preview URLs. SVG wrappers are removed in v3; replace their imports with the corresponding PNG paths as described in the migration notes.

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Expand the Signature wallpaper collection with Satin and Ceramic: eight additional branded
  dark/light desktop and phone compositions. Add PNG/WEBP downloads and a complete twelve-image
  Signature WEBP pack while preserving the original glass artwork and every earlier download.

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Replace the featured Sculpted wallpapers with Tide, Dune, and Veil: tactile satin, violet
  landscapes, and frosted glass in light and dark desktop and phone editions. Include PNG and
  WEBP downloads, a compact WEBP collection archive, and reproducible exports from saved
  raster masters. Keep all previous wallpaper files and download archives available.

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Polish native theme validation and shared appearance behavior for the next release. Improve Xcode syntax readability on selected and current lines, remove an unsupported Zed property, and extend contrast regression checks. Fix system appearance synchronization, storage-denied initialization, and high-contrast CSS generation; consolidate website appearance startup and correct build ordering and cache inputs across product modules. Correct preview JSON types and handle settings clipboard success and denied access safely.

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Add the Signature wallpaper collection with the Santi020k terminal mark and violet glass
  artwork. Include dark and light desktop and phone compositions, individual PNG and WEBP
  downloads, and a separate compact WEBP pack. Preserve existing wallpaper collections and URLs.

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Add Halo to the Minimal wallpaper collection and curate the gallery around eight current
  designs. Preserve earlier wallpapers in a Classic archive with existing downloads intact.
  
  Give each current design a descriptive page with four artwork variants, related designs,
  canonical metadata, image structured data, and sitemap entries. Offer PNG, JPG, and WEBP
  downloads at desktop and phone sizes, including smaller-file and high-quality WEBP options.
  Generate additional static downloads from saved masters during site preparation without
  requiring an image API or runtime service.
- Updated dependencies [[`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af)]:
  - @santi020k/theme-core@3.0.0

## 2.0.1

### Patch Changes

- [#59](https://github.com/santi020k/santi020k-theme/pull/59) [`4ee3419`](https://github.com/santi020k/santi020k-theme/commit/4ee341923c7812b2dd7a557977d9bae213edb649) Thanks [@santi020k](https://github.com/santi020k)! - Publish the shared theme packages through npm Trusted Publishing with GitHub Actions OIDC instead of a long-lived npm token.
- Updated dependencies [[`4ee3419`](https://github.com/santi020k/santi020k-theme/commit/4ee341923c7812b2dd7a557977d9bae213edb649)]:
  - @santi020k/theme-core@2.0.1

## 2.0.0

### Major Changes

- [#55](https://github.com/santi020k/santi020k-theme/pull/55) [`2d8716a`](https://github.com/santi020k/santi020k-theme/commit/2d8716a28fa5a7ef64c24170997af4e7b0bf5368) Thanks [@santi020k](https://github.com/santi020k)! - Consolidate every public theme page and the complete Terminal documentation under theme.santi020k.com, add shared global and contextual navigation with a theme selector, polish every page family, introduce a compact family-wide footer, and update shared site URLs for the new route-based architecture.
  
  Breaking change: `SiteUrls` now requires `raycast`, `slack`, `jetbrains`, and `xcode` URLs. Consumers that construct `SiteUrls` values must add those fields. Existing product URLs now resolve to routes under `https://theme.santi020k.com/` instead of separate product domains.

### Minor Changes

- [#55](https://github.com/santi020k/santi020k-theme/pull/55) [`2d8716a`](https://github.com/santi020k/santi020k-theme/commit/2d8716a28fa5a7ef64c24170997af4e7b0bf5368) Thanks [@santi020k](https://github.com/santi020k)! - Add the coordinated Signal flow wallpaper collection in light and dark, with desktop and mobile sizes in the shared asset library and gallery downloads.

### Patch Changes

- [#55](https://github.com/santi020k/santi020k-theme/pull/55) [`2d8716a`](https://github.com/santi020k/santi020k-theme/commit/2d8716a28fa5a7ef64c24170997af4e7b0bf5368) Thanks [@santi020k](https://github.com/santi020k)! - Align the theme-family project logo, website favicon, and app icon with the current Santi020k
  brand mark.

- [#55](https://github.com/santi020k/santi020k-theme/pull/55) [`2d8716a`](https://github.com/santi020k/santi020k-theme/commit/2d8716a28fa5a7ef64c24170997af4e7b0bf5368) Thanks [@santi020k](https://github.com/santi020k)! - Document the shared dark and light palette in HEX, RGB, and HSL with semantic usage guidance.

- [#55](https://github.com/santi020k/santi020k-theme/pull/55) [`2d8716a`](https://github.com/santi020k/santi020k-theme/commit/2d8716a28fa5a7ef64c24170997af4e7b0bf5368) Thanks [@santi020k](https://github.com/santi020k)! - Standardize the theme-family website content width and responsive page gutters through shared site layout tokens.
- Updated dependencies [[`2d8716a`](https://github.com/santi020k/santi020k-theme/commit/2d8716a28fa5a7ef64c24170997af4e7b0bf5368)]:
  - @santi020k/theme-core@2.0.0

## 1.3.0

### Minor Changes

- Add Santi020k dark and light Codex presets, their copy-ready product page, and shared Codex site URL.

## 1.2.1

### Patch Changes

- [`887c2a5`](https://github.com/santi020k/santi020k-theme/commit/887c2a5e9768084fb8e6fab8c3b9897c4347627b) Thanks [@santi020k](https://github.com/santi020k)! - Removed the New Tab Page background image from the Chrome theme (both dark and light variants) in favor of a solid `ntp_background` color. The bundled PNG background image was a recurring source of "could not decode image" errors in Chrome's theme engine; a solid color background avoids that failure mode entirely while keeping the same violet palette.

- [`887c2a5`](https://github.com/santi020k/santi020k-theme/commit/887c2a5e9768084fb8e6fab8c3b9897c4347627b) Thanks [@santi020k](https://github.com/santi020k)! - Add Lumen-compatible semantic color channels while preserving the sites' exact colors through namespaced aliases.

## 1.2.0

### Minor Changes

- [#28](https://github.com/santi020k/santi020k-theme/pull/28) [`e74d8bb`](https://github.com/santi020k/santi020k-theme/commit/e74d8bbaeb84a589dfb1ef08d749a66559d1a116) Thanks [@santi020k](https://github.com/santi020k)! - Add shared production and development URL maps so navigation between theme-family websites stays on local servers during development while deployed builds continue using public domains.

### Patch Changes

- [#28](https://github.com/santi020k/santi020k-theme/pull/28) [`e74d8bb`](https://github.com/santi020k/santi020k-theme/commit/e74d8bbaeb84a589dfb1ef08d749a66559d1a116) Thanks [@santi020k](https://github.com/santi020k)! - Fix the theme hub light palette so switching between light and dark mode updates the full page instead of only a few controls.

- Updated dependencies [[`e74d8bb`](https://github.com/santi020k/santi020k-theme/commit/e74d8bbaeb84a589dfb1ef08d749a66559d1a116)]:
  - @santi020k/theme-core@1.2.0

## 1.1.0

### Minor Changes

- [#25](https://github.com/santi020k/santi020k-theme/pull/25) [`4c95993`](https://github.com/santi020k/santi020k-theme/commit/4c95993bc291a82c29e9290beb36e69366322478) Thanks [@santi020k](https://github.com/santi020k)! - Export Shiki-ready dark, light, and high-contrast VS Code themes from the public theme package,
  including typed `@santi020k/theme/shiki` helpers and raw JSON imports.

## 1.0.2

### Patch Changes

- [#23](https://github.com/santi020k/santi020k-theme/pull/23) [`38f609a`](https://github.com/santi020k/santi020k-theme/commit/38f609acdf26bb4c2bfc99e92c4b992a2c0c083d) Thanks [@santi020k](https://github.com/santi020k)! - Refresh the VS Code theme preview images with richer editor mockups and add a repeatable generator for the rendered assets.

## 1.0.1

### Patch Changes

- [#21](https://github.com/santi020k/santi020k-theme/pull/21) [`9f0e5e3`](https://github.com/santi020k/santi020k-theme/commit/9f0e5e3a773a797aad6ce2a4acef4fd668b56e7a) Thanks [@santi020k](https://github.com/santi020k)! - Refresh the VS Code theme preview images with richer editor mockups and add a repeatable generator for the rendered assets.

## 1.0.0

### Minor Changes

- [#15](https://github.com/santi020k/santi020k-theme/pull/15) [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a) Thanks [@santi020k](https://github.com/santi020k)! - Center the Chrome theme release on shared Santi020k theme tokens, add manifest drift validation, and publish the Chrome package as 2.0.0.

- [#15](https://github.com/santi020k/santi020k-theme/pull/15) [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a) Thanks [@santi020k](https://github.com/santi020k)! - Add scoped Santi020k theme token and asset packages for reuse across projects.

- [#15](https://github.com/santi020k/santi020k-theme/pull/15) [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a) Thanks [@santi020k](https://github.com/santi020k)! - Add portfolio-ready Santi020k Theme project assets and typed project metadata for website consumers.

### Patch Changes

- [#15](https://github.com/santi020k/santi020k-theme/pull/15) [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a) Thanks [@santi020k](https://github.com/santi020k)! - Add npm deployment automation for the shared theme libraries.

- [#15](https://github.com/santi020k/santi020k-theme/pull/15) [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a) Thanks [@santi020k](https://github.com/santi020k)! - Improve package and website README documentation across the theme monorepo.

- [#15](https://github.com/santi020k/santi020k-theme/pull/15) [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a) Thanks [@santi020k](https://github.com/santi020k)! - Refresh shared theme assets with cleaner Santi020k project artwork, dark Chrome store media, and a flat VS Code extension icon.

- [#15](https://github.com/santi020k/santi020k-theme/pull/15) [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a) Thanks [@santi020k](https://github.com/santi020k)! - Refresh the Chrome New Tab wallpapers, strengthen Chrome theme contrast validation, and add an interactive browser preview for dark, light, and incognito states.

- [#15](https://github.com/santi020k/santi020k-theme/pull/15) [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a) Thanks [@santi020k](https://github.com/santi020k)! - Restore full-size Chrome New Tab wallpapers by generating 3840x2160 PNG runtime assets for both dark and light themes, and add validation to prevent undersized wallpaper assets from shipping again.

- [#15](https://github.com/santi020k/santi020k-theme/pull/15) [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a) Thanks [@santi020k](https://github.com/santi020k)! - Promote the theme hub as the npm package website and surface package links in the public docs.

- [#15](https://github.com/santi020k/santi020k-theme/pull/15) [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a) Thanks [@santi020k](https://github.com/santi020k)! - Expose shared Montserrat typography tokens from `@santi020k/theme`.

- [#15](https://github.com/santi020k/santi020k-theme/pull/15) [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a) Thanks [@santi020k](https://github.com/santi020k)! - Add shared website CSS tokens and site helper exports so Santi020k product sites can consume the public theme package directly.

- Updated dependencies [[`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a), [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a), [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a), [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a), [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a), [`791ceee`](https://github.com/santi020k/santi020k-theme/commit/791ceee1676bd7f635057f66ec15251f98c2d68a)]:
  - @santi020k/theme-core@0.1.0
