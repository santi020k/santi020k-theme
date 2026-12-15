# santi020k-zed-theme

## 5.0.1

### Patch Changes

- [#90](https://github.com/santi020k/santi020k-theme/pull/90) [`8904dbe`](https://github.com/santi020k/santi020k-theme/commit/8904dbe82c550a03f43322249bdd3fdf7312f7c8) Thanks [@santi020k](https://github.com/santi020k)! - Soften the dark and light palettes in VS Code and Chrome with charcoal and soft white backgrounds and muted violet accents. Distinguish types, functions and strings with blue, teal and sand. Refresh the editor ports and previews that use these colors. Match the website to the new palette and compare it with 5.0.0 in the live VS Code preview.

- [#90](https://github.com/santi020k/santi020k-theme/pull/90) [`8904dbe`](https://github.com/santi020k/santi020k-theme/commit/8904dbe82c550a03f43322249bdd3fdf7312f7c8) Thanks [@santi020k](https://github.com/santi020k)! - Bring charcoal and soft white backgrounds to Codex, JetBrains, Raycast, Slack and the terminal. Soften Starship prompts and diagnostic colors across editors. Refresh the app previews, Obsidian screenshots and downloadable presets.

## 5.0.0

### Major Changes

- [#87](https://github.com/santi020k/santi020k-theme/pull/87) [`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d) Thanks [@santi020k](https://github.com/santi020k)! - Start the Santi020k theme family at 5.0.0. The themes and shared libraries now share a major version. Each package receives its own feature updates and fixes. Existing theme names and settings stay the same.

### Patch Changes

- [#87](https://github.com/santi020k/santi020k-theme/pull/87) [`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d) Thanks [@santi020k](https://github.com/santi020k)! - Make selected text easier to read in dark, light and high contrast themes, including in diffs and search results. Improve bracket guides, diagnostics, terminal prompts and keyboard focus. Refresh the previews and downloadable presets.

## 1.1.0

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

## 1.0.1

### Patch Changes

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Refresh package READMEs with the shared theme identity, section navigation, and resource links. Preserve installation instructions and marketplace image URLs, and replace an unavailable Chrome screenshot with the product preview link. Add full-width light and dark banners and a centered badge row to the root, app, and package guides.

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Adopt the Sculpted visual direction from the personal website v4: medium-weight Montserrat typography, a shared 72rem grid, solid surfaces, neutral primary controls, and visible violet focus. Add a live visual guide and align product pages and terminal documentation while preserving their interactions.
  
  Add Fold, Orbit, and Monolith wallpapers in paired light/dark desktop/mobile formats, with a separate Sculpted download archive and gallery filters. Keep Classic wallpaper paths and downloads available. Refresh paired VS Code button and focus colors and regenerate derived themes.
  
  Migration: v3 changes the visual treatment of editor primary actions and focus indicators; syntax and installed theme variant names remain available. Websites adopt the Sculpted layout and typography. Classic wallpaper URLs and downloads remain available alongside the new collection. Shared-package consumers must replace the removed `tailwindTheme` export with `theme` and VS Code `.svg` screenshot imports with the corresponding `.png` paths, as documented in the compatibility cleanup changeset.
  
  Keep the Fira Code monospace stack consistent across CSS, JSON, JavaScript, and Tailwind exports.

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Polish native theme validation and shared appearance behavior for the next release. Improve Xcode syntax readability on selected and current lines, remove an unsupported Zed property, and extend contrast regression checks. Fix system appearance synchronization, storage-denied initialization, and high-contrast CSS generation; consolidate website appearance startup and correct build ordering and cache inputs across product modules. Correct preview JSON types and handle settings clipboard success and denied access safely.

## 1.0.0

### Major Changes

- [`887c2a5`](https://github.com/santi020k/santi020k-theme/commit/887c2a5e9768084fb8e6fab8c3b9897c4347627b) Thanks [@santi020k](https://github.com/santi020k)! - Add a generated Zed theme package with dark and light variants derived from the existing VS Code palette, plus workspace build and validation scripts for maintaining it alongside the other Santi020k theme surfaces.
