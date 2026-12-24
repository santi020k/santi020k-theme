# Santi020k Theme Architecture

This repository is a single pnpm workspace and a single Turbo graph for the Santi020k Theme family. It ships editor themes, browser themes, shared design-system packages, and static product websites from one lockfile.

The brand source of truth is [`brand-guidelines.md`](brand-guidelines.md). Architecture choices should keep the VS Code theme, Chrome theme, shared packages, and websites moving together without coupling every release or deployment.

## Decision

Use one root monorepo with two kinds of workspaces:

- `packages/*` are distributable theme artifacts and package-specific tooling.
- `apps/website` is the only deployable website. Existing `apps/*-website` directories are product page source modules composed into it during the migration.
- shared libraries live under `packages/*` when at least two surfaces need the same tokens, assets, or helpers.

Every public theme surface pairs its package with a route in the consolidated site:

| Surface                    | Theme package                            | Website app                         |
| -------------------------- | ---------------------------------------- | ----------------------------------- |
| Theme hub                  | none                                     | `/`                                 |
| VS Code                    | `packages/santi020k-theme`               | `/vscode/`                          |
| Zed                        | `packages/santi020k-zed-theme`           | `/zed/`                             |
| Chrome                     | `packages/santi020k-chrome-theme`        | `/chrome/`                          |
| Codex                      | `packages/santi020k-codex-theme`         | `/codex/`                           |
| Terminal                   | `packages/santi020k-terminal-theme`      | `/terminal/` and `/terminal/docs/`  |
| Raycast                    | `packages/santi020k-raycast-theme`       | `/raycast/`                         |
| Slack                      | `packages/santi020k-slack-theme`         | `/slack/`                           |
| JetBrains / Android Studio | `packages/santi020k-jetbrains-theme`     | `/jetbrains/`                       |
| Xcode                      | `packages/santi020k-xcode-theme`         | `/xcode/`                           |
| Shared brand assets        | `packages/theme` / `packages/theme-core` | none                                |
| Future surface             | `packages/santi020k-<surface>-theme`     | `apps/website/src/pages/<surface>/` |

## Workspace Map

| Workspace                            | Kind                            | Purpose                                                                                                                                                                                                      |
| ------------------------------------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `packages/santi020k-theme`           | Published VS Code extension     | Owns VS Code `package.json`, marketplace metadata, theme JSON files, validation scripts, VSIX packaging, and Visual Studio Marketplace/Open VSX publishing.                                                  |
| `packages/santi020k-chrome-theme`    | Chrome Web Store theme package  | Owns Chrome manifests, browser-theme generation, Web Store packaging, Chrome-specific validation, store copy, and store media.                                                                               |
| `packages/santi020k-zed-theme`       | Generated Zed themes            | Owns dark/light editor mappings, generated theme JSON, and native token validation.                                                                                                                          |
| `packages/santi020k-codex-theme`     | Codex custom theme presets      | Owns copy-ready dark/light presets derived from the VS Code palette and validates their schema values.                                                                                                       |
| `packages/santi020k-terminal-theme`  | Generated terminal presets      | Owns the dark and light palette source, `.itermcolors` and Starship TOML generation, and preset validation.                                                                                                  |
| `packages/santi020k-raycast-theme`   | Raycast custom themes           | Owns Theme Studio-compatible JSON, one-click import URLs, generation, and contrast validation.                                                                                                               |
| `packages/santi020k-slack-theme`     | Slack custom themes             | Owns legacy import strings, semantic color maps, generation, and contrast validation.                                                                                                                        |
| `packages/santi020k-jetbrains-theme` | IntelliJ Platform theme plugin  | Owns dark/light UI themes, editor schemes, plugin metadata, JAR packaging, and Android Studio compatibility.                                                                                                 |
| `packages/santi020k-xcode-theme`     | Xcode editor themes             | Owns generated `.xccolortheme` files and native property-list validation.                                                                                                                                    |
| `packages/theme`                     | Public shared package           | Public entry point for reusable Santi020k tokens, website CSS variables, typography variables, assets, project metadata, and Chrome color mapping helpers. Most consumers should use this package.           |
| `packages/theme-core`                | Public low-level helper package | Package-neutral types, token CSS generation helpers, asset manifest helpers, and shared browser behavior used by `@santi020k/theme`. Use directly only when building shared packages or lower-level tooling. |
| `apps/website`                       | Static Astro app                | The only deployed website. Owns the hub, all product routes, shared product navigation, consolidated SEO, and the Cloudflare Pages output for `theme.santi020k.com`.                                         |
| `apps/*-website`                     | Product source modules          | Existing detailed page, style, behavior, documentation, and public-asset sources reused by `apps/website` during migration. They are no longer deployment targets.                                           |

## Dependency Flow

The dependency direction should stay one-way from product surfaces toward shared packages:

```mermaid
flowchart TD
  brand["docs/brand-guidelines.md"]
  vscodePkg["packages/santi020k-theme"]
  chromePkg["packages/santi020k-chrome-theme"]
  themePkg["packages/theme"]
  corePkg["packages/theme-core"]
  hubSite["apps/website"]
  vscodeSite["apps/vscode-website"]
  chromeSite["apps/chrome-website"]

  brand --> vscodePkg
  brand --> chromePkg
  brand --> themePkg
  brand --> hubSite
  brand --> vscodeSite
  brand --> chromeSite

  corePkg --> themePkg
  themePkg --> chromePkg
  themePkg --> hubSite
  themePkg --> vscodeSite
  themePkg --> chromeSite
  vscodePkg --> chromePkg
  vscodePkg --> vscodeSite
```

Rules:

- Product websites should depend on `@santi020k/theme`, not `@santi020k/theme-core`.
- Theme packages can depend on `@santi020k/theme` when they need public tokens, assets, or color-mapping helpers.
- `@santi020k/theme` can depend on `@santi020k/theme-core`.
- `@santi020k/theme-core` must remain package-neutral and should not import product packages or apps.
- Apps must not become sources of truth for package assets or published metadata.

## Shared Token And Asset Layers

There are two shared package layers by design:

### `@santi020k/theme`

This is the public design-system package. It owns:

- `@santi020k/theme` for JavaScript metadata, token data, asset lookup, project metadata, and Chrome color helpers.
- `@santi020k/theme/tokens.css` for raw HSL CSS custom properties and Tailwind v4 `@theme` mappings.
- `@santi020k/theme/site.css` for website-ready CSS color variables such as `--theme-bg`, `--surface`, `--ink`, `--brand`, `--accent`, and shared typography variables.
- `@santi020k/theme/site` for shared website behavior helpers such as theme toggling and navigation state.
- `@santi020k/theme/typography.css` for shared Inter Variable font-family variables and the self-hosted font import.
- `@santi020k/theme/assets/*` for reusable logos, favicons, banners, previews, and Chrome assets.

Use `site.css` in the product websites because those apps use `var(--ink)` and `var(--surface)` as CSS-ready colors. Use `tokens.css` when a consumer wants raw HSL channels and Tailwind mappings.

The hub site has small palette offsets. It opts into those through `data-santi020k-site="hub"` on the root element instead of copying the full palette locally.

### `@santi020k/theme-core`

This is the low-level helper layer. It owns:

- shared TypeScript declaration shapes for token and asset manifests;
- token CSS and Tailwind theme generation utilities;
- asset lookup helpers;
- shared site behavior primitives re-exported publicly by `@santi020k/theme/site`.

Most app and package code should not import this package directly. Prefer the public `@santi020k/theme` facade unless you are changing the shared helper implementation itself.

## Source Of Truth Boundaries

Use these files as the primary ownership locations:

| Concern                                           | Source of truth                                                      |
| ------------------------------------------------- | -------------------------------------------------------------------- |
| Brand names, voice, palette rules, asset rules    | `docs/brand-guidelines.md`                                           |
| VS Code workbench and syntax colors               | `packages/santi020k-theme/themes/` and theme generation scripts      |
| Shared website-ready variables                    | `packages/theme/site.css`                                            |
| Shared raw token data                             | `packages/theme/tokens/tokens.json` and generated token CSS          |
| Chrome color mappings                             | `packages/theme` Chrome helper exports plus Chrome package manifests |
| Chrome store copy and publishing notes            | `packages/santi020k-chrome-theme/store/`                             |
| Raycast, Slack, JetBrains, and Xcode mappings     | Their respective `packages/santi020k-*-theme/` workspaces            |
| Website copy, SEO, and website-only public assets | Owning `apps/*` workspace                                            |
| Root orchestration scripts                        | Root `package.json`                                                  |

## Why One Root Turbo

One root Turbo graph keeps dependency caching, CI filtering, lockfile management, and developer commands simple. Explicit task edges order VS Code generation before Terminal and Zed, and Terminal downloads before the consolidated website. Website cache inputs include the retained product source modules, their assets, and the root synchronization script; retained product builds also include shared website components, data, and lifecycle utilities. Nested Turbo repos would duplicate package manager state, make cross-theme asset sharing harder, and blur whether a command should run from the root or from a subproject.

The root `build` selects all distributable packages and the consolidated website. It does not
build the five retained product source modules as independent sites; their pages and assets
are already compiled into the consolidated site. Standalone module commands remain available
for focused development, and root type checking still checks all six app sources.

Workspace-local scripts still provide the isolation we want:

- each package owns its own `build`, `validate`, `package`, and sync scripts;
- the consolidated app owns production `dev`, `build`, and `preview` scripts; retained source modules keep standalone commands for development;
- the root `validate` command orchestrates release readiness across all workspaces.

## Ownership Rules

- Put store manifests, publish assets, zipping scripts, and package validation in `packages/<surface>-theme`.
- Put new marketing pages, SEO metadata, and route-specific presentation in `apps/website/src/pages/<surface>/`.
- Keep product assets with their current source module until they are moved into shared packages; the consolidated build publishes them beneath the matching route.
- Keep package/app-owned scripts and tests inside the owning workspace; root commands should orchestrate workspace scripts.
- Put only truly shared cross-project tooling at the root.
- Add reusable libraries under `packages/<name>` only when at least two workspaces need the same code.
- Keep shared design tokens and reusable assets in `packages/theme`; use `packages/theme-core` for package-neutral token and asset manifest helpers.
- Keep app-local CSS for layout, composition, and surface-specific effects. Move repeated color, typography, and site behavior primitives into `@santi020k/theme`.

## Website Architecture

The consolidated product website is an Astro app with static HTML, CSS, and JavaScript:

- `src/pages/index.astro` owns metadata, JSON-LD, and page structure.
- `src/components/PageTransitions.astro` owns synchronous first-render appearance and route transitions for every product page. It uses shared theme constants and falls back to OS appearance when browser storage is blocked.
- `src/styles.css` owns layout and site-specific component styling.
- `src/main.js` owns small browser behaviors.
- `public/` owns website-only deploy assets such as social images, screenshots, favicons, wallpapers, and robots/sitemap files.

Shared website behavior comes from `@santi020k/theme/site`:

- persisted dark/light theme selection;
- preferred color-scheme sync;
- theme toggle state;
- responsive navigation open/close state;
- shared media query constants.

Shared website colors and fonts come from `@santi020k/theme/site.css`. Apps may add variables for local effects, such as Chrome hero gradients or editor preview token colors, but should not duplicate the base `--theme-bg`, `--surface`, `--ink`, `--brand`, `--accent`, or typography stacks.

Website deployment output is always `apps/website/dist/`. Product routes must not regain independent Pages projects.

## Theme Package Architecture

The VS Code extension package is the lead product surface. Its themes live in `packages/santi020k-theme/themes/`, with scripts in `packages/santi020k-theme/scripts/` generating, formatting, validating, packaging, and publishing the extension.

Contrast math used by generators and validators lives in `scripts/lib/color-contrast.mjs`.
It is internal build tooling, shared by native ports and VS Code without importing a
product validator. Six- and eight-digit hex colors are validated before calculation;
translucent backgrounds resolve over the supplied canvas (white by default) before the foreground is applied.
Native artifact parsing, token requirements, and minimum contrast thresholds stay package-owned.

Keep these behaviors package-owned:

- theme JSON generation and variant generation;
- workbench, TextMate, semantic token, and contrast validation;
- marketplace readiness checks;
- VSIX packaging;
- release tagging and Marketplace/Open VSX publishing.

The Chrome package is a sibling surface that maps the same palette into browser chrome. It should use the shared Chrome helpers from `@santi020k/theme`, read the VS Code theme palette where needed, and keep Chrome manifests plus store assets inside `packages/santi020k-chrome-theme`.

Application ports for Raycast, Slack, JetBrains IDEs, Android Studio, and Xcode remain package-owned. Generated output must be reproducible from the package palette source, and each package must validate its native artifact format plus core contrast pairs.

## CI And Release Boundaries

- Validation can run from the root because it proves the whole workspace still composes.
- Release publishing should stay package-driven through `quality release` and only run when package/release paths change.
- Website deployment is a single atomic build so shared navigation, canonical URLs, assets, and product routes cannot drift across independent deployments.

## Versioning

- The eleven themes and both shared libraries use `quality release` and share a major version starting with v5. Each workspace can ship its own minor and patch releases. The release pull request updates package versions and changelogs, syncs affected product manifests, and updates the VS Code website's `softwareVersion`. See [theme family versions](../CONTRIBUTING.md#theme-family-versions).
- `packages/santi020k-chrome-theme` is private but its Chrome Web Store manifests are release artifacts. The store workflow validates that `package.json`, `manifest.json`, and `manifest-light.json` agree before packaging. Automatic publication starts from a committed Chrome version change.
- `apps/website` is a private deployable website. Its package version is workspace metadata, not a public theme version.

Recommended workflow split:

- `validate.yml`: root validation for PR confidence.
- `release.yml`: Quality release pull requests, tags, and marketplace publishing for package/release changes only.
- `deploy-websites.yml`: `quality deploy` plans and runs one Cloudflare Pages direct-upload deployment for `theme.santi020k.com` containing every product route, plus the legacy redirect projects whose files changed.

The VS Code extension uses [Marketplace Trusted Publishing](https://code.visualstudio.com/api/working-with-extensions/publishing-extension#publish-with-github-actions-and-trusted-publishing)
from `santi020k/santi020k-theme`, workflow `release.yml`, and environment `release`. The policy applies to the whole publisher.
Keep the `release` environment restricted to `main`. If the Marketplace version is missing,
the release script checks the OIDC exchange before uploading any npm packages. It discards
that credential and lets `vsce publish --oidc` obtain a new one for the packaged VSIX.
Open VSX uses `OVSX_PAT` independently. Retries skip destinations that already have the version.

The public npm packages publish exclusively through npm Trusted Publishing from the GitHub-hosted
`release.yml` workflow. The npm publisher records must match the `santi020k/santi020k-theme`
repository, `release.yml` workflow filename, and `release` GitHub environment. The workflow grants
`id-token: write` and installs a compatible npm CLI before publishing. The release script packs each
workspace package with pnpm so internal `workspace:` dependencies become registry versions, then
publishes the resulting tarball with npm through OIDC; no long-lived `NPM_TOKEN` is used.

Version 5 ships CSS, Shiki, shared brand assets, and Chrome runtime and store assets in
`@santi020k/theme`. The npm tarball and its public asset manifest exclude `assets/wallpapers/**`.
Keep the wallpaper sources in `artwork/` and the repository exports in
`packages/theme/assets/wallpapers/` for the website build. The gallery serves individual files and
collection ZIPs at their existing URLs. `pnpm run check:package-size` enforces a 6 MiB compressed
archive budget. See the [v5 upgrade guide](upgrade-v5.md) for replacement wallpaper paths.

Cloudflare deployment uses repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, plus the repository variable `CLOUDFLARE_PAGES_PROJECT_THEME_HUB`. Former product subdomains stay proxied and use the Bulk Redirect list in `cloudflare/legacy-website-redirects.csv`.

## Naming

Keep names literal and boring:

- package: `santi020k-<surface>-theme`
- website app: `@santi020k/santi020k-<surface>-theme-website`
- root scripts: `site:<surface>:dev`, `site:<surface>:build`, `site:<surface>:preview`

The hub keeps the shorter package name `@santi020k/santi020k-theme-website` because it owns `theme.santi020k.com`.
The shared npm theme package uses the shorter scoped name `@santi020k/theme` because it is not tied to one extension surface.

## Adding A New Surface

When adding a new public theme surface:

1. Add `packages/santi020k-<surface>-theme` if the surface has a packaged artifact.
2. Add the product to `apps/website/src/data/products.js` and create `apps/website/src/pages/<surface>/index.astro`.
3. Put reusable palette, assets, and shared browser behavior in `@santi020k/theme` only after a second workspace needs them.
4. Keep low-level helpers in `@santi020k/theme-core` only when they are package-neutral.
5. Use the shared `site:dev`, `site:build`, and `site:preview` scripts; do not add product-specific website commands.
6. Add validation or release commands at the root only when they orchestrate workspace-owned scripts.
7. Add a change file for public package, website, theme, or docs changes.

## Validation Strategy

Run the narrowest useful check first, then broaden when the change crosses workspace boundaries:

| Change type                                                 | Preferred check                                                     |
| ----------------------------------------------------------- | ------------------------------------------------------------------- |
| Shared package exports or token CSS                         | `pnpm --filter @santi020k/theme run build` plus affected app builds |
| VS Code theme JSON or extension metadata                    | `pnpm run validate:themes` and `pnpm run validate:marketplace`      |
| Chrome manifests, Chrome mappings, or store package changes | `pnpm run validate:chrome`                                          |
| Raycast, Slack, JetBrains, or Xcode theme changes           | The matching `pnpm run validate:<surface>` command                  |
| Website-only changes                                        | `pnpm run site:build`                                               |
| Cross-surface or release-ready changes                      | `pnpm run validate`                                                 |

### Checking selections in VS Code

Run `pnpm run test:visual` on a desktop with VS Code installed. Set `VSCODE_EXECUTABLE`
to the application executable. On macOS this is usually
`/Applications/Visual Studio Code.app/Contents/MacOS/Code`.

The test launches a separate VS Code profile, opens a TypeScript diff and selects
both panes. It compares the rendered backgrounds of an inserted and a removed word
with the expected colors, then checks comment contrast against each sampled fill.
The four screenshots are in `packages/santi020k-theme/dist/visual/`. A rerun replaces
these local review images. The VSIX excludes them.

If pnpm policy checks block local script execution, document the exact policy failure and run direct equivalent checks where practical, such as package entrypoint syntax checks and direct Astro builds from the affected apps.

Run full validation before publishing any package or store artifact. Release scripts may repeat validation near the publish step, but the first publish action should not run until the workspace has already passed the release-ready gate.
