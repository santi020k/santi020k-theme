# Santi020k Theme Brand Guidelines

**Canonical source of truth.** Last updated: December 2026 (v5 Monochrome). Owner: Santiago Molina, `@santi020k`.

Use this guide for every Santi020k theme-family surface:

- VS Code extension: `packages/santi020k-theme`
- Chrome theme: `packages/santi020k-chrome-theme`
- Codex theme: `packages/santi020k-codex-theme`
- Terminal theme: `packages/santi020k-terminal-theme`
- Raycast theme: `packages/santi020k-raycast-theme`
- Slack theme: `packages/santi020k-slack-theme`
- JetBrains theme: `packages/santi020k-jetbrains-theme`
- iPhone setup: existing Halo/Contour portrait artwork, delivered as paired wallpapers and native icon-tint guidance; no system-wide recoloring claims
- Obsidian theme: `packages/santi020k-obsidian-theme`, derived from canonical VS Code colors, preserving native mobile layout
- Neovim theme: `packages/santi020k-neovim-theme`, generated native syntax, Tree-sitter and LSP groups
- Xcode theme: `packages/santi020k-xcode-theme`
- Shared token and asset packages: `packages/theme`, `packages/theme-core`
- Consolidated website: `apps/website`, with product page source modules retained in the existing `apps/*-website` directories during migration
- Store listings, screenshots, release copy, Open Graph images, and AI agent guidance

When brand direction, tokens, assets, product copy, or visual rules change, update this document first, then update implementation files from it.

## Brand Essence

Santi020k Theme is a quiet, monochrome theme family with a single violet accent, built for long technical sessions. It should feel focused, polished, and resilient rather than loud or decorative.

Core promise:

> Ink and paper for the interface, violet for what has your attention, consistent across every developer surface.

Personality:

- **Calm:** avoid visual noise, unnecessary glow, and shouty contrast outside high-contrast variants.
- **Technical:** speak to developers directly; assume they understand editor, browser, and workflow language.
- **Precise:** use exact variant names, package names, domains, and install targets.
- **Human:** copy can be warm and personal, but never inflated or corporate.

## Naming

Use these names exactly unless a platform forces a different casing:

| Surface           | Brand name                             |
| ----------------- | -------------------------------------- |
| Family            | `Santi020k Theme`                      |
| VS Code extension | `santi020k-theme` or `Santi020k Theme` |
| Chrome package    | `santi020k-chrome-theme`               |
| Raycast package   | `santi020k-raycast-theme`              |
| Slack package     | `santi020k-slack-theme`                |
| JetBrains package | `santi020k-jetbrains-theme`            |
| Xcode package     | `santi020k-xcode-theme`                |
| Shared package    | `@santi020k/theme`                     |
| Shared helpers    | `@santi020k/theme-core`                |
| Theme hub         | `theme.santi020k.com`                  |
| VS Code page      | `theme.santi020k.com/vscode/`          |
| Chrome page       | `theme.santi020k.com/chrome/`          |
| Codex page        | `theme.santi020k.com/codex/`           |
| Terminal page     | `theme.santi020k.com/terminal/`        |
| Zed page          | `theme.santi020k.com/zed/`             |
| Raycast page      | `theme.santi020k.com/raycast/`         |
| Slack page        | `theme.santi020k.com/slack/`           |
| JetBrains page    | `theme.santi020k.com/jetbrains/`       |
| Xcode page        | `theme.santi020k.com/xcode/`           |

Theme variant names stay lowercase in VS Code UI contexts:

- `santi020k dark`
- `santi020k light`
- `santi020k hc dark`
- `santi020k hc light`
- bold and italic variants append `bold` or `italic`

## Visual Identity

The standard palettes pair soft gray text with charcoal, or graphite with soft white. Muted
violet marks focus, the cursor, selections, active states, badges, links and the period on poster
titles. Keep the brand mark in its original violet. Use stronger ink for headings, teal for
functions, blue for types and sand for strings. Preserve the distinct high-contrast variants.

Non-negotiables:

- Keep workbench, browser, and app chrome surfaces, lines, and ink neutral (no violet tint).
- Keep violet for accent roles only; do not reintroduce tinted lavender or indigo surfaces.
- Keep dark, light, high-contrast, bold, and italic variants in the same color language.
- Use semantic tokens and shared sources before adding one-off colors.
- Favor calm separation and readable hierarchy over decorative gradients or glow.
- Keep Chrome and website previews aligned with the VS Code palette.

### Brand mark

Parallel is the white terminal prompt (`>_`) on a solid violet rounded square. The cursor’s
inner edge follows the chevron’s lower arm at the same 7 by 6 slope. The full-size drawing
aligns the start of the cursor’s flat top with the tip of the chevron. The small drawing
opens the gap so both shapes stay distinct at 16 pixels.

Use the SVG sources in `packages/theme/assets/` for every theme-family surface.

- `logos/logo-square.svg` supplies app icons, Marketplace icons, project marks and sharing cards.
- `favicons/favicon.svg` supplies browser tabs and the 16 and 32 pixel favicon exports.
- `logos/logo-santi020k.svg` and `logos/logo-santi020k-dark.svg` pair the full-size mark with
  outlined lowercase Inter lettering and a violet period. Both use a white prompt on violet.

The website uses system colors when forced colors are active. Product artwork belongs in
screenshots and promotional compositions. Keep the original compositions in published
wallpaper editions and use Parallel for new brand work.

After a change to the master artwork, regenerate the derived files in order.

1. Run `pnpm --filter santi020k-chrome-theme run sync:store-assets:dark` and its
   `sync:store-assets:light` counterpart to refresh Chrome listing graphics.
2. Run `pnpm run generate:brand-assets` to rebuild PNG and WebP downloads, icons and Chrome previews.
3. Run `pnpm run generate:vscode-previews` and `pnpm run generate:og:force` for the portrait
   and sharing cards. Keep the inline mark in `docs/assets/readme/` in sync.

The full validation gate runs `pnpm run check:brand-assets` to reject drift.

## Color System

The VS Code theme files are the practical palette authority:

- `packages/santi020k-theme/themes/santi020k-dark-color-theme.json`
- `packages/santi020k-theme/themes/santi020k-light-color-theme.json`
- high-contrast generated variants and shared mappings derived from the same token language

Core palette language:

| Role           | Dark direction                                                          | Light direction                                         |
| -------------- | ----------------------------------------------------------------------- | ------------------------------------------------------- |
| Canvas         | charcoal (`#141414`)                                                    | soft white (`#fafafa`)                                  |
| Surfaces       | layered neutral grays with 22% lightness for lines                      | light neutral stages with 87% lines                     |
| Brand accent   | violet, only for focus, cursor, selection, active, badges, and links    | muted violet for the same accent roles                  |
| Syntax support | muted semantic hues for strings, numbers, errors, warnings, and success | stronger semantic hues where light contrast requires it |
| High contrast  | same family with stronger borders and clearer separation                | white canvas, black structure, saturated accents        |

Current known anchor colors from package and website docs:

| Token purpose                    | Example colors                             |
| -------------------------------- | ------------------------------------------ |
| Dark canvas                      | `#141414`                                  |
| Dark accent                      | `#b39ae6`, `#bda2f3`                       |
| Light canvas                     | `#fafafa`                                  |
| Light accent                     | `#6b469e`, `#66429a`                       |
| High-contrast dark border/accent | `#602cba`, `#60c8e0`, `#ffc060`, `#ff7070` |

### Color format reference

Use this semantic palette for shared brand UI, documentation, marketing assets, and new platform
ports. The VS Code theme JSON remains the authority for the complete workbench and syntax palette;
these tables document the reusable core colors exposed by `packages/theme/site.css`.

#### Dark palette

| Role and default usage             | Shared CSS token        | HEX       | RGB                | HSL                |
| ---------------------------------- | ----------------------- | --------- | ------------------ | ------------------ |
| Canvas — page or editor base       | `--theme-bg`            | `#141414` | `rgb(20 20 20)`    | `hsl(0 0% 8%)`     |
| Surface — cards and primary panels | `--site-surface`        | `#1e1e1e` | `rgb(30 30 30)`    | `hsl(0 0% 12%)`    |
| Surface muted — quiet regions      | `--site-surface-muted`  | `#242424` | `rgb(36 36 36)`    | `hsl(0 0% 14%)`    |
| Surface strong — raised regions    | `--site-surface-strong` | `#2c2c2c` | `rgb(44 44 44)`    | `hsl(0 0% 17%)`    |
| Line — borders and dividers        | `--site-line`           | `#383838` | `rgb(56 56 56)`    | `hsl(0 0% 22%)`    |
| Heading — titles and headings      | `--site-heading`        | `#e4e4e4` | `rgb(228 228 228)` | `hsl(0 0% 89%)`    |
| Ink — primary text                 | `--site-ink`            | `#c8c8c8` | `rgb(200 200 200)` | `hsl(0 0% 78%)`    |
| Ink soft — supporting text         | `--site-ink-soft`       | `#afafaf` | `rgb(175 175 175)` | `hsl(0 0% 69%)`    |
| Ink muted — metadata               | `--site-ink-muted`      | `#999999` | `rgb(153 153 153)` | `hsl(0 0% 60%)`    |
| Brand — links and focus            | `--site-brand`          | `#b39ae6` | `rgb(179 154 230)` | `hsl(260 60% 75%)` |
| Brand solid — primary controls     | `--site-brand-solid`    | `#69479f` | `rgb(105 71 159)`  | `hsl(263 38% 45%)` |
| Brand hover — active controls      | `--site-brand-hover`    | `#7555ab` | `rgb(117 85 171)`  | `hsl(262 34% 50%)` |
| Accent — secondary highlights      | `--site-accent`         | `#bda2f3` | `rgb(189 162 243)` | `hsl(260 77% 79%)` |
| Success — positive status          | `--site-success`        | `#88b69d` | `rgb(136 182 157)` | `hsl(147 24% 62%)` |
| Warning — caution status           | `--site-warning`        | `#d3ad73` | `rgb(211 173 115)` | `hsl(36 52% 64%)`  |
| Danger — error status              | `--site-danger`         | `#de8985` | `rgb(222 137 133)` | `hsl(3 57% 70%)`   |

#### Light palette

| Role and default usage             | Shared CSS token        | HEX       | RGB                | HSL                |
| ---------------------------------- | ----------------------- | --------- | ------------------ | ------------------ |
| Canvas — page or editor base       | `--theme-bg`            | `#fafafa` | `rgb(250 250 250)` | `hsl(0 0% 98%)`    |
| Surface — cards and primary panels | `--site-surface`        | `#f1f1f1` | `rgb(241 241 241)` | `hsl(0 0% 95%)`    |
| Surface muted — quiet regions      | `--site-surface-muted`  | `#ebebeb` | `rgb(235 235 235)` | `hsl(0 0% 92%)`    |
| Surface strong — raised regions    | `--site-surface-strong` | `#e7e7e7` | `rgb(231 231 231)` | `hsl(0 0% 91%)`    |
| Line — borders and dividers        | `--site-line`           | `#dedede` | `rgb(222 222 222)` | `hsl(0 0% 87%)`    |
| Heading — titles and headings      | `--site-heading`        | `#242424` | `rgb(36 36 36)`    | `hsl(0 0% 14%)`    |
| Ink — primary text                 | `--site-ink`            | `#373737` | `rgb(55 55 55)`    | `hsl(0 0% 22%)`    |
| Ink soft — supporting text         | `--site-ink-soft`       | `#515151` | `rgb(81 81 81)`    | `hsl(0 0% 32%)`    |
| Ink muted — metadata               | `--site-ink-muted`      | `#626262` | `rgb(98 98 98)`    | `hsl(0 0% 38%)`    |
| Brand — links and focus            | `--site-brand`          | `#6b469e` | `rgb(107 70 158)`  | `hsl(265 39% 45%)` |
| Brand solid — primary controls     | `--site-brand-solid`    | `#5d398e` | `rgb(93 57 142)`   | `hsl(265 43% 39%)` |
| Brand hover — active controls      | `--site-brand-hover`    | `#69479f` | `rgb(105 71 159)`  | `hsl(263 38% 45%)` |
| Accent — secondary highlights      | `--site-accent`         | `#66429a` | `rgb(102 66 154)`  | `hsl(265 40% 43%)` |
| Success — positive status          | `--site-success`        | `#306848` | `rgb(48 104 72)`   | `hsl(146 37% 30%)` |
| Warning — caution status           | `--site-warning`        | `#83561d` | `rgb(131 86 29)`   | `hsl(34 64% 31%)`  |
| Danger — error status              | `--site-danger`         | `#a14140` | `rgb(161 65 64)`   | `hsl(1 43% 44%)`   |

Format guidance:

- Use six-digit HEX in JSON, store metadata, and platform theme files that do not support semantic
  variables. VS Code also accepts eight-digit `#RRGGBBAA` when a token needs opacity.
- Use modern space-separated `rgb()` in CSS when an alpha channel is useful, for example
  `rgb(179 154 230 / 40%)`.
- Use `hsl()` for controlled tone adjustments in CSS. Keep the semantic role stable when changing
  lightness or saturation; do not create a new named color for a temporary state.
- Prefer the shared CSS token over a literal value in website code. Platform ports should map the
  semantic role to their native format rather than copying unrelated surface colors.

Rules:

- Add related UI states as a set: background, foreground, border, hover, focus, inactive, and unfocused.
- When changing shared palette semantics, update VS Code theme JSON, Chrome mappings/manifests, website variables, screenshots, and docs together.
- Do not introduce a new hue until existing violet, cyan, amber, green, red, or neutral roles cannot express the state.
- Interface neutrals are exact grays. `node scripts/migrate-monochrome-palette.mjs --check` (part of
  the full validation gate) rejects violet-tinted neutrals in palette sources; the migration
  documents how v3 colors map onto the v4 scale.
- Validate contrast for any new foreground/background pair.
- In VS Code and its generated editor ports, use violet `#533888` on dark and `#bda7ef`
  on light for selections that retain syntax. Keep syntax readable at 4.5:1 on both the canvas and the selected range.
  Aim for at least 2:1 between that range and the canvas to preserve distinct syntax hues.
- Where a dedicated selected foreground is available, use a stronger violet fill with
  at least 3:1 contrast against the canvas and 4.5:1 for the text. Check unfocused
  selections over the actual surface. Keep hover, repeated occurrences and search
  matches distinguishable from the selected range.

## Product Surfaces

### VS Code

VS Code is the lead product surface. Changes to the core palette start here unless the user explicitly scopes work to another surface.

Standard VS Code and Chrome themes use `#c8c8c8` on `#141414` and `#373737` on `#fafafa`
for editor text and New Tab pages. Use the same neutral frame and active tab surfaces in
both apps. Keep violet for keywords and interaction, blue for types, muted teal for functions
and sand for strings. Keep punctuation neutral. High contrast retains the near-black and
white canvases.

Maintain:

- `semanticHighlighting: true`
- parity across dark and light variants
- high-contrast variants that read as accessibility-focused siblings, not separate brands
- syntax distinction without rainbow noise
- marketplace screenshots that show real editor usage and the actual palette

Product-page screenshot galleries may place these captures on neutral studio stages or existing wallpaper artwork. Keep artwork decorative and separate from the original image, preserve the complete editor window and its palette, and provide full-size capture links. Use restrained depth and a consistent large capture with accessible mode tabs; do not generate replacement editor UI or add a second window border.

### Chrome

Chrome should feel like the same theme moved into browser chrome.

Maintain:

- toolbar, tab, frame, omnibox, and incognito colors derived from shared theme tokens
- dark and light manifests in version sync
- New Tab and store images that show actual browser UI, not abstract art
- side-by-side alignment with VS Code when screenshots compare surfaces

### Editors, terminals and app presets

Carry the editor canvas and ink through to Codex, Slack, JetBrains and the terminal.
Use the same muted green and red for added and removed lines, sand for warnings,
and violet for focus. The integrated terminal supplies the ANSI colors for shell
presets and embedded terminals. Keep prompt segments and their preview in sync.

Raycast uses one text color for ordinary and selected rows. Give that ink a little
more contrast so it remains readable on both surfaces and the violet selection.
JetBrains can replace selected text, so keep its selection distinct from the
current line and check diagnostic marks on top of it.

- Raycast dark and light exports must preserve the official 12-color Theme Studio shape and matching one-click import URLs.
- Slack presets must keep the supported eight-color legacy import string aligned with the richer semantic role map.
- JetBrains themes must style both the complete IntelliJ Platform UI and the editor scheme; Android Studio is the primary installed test host.
- Xcode themes cover the supported editor and debug-console color surfaces without claiming to recolor the full application UI.
- All application ports ship dark and light together and validate primary text, selection, focus, error, warning, success, and link roles.

### Websites

The websites are product pages for the theme family, not generic personal portfolio pages.

Lead with the theme itself. Pair the homepage title and install path with an interactive
syntax sample on existing wallpaper artwork. Render the sample from the shared Shiki themes.
The preview has its own dark and light control so visitors can compare both in either site
appearance. Keep the full catalog close to the opening and offer a compact list alongside
visual previews. Product pages name the tool first and place setup actions alongside it.

Maintain:

- immediate first-viewport product signal
- usable theme previews and install paths
- consistent navigation, focus styles, external-link safety, and responsive behavior
- copy that is direct, technical, and specific
- domains and canonical URLs matching the surface

## Typography And Assets

Use the shared asset package for reusable brand assets where possible:

- `packages/theme`
- `packages/theme-core`

Asset rules:

- Prefer current package assets over copied or stale app-local assets.
- Keep logos, icons, favicons, screenshots, and Open Graph images in sync after visual changes.
- Use real previews of the product where inspection matters.
- Do not stretch, recolor, or distort logos to fit a layout.

Typography rules:

- Keep headings sentence case.
- Keep marketing copy compact and concrete.
- Avoid oversized hero text inside compact tools, cards, or previews.
- Do not use decorative typography to compensate for weak hierarchy.

## Monochrome visual line (v4)

The santi020k.com v6 Monochrome era sets the current visual line for the theme family. The
reference is the personal website's `docs/monochrome-style-guide.md`; the v3 Sculpted line is
retired. This guide adapts it to developer tools: a quiet studio index where the themes, their
previews, and the install paths carry the page. The interactive examples at
[the visual guide](https://theme.santi020k.com/design/) use the real shared tokens and the same
navigation, controls, and appearance switch as product pages.

### Character

- Ink on white and whitesmoke, light ink on near-black. Type is set large and tight; spacing is
  generous and even. Decoration is limited to fine rules, parenthetical labels, superscript
  counts, and one arc.
- Color is reserved for content: theme previews, palette swatches, wallpaper artwork, and the
  violet `>_` mark. In the shell, violet appears only on the mark, focus, the active dot, the
  pill hover fill, links, and the violet period that ends poster titles.
- Use whitesmoke stages for openings, white sheets for content, and the night surface for the
  footer. Prefer one frame per item; do not nest cards.
- Editor and app ports translate the same rule: neutral workbench chrome, violet for accent
  roles, and restrained semantic hues for syntax and status.

### Hierarchy and typography

Serve Inter Variable (SIL OFL 1.1) locally through `@fontsource-variable/inter`, imported by
`packages/theme/typography.css`; `typography` in `@santi020k/theme` and `tokens.json` describe the
same stacks. Keep technical commands in the existing monospace face; never substitute display
typography inside terminal or editor previews. Sentence case and complete titles still apply.

| Role            | Size                                | Weight  | Leading and tracking                  |
| --------------- | ----------------------------------- | ------- | ------------------------------------- |
| Poster title    | Container-sized, up to about 7.5rem | 600     | 0.92; −0.05em, violet period          |
| Section heading | 2.25–3.75rem                        | 600     | 1.0; −0.04em, superscript count       |
| Statement       | 1.75–3.25rem                        | 500     | −0.035em                              |
| Label           | 0.8125rem                           | 500     | Parenthetical, `(Themes)`             |
| Reading body    | 0.875–0.9375rem                     | 400     | −0.006em; 1.7–1.85                    |
| Metadata        | 0.75rem                             | 400–500 | `--site-ink-muted`, AA on its surface |

Display sizes use container units so enlarged text and narrow screens never clip a word.
Headings sit in `--site-ink`, paragraphs in `--site-ink-soft`, and metadata in
`--site-ink-muted`. Never use a decorative color for essential text.

### Primitives and shell

- **Labels and counts**: parenthetical labels draw their parentheses decoratively, so assistive
  technology reads only the word. Superscript counts are `aria-hidden`; the heading keeps its
  plain accessible name.
- **Pills**: the primary action is an ink pill with canvas text (`ProductAction.astro`). Pills
  never move; on hover or keyboard focus a violet fill rises from below on a shallow arc while
  the label rolls. Secondary actions use the outline pill or a quiet underlined link.
- **Sheets**: content sections rise over the opening on a full-width shallow arc; the night
  footer closes every route on its own arc.
- **Header**: transparent over the opening, then a blurred canvas bar after scrolling. The
  `>_` mark and wordmark form one lockup. Nav links get a small sliding dot on hover; the current
  section keeps a violet dot. Link counts read as an inline `(12)` lifted to superscript without
  growing the line, as on santi020k.com. Without JavaScript the bar stays opaque.
- **Theme menu**: a two-part panel centred under the bar: a short introduction with links to the
  index and gallery on the stage surface, then the themes in the shared Editors & coding and
  Workspace groups (`productGroups` in `data/products.js`, also used by the footer). Rows take the
  pill's violet fill rising from below; the current product keeps a violet dot. Escape, an outside
  click, or focus leaving the menu closes it.
- **Product details**: keep setup requirements together on a ruled line. Use actual syntax
  and palette samples for visual detail. Keep decorative marks out of the reading order.
- **Footer**: the night sheet with the wordmark, tagline, dot-led link columns, and the visible
  link to [santi020k.com](https://santi020k.com).

### Motion

Motion follows the v6 rhythm with CSS, the Web Animations API, and IntersectionObserver. Do not
add GSAP, Lenis, or other motion dependencies to the theme sites.

- Poster titles rise letter by letter in masks, with the stagger capped so a long title finishes
  within half a second; introductions and groups fade up in a short stagger; preview frames
  reveal under a curtain in the surrounding color while the image settles from a slight scale
  and a soft blur. Keyboard focus finishes any entrance still running.
- Page changes move as one connected map (`utils/route-motion.ts`): header sections pan in menu
  order, product pages pan in product order, nested pages rise over their parent, and a history
  step back replays the original move in reverse. The header stays still and the current-page
  dot glides to the new link. Rebind page controls on `astro:page-load` and dispose
  document/media listeners before swaps.
- Show first-viewport previews immediately. Reserve animated curtains for artwork farther
  down the page and keep controls available throughout.
- Lumen components read `--ui-font`; `mono.css` maps it to the site's Inter so dialogs, selects,
  and tabs never fall back to Lumen's Montserrat default.
- Everything is fully visible without JavaScript. Reduced motion shows every element at rest and
  only cross-fades color changes; forced colors and print get the settled page. A failsafe must
  restore content if a script never runs. Blinking stops after four cycles (under WCAG's five
  seconds).
- Verify mobile and desktop, light and dark, keyboard focus, and no horizontal overflow at 320px
  or with 200% text.

### Mobile navigation

The theme family's mobile navigation is a full-screen workspace switchboard: direct product
routes, an editorial heading, category labels, and a separate strip for site navigation.
Keep it distinct from the personal website's section menu. Share the interaction standard in
[`mobile-navigation.md`](mobile-navigation.md), including modal focus, visible Close controls,
scroll preservation, appearance controls, short-screen scrolling, and reduced motion.

### Controls and documentation

Use Lumen `Select` for custom selection lists and `Combobox` for searchable choices. Reserve
`NativeSelect` and raw selects for an explicitly requested native platform interaction. Keep the
custom control's native fallback for JavaScript-free access, and verify the enhanced list with
keyboard, pointer, mobile, and both appearances. The theme website's ESLint policy enforces this
choice. Use Lumen primitives and public style hooks; show visible 2px focus rings with an
offset; keep full linked rows keyboard accessible, and do not give decorative arrows a second
accessible name.

Documentation uses a calm sidebar, open heading, ruled reading sections, and a light table of
contents. Preserve command copy, code tabs, installation instructions, pagination, and anchor
navigation. `apps/website/src/styles/documentation.css` owns the common product typography and
documentation rows, scoped to `.documentation-page`. Theme previews must show actual product
colors rather than website colors.

Color sections use the shared `PaletteGrid.astro`: large swatches, short role descriptions, and
a native Lumen disclosure for HEX, RGB, and HSL values. Native product colors come from
generated theme files in `product-palettes.ts`; never copy stale hex labels into page markup.

Wallpaper details place the complete artwork on its preview surface, with the story below and a
separate download column. Desktop and phone resolution lists are separate Lumen Select controls.
A `wallpaper` query parameter (or `banner`) identifies an open preview for sharing; dismissing
it removes the parameter without adding history entries.

### Wallpaper generations

Keep historical assets available as the **Classic collection**. Current artwork belongs to the
**Monochrome**, **Sculpted**, **Signature**, or **Minimal collection**, with descriptive file names and collection metadata. Never
replace an existing downloadable asset with different artwork at the same URL. New wallpapers
use violet identity, generous negative space, and a restrained focal form; they are artwork,
not alternate product logos. Pair dark and light options and preserve clear collection labels
in galleries and download bundles.

The Sculpted edition includes **Tide** (flowing satin), **Dune** (violet sand ridges),
and **Veil** (frosted glass). All three remain in the current gallery.
Earlier wallpapers, banners, and logos live in the Classic archive. VS Code screenshot cards
are excluded from the gallery; editor previews belong on the VS Code product page. Compose immersive, full-bleed scenes with convincing material,
soft light, and depth. Avoid isolated flat shapes, badges, text, and logos. Leave quiet space
for desktop icons and phone clocks. Light and dark editions share their subject; phone artwork
is composed separately rather than cut from the center of a desktop image.

Keep native raster masters and generation prompts in `artwork/sculpted-v2/`. The deterministic
`pnpm run generate:wallpapers` pipeline exports PNG and WEBP display sizes to
`packages/theme/assets/wallpapers/sculpted-v2/`. These are resized imagegen masters, not native
4K renders or vector artwork; do not advertise SVG versions. The current ZIP contains WEBP
files to keep the complete collection practical to download. Earlier Sculpted and Classic
asset paths and archives remain intact.

The **Signature collection** adds explicitly branded wallpaper artwork alongside Sculpted.
Use the canonical white `>_` prompt on its solid purple rounded square as the single focal
detail. The original edition surrounds it with restrained violet glass forms. Keep the mark
recognizable and the canvas calm, without slogans or repeated logos. This is a wallpaper composition, not an
alternate logo. Pair dark and light scenes and compose phone versions separately, leaving
room above the artwork for a clock. Keep masters and prompts in `artwork/signature-v1/`,
display exports in `packages/theme/assets/wallpapers/signature-v1/`, and a separate WEBP
archive. Like Sculpted, display exports are resized raster masters, not native 4K renders.

Signature also includes **Satin** (flowing violet fabric) and **Ceramic** (matte sculptural
forms). Keep the same recognizable prompt tile and restrained composition while making each
material feel distinct. These additional masters and prompts live in `artwork/signature-v2/`,
with exports under `packages/theme/assets/wallpapers/signature-v2/`. The second Signature
archive contains all twelve wallpapers, including the original four glass compositions;
the first archive and every existing asset URL remain available unchanged.

The **Minimal collection** translates the personal website's open canvas, fine outlines, and
sculpted navbar corners into quiet wallpaper artwork. **Contour** uses a single shallow matte
surface at the edge of the canvas, with the canonical purple prompt reduced to a small inset
detail. Preserve generous empty space, neutral pale-lilac or deep-ink surfaces, and restrained
violet accents. Do not reproduce page UI, portraits, navigation, or marketing copy. Pair dark
and light desktop and independently composed phone scenes. Keep native masters and prompts
in `artwork/minimal-v1/`, PNG and WEBP display exports in
`packages/theme/assets/wallpapers/minimal-v1/`, and four WEBP files in a separate Minimal
archive. These are resized raster masters, not native 4K renders or vector artwork.

**Halo** extends Minimal with a single circular recess, a fine violet rim, and a small prompt
detail. Its four masters live in `artwork/minimal-v2/`; the second Minimal pack includes both
Halo and Contour while preserving the first pack.

Keep the main gallery curated around current designs. Place Classic wallpapers in a clearly
labeled archive and preserve their individual files and packs. Give each current design one
descriptive page grouping its four appearance/orientation variants, rather than indexing every
compression option as a separate page. Use meaningful image descriptions, artwork-specific
social previews, canonical URLs, and truthful ImageObject metadata. Download options include
PNG, JPG, and WEBP at practical desktop and phone sizes; distinguish lossless PNG from smaller
and higher-quality WEBP compression. Explain that display exports resize generated raster
masters, so a 3840 × 2160 file does not imply native 4K detail. The Monochrome collection uses native-size vector exports and procedural renders.

The **Monochrome collection** carries the santi020k.com v6 visual line into artwork. **Arc** raises
one sheet on a shallow curve, with violet light behind the crest and the prompt tile resting on
it. **Crosshair** places the site's two hairlines and brand dot slightly off center; phone editions
keep only the vertical line, as the site does. Use the v4 neutrals for stages and sheets, the
canonical `#5a0fdb` prompt tile, and violet only for the glow, rim, dot, and final column mark.
Leave the upper phone canvas clear for the clock. The editable source is a Figma file with
Light and Dark variable modes and shared Mark, Lockup, and Column marks components; the PNG
masters and node references live in `artwork/monochrome-v1/`. Desktop masters are 3840 × 2160,
phone masters 1179 × 2556, so these display exports are not upscaled.

**Studio** and **Orbit** extend the current gallery with wide banners and square covers.
Studio uses ceramic arches, violet glass, and a small terminal tile; Orbit uses a glass
sphere and thin rings. Keep one card per design and compose each square separately from
its wide banner. Pair light and dark appearances without changing the arrangement. The
gallery filters are Wallpapers, Banners, and Covers. Keep earlier downloads available.
Masters and exact prompts live in `artwork/banners-v1/`. Export 2160 × 720 banners and
1200 × 1200 covers within the masters' native resolution. Preserve older banners and the
earlier Sculpted Orbit wallpaper in the Classic archive at their existing URLs.
**Crest** reshapes Arc as a Monochrome banner and cover, with masters at their exact
2160 × 720 and 1200 × 1200 sizes in `artwork/monochrome-v1/`. Each banner design names its
master directory in `artwork/banner-catalog.mjs`.

**Pleat** and **Echo** extend Monochrome with procedural artwork. Pleat folds a fan of paper
around one violet seam. Echo sets a violet sun above a lake between layers of mist. Keep the
land and paper neutral and reserve violet for the light and its reflections. Each design has
its own desktop, phone, wide banner and square cover compositions. Keep the phone clock area
open and align the light and dark compositions. The renderer and native masters live in
`artwork/monochrome-v2/`. Include the first edition in the second wallpaper pack and preserve
the original pack at its published URL.

## Voice And Copy

Use clear developer-facing language.

Do:

- "A near-black, monochrome dark theme with one violet accent, built for long sessions."
- "Install from the Visual Studio Marketplace."
- "Chrome theme matching the VS Code palette."
- "Purple-forward, not purple-loud."

Avoid:

- vague CTAs like "Learn more" when a specific action exists
- corporate filler such as "leverage", "synergy", "utilize", "seamless", "robust", or "cutting-edge"
- claims that the theme is perfect, revolutionary, or universally best
- describing product pages as personal portfolio pages

CTA pattern:

| Weak         | Preferred                  |
| ------------ | -------------------------- |
| Learn more   | View the VS Code theme     |
| Click here   | Install from Marketplace   |
| Check it out | Preview the Chrome theme   |
| Contact me   | Open the GitHub repository |

## Accessibility

Accessibility is part of the brand.

Minimums:

- normal text: 4.5:1 contrast
- large text, UI borders, icons, placeholders, and focus indicators: 3:1 contrast
- visible keyboard focus on websites
- no color-only state communication
- reduced-motion handling for website animations
- high-contrast variants remain visibly connected to the family while prioritizing clarity

Use `.agents/skills/theme-accessibility-auditor/SKILL.md` for accessibility-sensitive work.

## Implementation Rules

Before making brand-sensitive changes:

1. Read this guide.
2. Identify every affected surface.
3. Update shared sources before generated or mirrored output.
4. Keep generated artifacts controlled by scripts.
5. Run the narrowest useful validation, then broader validation when the change crosses surfaces.

Validation preference:

- Theme-only changes: `pnpm run validate:themes`
- Chrome changes: `pnpm run validate:chrome`
- Raycast changes: `pnpm run validate:raycast`
- Slack changes: `pnpm run validate:slack`
- JetBrains or Android Studio changes: `pnpm run validate:jetbrains`
- Xcode changes: `pnpm run validate:xcode`
- Website changes: relevant `site:*:build` script
- Cross-surface or release-ready changes: `pnpm run validate`

## AI Agent Usage

AI agents must treat this file as the brand source of truth.

Agent rules:

- Read `AGENTS.md` first, then this guide before changing colors, copy, screenshots, assets, product names, website UI, or store metadata.
- Do not duplicate long brand rules in provider-specific files. Link back here.
- If another document conflicts with this guide, this guide wins for brand decisions.
- If implementation files conflict with this guide, inspect current code before changing behavior and update this guide if the brand direction has genuinely moved.

## Related References

- `AGENTS.md`
- `docs/architecture.md`
- `packages/theme/README.md`
- `packages/theme-core/README.md`
- `apps/website/WEBSITE.md`
- `packages/santi020k-chrome-theme/store/image-specs.md`

### Appearance-aware wallpaper downloads

`artwork/appearance/` contains generated two-frame macOS HEIC files for every current wallpaper design.
Light is frame 0 and dark is frame 1, identified by the Apple desktop appearance metadata. These
are paired still images, not solar sequences or video screen savers. Preserve the original raster
compositions and dimensions; do not paint or bake system UI into them.

Generate with `pnpm run generate:appearance` on macOS. Commit the HEICs and manifest together.
`pnpm run validate:appearance` decodes both frames using ImageIO, verifies their appearance mapping,
compares sampled pixels against the sources, and checks file/source/generator fingerprints. The
public repository runs this native check on a standard GitHub-hosted macOS runner. Linux website
builds copy the checked-in files; they do not require an Apple encoder.

The website's [appearance guide](https://theme.santi020k.com/gallery/appearance/) distinguishes
Mac pairing from iPhone Shortcuts or Focus setup. Do not imply that downloading a static PNG, or
choosing Auto icon appearance on iPhone, automatically switches the wallpaper. The iPhone guide
in `docs/iphone-setup.md` is included in the downloadable setup pack.
