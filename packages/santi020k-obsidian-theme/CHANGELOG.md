# santi020k-obsidian-theme

## 0.3.0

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

## 0.2.0

### Minor Changes

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Add the iPhone wallpaper setup pack, dark/light Obsidian theme, and native Neovim colorscheme with direct downloads, installation guides, family navigation, and validation. Preserve existing theme and wallpaper URLs. Obsidian community-directory publication remains separate from manual installation.

### Patch Changes

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Preserve historical Obsidian compatibility mappings when generating a new version.
  Restore ordered-list breadcrumb semantics on wallpaper and banner detail pages.
  Keep automatic website deployments aligned with generated artwork and download inputs.

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Consolidate native port and VS Code contrast calculations in shared internal tooling, reject malformed colors explicitly, and preserve transparency compositing. Build the distributed packages and consolidated website without redundant standalone product site builds; keep product development commands and full source type checking.
  
  This maintenance joins the existing VS Code 3.0.0 major release changeset. Installed theme names, package exports, and download URLs remain unchanged.
