<p align="center">
  <a href="https://github.com/santi020k/santi020k-theme/blob/main/README.md">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/santi020k/santi020k-theme/main/docs/assets/readme/workspace-dark.svg">
      <img src="https://raw.githubusercontent.com/santi020k/santi020k-theme/main/docs/assets/readme/workspace-light.svg" alt="Santi020k Theme — Calm contrast. A violet thread through your tools." width="1200" height="220">
    </picture>
  </a>
</p>

<h1 align="center">Tokens and assets</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/@santi020k/theme"><img src="https://img.shields.io/npm/v/@santi020k/theme?style=flat-square&amp;color=6319be" alt="Published npm version"></a>
  <a href="https://github.com/santi020k/santi020k-theme/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-13967e?style=flat-square" alt="License: MIT"></a>
</p>

<p align="center">
  <a href="https://github.com/santi020k/santi020k-theme/blob/main/README.md">Project overview</a> ·
  <a href="https://github.com/santi020k/santi020k-theme/blob/main/packages/theme/package.json">Package manifest</a> ·
  <a href="https://github.com/santi020k/santi020k-theme/blob/main/packages/theme/CHANGELOG.md">Changelog</a> ·
  <a href="#resources">Resources</a>
</p>

<details>
<summary>On this page</summary>

- [Visual direction](#visual-direction)
- [Install](#install)
- [Exports](#exports)
- [Upgrading to v5](#upgrading-to-v5)
- [CSS Tokens](#css-tokens)
- [Typography](#typography)
- [JavaScript](#javascript)
- [Shiki Themes](#shiki-themes)
- [Assets](#assets)
- [Chrome Theme Helpers](#chrome-theme-helpers)
- [Development](#development)
- [Brand Source](#brand-source)
- [License](#license)
- [Resources](#resources)

</details>

Shared Santi020k Theme tokens, assets, metadata, and Chrome color mapping helpers.

Use this package when a website, app, or theme surface needs the public Santi020k visual system: CSS custom properties, Tailwind v4 tokens, package metadata, project assets, or the Chrome manifest color mapping derived from the VS Code palette.

**Website:** [theme.santi020k.com](https://theme.santi020k.com)

**npm:** [npmjs.com/package/@santi020k/theme](https://www.npmjs.com/package/@santi020k/theme)

## Visual direction

The Monochrome direction follows the santi020k.com v6 site: self-hosted Inter Variable, an 84rem grid, large tight headings, neutral surfaces, ink pill actions, and violet as the single accent. Use the [canonical visual guide](https://github.com/santi020k/santi020k-theme/blob/main/docs/brand-guidelines.md) and [live specimens](https://theme.santi020k.com/design/) when composing a new surface.

The wallpaper paths below are relative to `packages/theme/` in the repository. Download individual
wallpapers and collection ZIPs from the [gallery](https://theme.santi020k.com/gallery/).

Sculpted wallpapers live under `assets/wallpapers/sculpted-v2/`: Tide (flowing satin), Dune
(violet landscapes), and Veil (frosted glass), each with light/dark desktop and phone artwork.
PNG and WEBP display exports are available individually; the collection ZIP contains all twelve
WEBP files. Export dimensions are 3840 × 2160 and 1170 × 2532, resized from native raster masters.
See [artwork sources and prompts](../../artwork/sculpted-v2/README.md) for regeneration details.
Earlier Sculpted files under `assets/wallpapers/sculpted/`, their ZIP, and Classic paths remain
available. The gallery features the current edition alongside the Classic collection.

The branded **Signature collection** adds four dark/light desktop and phone compositions
under `assets/wallpapers/signature-v1/`. The Santi020k prompt sits among translucent violet
glass forms. PNG and WEBP exports use the same display dimensions; its separate ZIP contains
four WEBP files. See [Signature artwork sources and prompts](../../artwork/signature-v1/README.md).

**Satin** and **Ceramic** expand Signature with eight more wallpapers under
`assets/wallpapers/signature-v2/`. The current Signature pack includes all twelve WEBP files,
including the original glass set. Both material directions have dark/light desktop and phone
artwork. See [additional artwork sources and prompts](../../artwork/signature-v2/README.md).

The **Minimal collection** adds **Contour**, inspired by the personal website's open canvas
and sculpted corners. Four dark/light desktop and phone scenes keep a small prompt detail on
a quiet matte surface. PNG and WEBP exports live under `assets/wallpapers/minimal-v1/`, with
a separate four-file WEBP pack. These use the same display sizes, resized from native masters.
See [Minimal artwork sources and prompts](../../artwork/minimal-v1/README.md).

The **Monochrome collection** adds **Arc** and **Crosshair** under `assets/wallpapers/monochrome-v1/`,
drawn as vector artwork in the santi020k.com v6 style. Masters are exported at native size;
display sizes are downscaled, never upscaled. See
[Monochrome sources](../../artwork/monochrome-v1/README.md).

**Echo** and **Pleat** extend Monochrome under `assets/wallpapers/monochrome-v2/`.
Their [procedural renderer](../../artwork/monochrome-v2/README.md) also produces matching
wide banners and square covers for the gallery. The second wallpaper ZIP includes both
editions in light and dark.

**Halo** adds four circular compositions under `assets/wallpapers/minimal-v2/`. The second
Minimal pack includes Halo and Contour. See [Halo sources and prompts](../../artwork/minimal-v2/README.md).
The website gives each current design a page with PNG/JPG/WEBP format and quality choices,
three desktop sizes, and two phone sizes. Classic wallpapers remain in the archive at their
existing file URLs.

## Install

```bash
pnpm add @santi020k/theme
```

This package is ESM-only and expects Node `>=22.18.0`.

## Exports

| Export                                           | Use it for                                              |
| ------------------------------------------------ | ------------------------------------------------------- |
| `@santi020k/theme`                               | JS tokens, metadata, asset lookup, Chrome theme helpers |
| `@santi020k/theme/site`                          | Shared website theme and navigation helpers             |
| `@santi020k/theme/site.css`                      | Shared website-ready color and typography variables     |
| `@santi020k/theme/typography.css`                | Shared Inter Variable font import and family variables  |
| `@santi020k/theme/tokens.css`                    | CSS custom properties and Tailwind v4 `@theme` values   |
| `@santi020k/theme/tokens.json`                   | Raw token data                                          |
| `@santi020k/theme/shiki`                         | Typed dark/light and high-contrast Shiki theme exports  |
| `@santi020k/theme/shiki/santi020k-dark.json`     | Shiki-ready dark VS Code theme JSON                     |
| `@santi020k/theme/shiki/santi020k-hc-dark.json`  | Shiki-ready high-contrast dark VS Code theme JSON       |
| `@santi020k/theme/shiki/santi020k-hc-light.json` | Shiki-ready high-contrast light VS Code theme JSON      |
| `@santi020k/theme/shiki/santi020k-light.json`    | Shiki-ready light VS Code theme JSON                    |
| `@santi020k/theme/tailwind`                      | Tailwind-compatible theme object                        |
| `@santi020k/theme/assets/*`                      | Logos, icons, banners, and previews                     |
| `@santi020k/theme/docs/*`                        | Packaged documentation such as brand guidance           |

## Upgrading to v5

The Chrome helper now maps active and inactive tab colors separately. The Terminal palette helper uses
`terminalCursor.foreground` when present and falls back to `editorCursor.foreground`.
See the [v5 upgrade guide](https://github.com/santi020k/santi020k-theme/blob/main/docs/upgrade-v5.md)
for each installation channel.

### Wallpaper imports

The v5 npm package excludes gallery wallpapers. Replace imports under
`@santi020k/theme/assets/wallpapers/` with a direct download link for the size and format you need
or download a collection ZIP.
[Wallpaper gallery](https://theme.santi020k.com/gallery/) · [Collection packs](https://theme.santi020k.com/gallery/#packs)

For a bundled import, save the chosen file to your application's assets and import that file.
For example, save the [Arc wallpaper](https://theme.santi020k.com/gallery/arc/) as
`assets/arc-dark-desktop.webp` next to the module that imports it.

```js
import wallpaperUrl from './assets/arc-dark-desktop.webp'
```

The asset manifest lists packaged files. `getAssets('wallpaper')` returns an empty array, and
`getAsset(oldWallpaperPath)` returns `undefined`. If your app builds a wallpaper picker from the
manifest, use your own list of downloaded files or link to the gallery.

## Migrating to v3

- Import `{ theme }` from `@santi020k/theme/tailwind`; the duplicate `tailwindTheme`
  named export is removed. Update any imports using the former name.
- Import VS Code screenshots from `@santi020k/theme/assets/vscode/previews/preview-<variant>.png`.
  The `.svg` wrappers are removed for `dark`, `light`, `hc-dark`, and `hc-light`.
  Screenshot content and dimensions are unchanged.
- Use `assets/chrome/store/screenshot-incognito.png` instead of the stale `.jpg`
  manifest entry, which did not correspond to a packaged file.

## CSS Tokens

```css
@import '@santi020k/theme/tokens.css';

.panel {
  color: hsl(var(--ink));
  background: hsl(var(--surface));
  border-color: hsl(var(--line));
}
```

The CSS export includes raw HSL custom properties and Tailwind v4 `@theme` mappings. Prefer these tokens over one-off colors when building Santi020k surfaces.

For Santi020k product websites, use the site stylesheet instead. It exposes the same public color language as CSS-ready colors, plus the shared typography variables:

```css
@import '@santi020k/theme/site.css';

.panel {
  color: var(--ink);
  background: var(--surface);
  border-color: var(--line);
}
```

Use `data-santi020k-site="hub"` on the root element for the family hub palette offsets.

## Typography

Inter Variable is the canonical Santi020k web font. Import the typography-only CSS when a project only needs the shared font variables:

```css
@import '@santi020k/theme/typography.css';

html {
  font-family: var(--santi020k-font-sans);
}
```

`typography.css` self-hosts Inter Variable through `@fontsource-variable/inter` (SIL OFL 1.1) and exposes the family stacks. Its bare package `@import` needs a bundler (Vite, Astro, or PostCSS import resolution); plain `<link>` consumers should load Inter themselves and use the variables. Tailwind v4 font mappings remain available through `@santi020k/theme/tokens.css`.

## JavaScript

```js
import { colors, config, getAssets, projects } from '@santi020k/theme'
import { theme } from '@santi020k/theme/tailwind'

const logos = getAssets('logo')
const project = projects.santi020kTheme

console.log(colors, config.colors, theme.colors.brand, logos, project.title)
```

## Shiki Themes

The VS Code theme package generates clean JSON copies for syntax highlighters that cannot read
JSONC comments:

```js
import {
  getSanti020kShikiTheme,
  santi020kShikiThemes,
  santi020kShikiThemeVariants
} from '@santi020k/theme/shiki'

const themes = {
  dark: santi020kShikiThemes.dark,
  hcDark: santi020kShikiThemes.hcDark,
  hcLight: santi020kShikiThemes.hcLight,
  light: santi020kShikiThemes.light
}

const pickerOptions = santi020kShikiThemeVariants.map(variant => ({
  label: getSanti020kShikiTheme(variant).name,
  value: variant
}))
```

Raw JSON imports are available when a tool needs direct theme files:

```js
import darkTheme from '@santi020k/theme/shiki/santi020k-dark.json' with { type: 'json' }
import hcDarkTheme from '@santi020k/theme/shiki/santi020k-hc-dark.json' with { type: 'json' }
import hcLightTheme from '@santi020k/theme/shiki/santi020k-hc-light.json' with { type: 'json' }
import lightTheme from '@santi020k/theme/shiki/santi020k-light.json' with { type: 'json' }
```

Use these exports with Shiki, Astro's `<Code />` component, or other VS Code theme consumers that
expect importable JSON.

## Assets

```js
import logoUrl from '@santi020k/theme/assets/logos/logo-santi020k.webp'
import vscodePreview from '@santi020k/theme/assets/vscode/previews/preview-dark.png'
import projectCover from '@santi020k/theme/assets/projects/santi020k-theme/cover.webp'
```

The asset tree includes:

- `assets/logos`, `assets/favicons`, and `assets/banners`
- `assets/vscode` for extension icons and previews
- `assets/chrome` for Chrome theme icons, images, and store media
- `assets/projects/santi020k-theme` for portfolio-ready cover, logo, and preview media

For package metadata and static copy targets, import `manifest` from the root export.

## Chrome Theme Helpers

The Chrome theme package uses this package to keep Chrome manifests centered on the VS Code palette.

Useful exports include:

- `chromeThemeVariants`
- `chromeThemeVariantManifests`
- `chromeThemeSourceTokenRoles`
- `chromeThemeContrastPairs`
- `createChromeThemeFromVSCodeColors`

Use these helpers instead of duplicating Chrome color mappings in app or package code.

## Development

| Command                                       | What it does                            |
| --------------------------------------------- | --------------------------------------- |
| `pnpm --filter @santi020k/theme run build`    | Syntax-checks the package entry points  |
| `pnpm --filter @santi020k/theme run validate` | Runs the package validation shortcut    |
| `pnpm run validate`                           | Runs the full monorepo validation suite |

## Brand Source

Read the [canonical brand guide](https://github.com/santi020k/santi020k-theme/blob/main/docs/brand-guidelines.md).
The npm package also links to it from `@santi020k/theme/docs/brand-guidelines.md`.

## License

MIT.

## Resources

[Project overview](https://github.com/santi020k/santi020k-theme/blob/main/README.md) · [Contributing](https://github.com/santi020k/santi020k-theme/blob/main/CONTRIBUTING.md) · [License](https://github.com/santi020k/santi020k-theme/blob/main/LICENSE)
