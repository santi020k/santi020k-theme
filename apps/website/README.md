<p align="center">
  <a href="../../README.md">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="../../docs/assets/readme/workspace-dark.svg">
      <img src="../../docs/assets/readme/workspace-light.svg" alt="Santi020k Theme — Calm contrast. A violet thread through your tools." width="1200">
    </picture>
  </a>
</p>

<h1 align="center">Website</h1>

<p align="center">
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-13967e?style=flat-square" alt="License: MIT"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/built_with-Astro-6319be?style=flat-square" alt="Built With: Astro"></a>
</p>

<p align="center">
  <a href="../../README.md">Project overview</a> ·
  <a href="package.json">Package manifest</a> ·
  <a href="CHANGELOG.md">Changelog</a> ·
  <a href="#resources">Resources</a>
</p>

**On this page:** [Stack](#stack) · [Commands](#commands) · [Maintenance Notes](#maintenance-notes) · [Resources](#resources)

Static Astro site for [theme.santi020k.com](https://theme.santi020k.com), the entry point for the Santi020k Theme family.

The consolidated site serves every theme product route, Terminal documentation, and wallpaper gallery from one canonical origin. Product source modules in `apps/*-website` are composed into this app; they are not separate deployment targets.

## Stack

- Runtime: Astro with plain HTML, CSS, and JavaScript
- Shared tokens and helpers: `@santi020k/theme`
- Source: `src/pages/index.astro`, `src/main.js`, `src/styles.css`; home compositions in `src/styles/home.css`
- Public assets: `public/`
- Build output: `dist/`

## Commands

Run commands from the repository root.

| Command                 | What it does                                 |
| ----------------------- | -------------------------------------------- |
| `pnpm run site:dev`     | Starts the local hub dev server on port 4174 |
| `pnpm run site:build`   | Builds the production site                   |
| `pnpm run site:preview` | Previews the production build on port 4174   |
| `pnpm run validate`     | Runs the full monorepo validation suite      |

## SEO and social previews

- `@santi020k/og` generates the branded 1200 × 630 PNG/SVG cards in
  `../../scripts/generate-og-images.mjs`. Run `pnpm run generate:og` after changing the catalog
  and `pnpm run check:og` to verify committed outputs. The home card repeats the headline chart;
  product and guide pages have specific cards on the palette role of their page; wallpaper detail pages retain artwork-specific previews from the wallpaper generator.
- `src/pages/sitemap.xml.ts` builds `/sitemap.xml` from Astro page sources and the wallpaper
  catalog. It includes canonical trailing-slash routes and all four wallpaper preview images.
  Do not restore a static `public/sitemap.xml`, add query variants, or invent modification dates.
- `pnpm run validate:seo` audits all built routes, canonical URLs, image files, schema types,
  robots directives, and sitemap coverage. Add a route contract to `../../og.audit.config.mjs`
  when adding a page. Terminal documentation also requires structured breadcrumbs matching
  the visible navigation. Run `pnpm run site:build` before the audit.
- Gallery preview query parameters canonicalize to `/gallery/`; permanent design pages each
  have one canonical URL for all download formats and sizes.
- Static checks establish technical readiness. Search Console indexing, search queries,
  click-through rates, and third-party social preview caches require separate live verification.

## Maintenance Notes

- `/gallery/` lists wallpapers first, then banners. It features Echo, Pleat, Arc, Crosshair, Halo, Contour, Glass, Satin, Ceramic, Tide, Dune and Veil. Paired desktop/phone
  cards open a Lumen modal with appearance, device, resolution, and format controls. Each modal
  offers an explicit new-tab link; modified clicks and JavaScript-free links retain native page
  navigation. The modal and permanent page share `WallpaperWorkspace.astro`. Each design has
  one `/gallery/<design>/` page grouping dark/light and desktop/phone variants. Earlier artwork
  joins banners and logos at `/gallery/archive/`. VS Code screenshot cards are
  excluded from both galleries; product previews remain on the VS Code page. Existing file and
  ZIP URLs are unchanged.
- Echo, Pleat, Crest, Studio and Orbit have dedicated banner pages, with separate wide and
  square compositions. The banner generator builds a ZIP with the high-quality WEBP files
  for both layouts in light and dark. Echo and Pleat link to their matching wallpaper pages.
- Wallpaper descriptions, paths, resolutions, and encoding profiles come from
  `../../artwork/wallpaper-catalog.mjs`. The generated sitemap includes every current design
  with its four desktop/phone and light/dark preview images.
- `/gallery/appearance/#downloads` compares both desktop appearances side by side, with collection
  labels, direct paired HEIC downloads, and links to each design. Keep both previews visible in
  either site theme and preserve their full compositions on mobile.
- Development and build preparation generate static resolution/quality downloads from saved raster masters
  with `../../scripts/generate-wallpaper-downloads.mjs`. Run that script before using `astro dev`
  directly. Generated files under `public/downloads/wallpapers-v1/` are ignored by Git, cached by
  source/configuration fingerprint, and included in the deployed build. The primary download
  chooser enhances a complete server-rendered list of native links, which also works without JS.
- Use `thumbnailHref` for gallery cards, related work and the Mac guide. Reserve `previewHref`
  for larger previews, structured data and sitemap images.
- Desktop exports are 1920 × 1080, 2560 × 1440, and 3840 × 2160. Phone exports are 1080 × 2340
  and 1170 × 2532. WEBP has quality 80 and 94 profiles; JPG uses 92; PNG is lossless. Resizing
  generated masters does not create native 4K detail. No SVG export is offered for raster artwork.
- `pnpm run validate:links` checks rendered static pages as well as source references; run a
  site build first so dynamic wallpaper routes and their download files can be verified.

- Keep product links aligned with their canonical routes under `https://theme.santi020k.com/`.
- Load hub styles from Astro layouts/pages so client navigation preserves styles and direct loads
  render correctly without depending on the client script to insert CSS.
- Preserve visible focus styles, external-link safety, and the dark/light toggle.
- Use Lumen `Select` for custom lists and `Combobox` for searchable choices. ESLint rejects
  `NativeSelect` imports and raw selects in app interfaces. Keep the built-in native fallback;
  native popup usage needs an explicit platform requirement rather than a styling shortcut.
- Wallpaper details and gallery dialogs share custom download controls in `WallpaperWorkspace.astro`.
  Desktop and phone have independent resolution lists and remember their choices when switching
  screen type. Verify both enhanced lists and download URLs after changes.
- Each `PaletteGrid.astro` swatch shows a HEX value that copies itself, with RGB and HSL in a keyboard-accessible disclosure. Values read active shared CSS tokens and stay synchronized with appearance changes and page navigation instead of maintaining a second palette.
- Keep preview assets in `public/` aligned with current package screenshots.
- The homepage headline (`PaletteHeadline.astro`) charts the twelve roles from `src/data/palette-roles.ts`. `SplitEditor.astro` renders one file with the published dark and light Shiki themes. On the homepage it also tags each token with its role, so picking a color in the headline marks it in both panes. Every role has to appear in the first ten lines of `homeSample` in `src/data/code-samples.ts`. A chosen color clears once the editor scrolls away. The headline works with a pointer, touch and arrow keys. Without JavaScript both panes still show the full sample.
- The shared opening pairs the product name with its setup actions on the tool's palette role, and `ToolPair.astro` shows the dark and light theme under it. `MonoClosing.astro` ends the page on the same color, and `src/data/product-actions.ts` holds the button in the section bar. Keep previews visible on first paint. The headline's opening print is the only entrance animation; it runs on direct visits and respects reduced motion. The navigation and footer share the same product directory.
- `ToolDirectory.astro` lists every tool on the home page as a stripe in its palette role. Above 64rem the hovered or focused stripe opens into a large preview; below that the stripes stand alone. Each stripe is a link and works without JavaScript.
- `PageTransitions.astro` and `src/utils/route-shared.ts` carry a tool's color, its name, or a wallpaper from one page to the next. Other page changes wipe in menu order from `src/utils/route-motion.ts`. A shared part is named only while it is on screen.
- Previews use `src/components/ThemeCardPreview.astro`: VS Code and Obsidian screenshots, iPhone wallpapers, and flat panels for the other tools. Editor panels take keyword, comment, and italic rules from each port's theme file through `src/utils/port-syntax.ts`. Panel colors come from the published theme files and follow the site appearance. Keep panels free of private data and do not present them as native captures.
- Read [`../../docs/brand-guidelines.md`](../../docs/brand-guidelines.md) before changing copy, color, imagery, or product naming.

For deeper implementation notes, see [`WEBSITE.md`](WEBSITE.md).

## Resources

[Project overview](../../README.md) · [Contributing](../../CONTRIBUTING.md) · [License](../../LICENSE)
