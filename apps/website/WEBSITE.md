# Theme Hub Website

Reference for the theme.santi020k.com hub.

## Stack

- Runtime: Astro with plain HTML, CSS, and JavaScript
- Build: `pnpm run site:build`
- Deploy output: `apps/website/dist/`
- Domain: `https://theme.santi020k.com/`

## Role

This is the only public Santi020k theme website and Cloudflare Pages deployment. Every product lives beneath `theme.santi020k.com`:

- `/vscode/`, `/chrome/`, `/zed/`, and `/codex/` preserve the complete existing product pages.
- `/terminal/` includes the overview, configurator, documentation tree, and generated downloads.
- `/support/` connects bug, theme coverage, and feature reports to the existing GitHub issue forms, with private security reporting and published release links.
- `/raycast/`, `/slack/`, `/jetbrains/`, and `/xcode/` provide focused install and coverage pages.
- Former product subdomains permanently redirect to the matching route through the list in `cloudflare/legacy-website-redirects.csv`.

## Assets

- Shared hub assets live in `apps/website/public/`.
- Product-owned public assets are copied into their route namespace before Astro development and builds by `scripts/sync-consolidated-site-assets.mjs`.
- Terminal downloads continue to be generated from `packages/santi020k-terminal-theme`; the consolidated build publishes them beneath `/terminal/`.

## Mobile navigation

Below 1101px, the shared header opens a full-screen Lumen Dialog as a workspace switchboard.
All twelve product routes are available directly, with categories and a current-product marker.
Home, Gallery, Design, Terminal docs, and Support form a separate exploration strip; appearance lives
inside the panel. The close control stays visible while the content scrolls on short screens.
Desktop retains its theme selector and primary navigation.

The interaction contract shared with the personal-site direction is documented in
[`../../docs/mobile-navigation.md`](../../docs/mobile-navigation.md). Native modal focus,
Escape, scroll restoration, breakpoint cleanup, and Astro route disposal are required.

## Styles and navigation

Gallery previews use `/gallery/?wallpaper=echo` or `/gallery/?banner=pleat`. The address
includes non-default choices for appearance, layout or screen, resolution and format.
For example, `/gallery/?banner=pleat&layout=square&appearance=light` opens the light cover.
Valid links open
the matching modal on arrival or refresh; unknown values leave the gallery usable. Opening
and dismissing a modal replace the current URL while preserving other parameters, the fragment,
and Astro's history state. Browser Back still returns to the previous page. Copy preview link
uses the current origin so local previews remain testable. Native modified card clicks and
the explicit new-tab link continue to use the permanent design page.

Import `apps/website/src/base.css` before the product stylesheet in each Astro page or root
layout. It bundles Lumen, the shared theme tokens and Monochrome styles once across routes.
The Astro build keeps phone parsing separate from the optional phone input UI. Both chunks
load only on pages that need that control. Do not load page CSS from
`main.js`: Vite injects those styles once in development, while Astro replaces the head during
client navigation. Returning to a previously visited page can otherwise leave it unstyled.
Production builds extract those imports, but page-owned styles provide the same ownership in
both modes. Keep legacy product selectors scoped so they cannot rearrange the shared header,
footer, or dialogs. The canonical brand lockup is shared by all three navigation surfaces.

Product pages and guides opt into `.documentation-page` on their main landmark. Shared
`styles/documentation.css` is imported by `PageTransitions.astro`, so direct loads and client
navigation use the same typography, underline tabs, code surfaces, and reading rows.
`ProductAction.astro` composes Lumen ButtonLink and Icon for primary/secondary links, preserving
native downloads and protected external links. Keep native preview colors in their owning
components. Check every product route, all six Terminal guides, the configurator, visual guide,
support page, and wallpaper appearance guide at desktop/mobile widths in light and dark.

`PaletteGrid.astro` owns all explanatory color grids, including the visual guide. Its native
color values are server-rendered from `product-palettes.ts`, so disclosures work without
JavaScript. CSS-token details update after appearance changes and Astro navigation. Build
dependencies include the generated Chrome, Codex, and Zed sources that feed these palettes.

## Maintenance

- Add new products to `src/data/products.js`, then create their route beneath `src/pages/`.
- Keep canonical URLs on `theme.santi020k.com`; legacy subdomains are redirect-only.
- Keep visible focus styles and the dark/light toggle intact.
- Open external web links in a new tab using Lumen’s `newTab` prop, which adds `noopener noreferrer`. Keep product routes, section anchors, and local downloads in the current tab.
- Run `pnpm run generate:og` after changing product positioning or social card copy.
- `src/pages/sitemap.xml.ts` builds the sitemap from the page sources, so new routes need no manual entry. Omit `lastmod` unless it reflects an actual content update; do not use build dates as content timestamps.
- Cloudflare Pages serves `src/pages/404.astro` with a 404 status for unknown addresses. When a public address moves, add its old path to `public/_redirects`.
- Keep `public/llms.txt` in step with the product list and install links.
- Run `pnpm run validate:seo` before shipping metadata or OG asset changes.
- If a new theme surface becomes public, add it to the available theme cards and move any placeholder item out of the coming-soon section.
