# santi020k-terminal-theme

## 5.0.1

### Patch Changes

- [#90](https://github.com/santi020k/santi020k-theme/pull/90) [`8904dbe`](https://github.com/santi020k/santi020k-theme/commit/8904dbe82c550a03f43322249bdd3fdf7312f7c8) Thanks [@santi020k](https://github.com/santi020k)! - Bring charcoal and soft white backgrounds to Codex, JetBrains, Raycast, Slack and the terminal. Soften Starship prompts and diagnostic colors across editors. Refresh the app previews, Obsidian screenshots and downloadable presets.
- Updated dependencies [[`8904dbe`](https://github.com/santi020k/santi020k-theme/commit/8904dbe82c550a03f43322249bdd3fdf7312f7c8), [`8904dbe`](https://github.com/santi020k/santi020k-theme/commit/8904dbe82c550a03f43322249bdd3fdf7312f7c8)]:
  - @santi020k/theme@5.0.1

## 5.0.0

### Major Changes

- [#87](https://github.com/santi020k/santi020k-theme/pull/87) [`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d) Thanks [@santi020k](https://github.com/santi020k)! - Start the Santi020k theme family at 5.0.0. The themes and shared libraries now share a major version. Each package receives its own feature updates and fixes. Existing theme names and settings stay the same.

### Patch Changes

- [#87](https://github.com/santi020k/santi020k-theme/pull/87) [`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d) Thanks [@santi020k](https://github.com/santi020k)! - Make selected text easier to read in dark, light and high contrast themes, including in diffs and search results. Improve bracket guides, diagnostics, terminal prompts and keyboard focus. Refresh the previews and downloadable presets.
- Updated dependencies [[`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d), [`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d), [`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d), [`5aace26`](https://github.com/santi020k/santi020k-theme/commit/5aace26902e996b54ca2bc5b19e86fecd4e8105d)]:
  - @santi020k/theme@5.0.0

## 1.1.1

### Patch Changes

- [#83](https://github.com/santi020k/santi020k-theme/pull/83) [`748c65a`](https://github.com/santi020k/santi020k-theme/commit/748c65a2266c0e7367b1486b87d622cb328346b0) Thanks [@santi020k](https://github.com/santi020k)! - Make terminal setup safer and easier to troubleshoot: exclude insecure Zsh completion paths, including symlinked entries beneath writable parents, without interactive startup prompts. Bootstrap completion audits only from checked function files and ancestors, report insecure paths in doctor, and offer consent-based, non-recursive repairs for user-owned Homebrew directories. Explain active Nerd Font selection and prompt glyph requirements, validate configuration before writing files, and route the hosted installer through the versioned Homebrew CLI.
  
  Scope CI validation and release publishing to changed workspaces and their consumers, and deploy legacy redirects only when their own inputs change. Run terminal type checks and CLI, installer, and completion-security tests before publishing the Homebrew release. Correct dependency-audit counting for advisories affecting multiple installed versions, and update vulnerable cross-spawn, ws, and minimatch dependencies without lowering the security threshold.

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

### Patch Changes

- Updated dependencies [`bc882c1`]:
  - @santi020k/theme@4.0.0

## 1.0.4

### Patch Changes

- [#63](https://github.com/santi020k/santi020k-theme/pull/63) [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af) Thanks [@santi020k](https://github.com/santi020k)! - Refresh package READMEs with the shared theme identity, section navigation, and resource links. Preserve installation instructions and marketplace image URLs, and replace an unavailable Chrome screenshot with the product preview link. Add full-width light and dark banners and a centered badge row to the root, app, and package guides.
- Updated dependencies [[`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af), [`29d41b8`](https://github.com/santi020k/santi020k-theme/commit/29d41b89125ba11b3298dc7d0ad39b68dc9f46af)]:
  - @santi020k/theme@3.0.0

## 1.0.3

### Patch Changes

- Updated dependencies [[`2d8716a`](https://github.com/santi020k/santi020k-theme/commit/2d8716a28fa5a7ef64c24170997af4e7b0bf5368), [`2d8716a`](https://github.com/santi020k/santi020k-theme/commit/2d8716a28fa5a7ef64c24170997af4e7b0bf5368), [`2d8716a`](https://github.com/santi020k/santi020k-theme/commit/2d8716a28fa5a7ef64c24170997af4e7b0bf5368), [`2d8716a`](https://github.com/santi020k/santi020k-theme/commit/2d8716a28fa5a7ef64c24170997af4e7b0bf5368), [`2d8716a`](https://github.com/santi020k/santi020k-theme/commit/2d8716a28fa5a7ef64c24170997af4e7b0bf5368)]:
  - @santi020k/theme@2.0.0

## 1.0.2

### Patch Changes

- [`53ae3b7`](https://github.com/santi020k/santi020k-theme/commit/53ae3b77d0c96a6f58d590436f5bfe90987f0261) - Explicitly dispatch the Terminal release workflow after creating its tag so GitHub Actions does not suppress the follow-up run created with `GITHUB_TOKEN`.

## 1.0.1

### Patch Changes

- [`226883f`](https://github.com/santi020k/santi020k-theme/commit/226883f07ec185b237f52618744fbd7c253f59ec) - Make terminal releases compatible with Homebrew 6 formula auditing, allow manual runs to recover an interrupted tag release, and create release tags from package-version changes instead of registry-specific publish output.

## 1.0.0

### Major Changes

- [#28](https://github.com/santi020k/santi020k-theme/pull/28) [`e74d8bb`](https://github.com/santi020k/santi020k-theme/commit/e74d8bbaeb84a589dfb1ef08d749a66559d1a116) Thanks [@santi020k](https://github.com/santi020k)! - Add complete dark and light iTerm2 and Starship presets, launch the unified Terminal product website, and promote the new terminal surface from the theme-family hub.

### Minor Changes

- [#28](https://github.com/santi020k/santi020k-theme/pull/28) [`e74d8bb`](https://github.com/santi020k/santi020k-theme/commit/e74d8bbaeb84a589dfb1ef08d749a66559d1a116) Thanks [@santi020k](https://github.com/santi020k)! - Add the Homebrew-managed `santi020k-terminal` CLI and formula release pipeline while keeping the hosted installer as an alternative installation path.

- [#28](https://github.com/santi020k/santi020k-theme/pull/28) [`e74d8bb`](https://github.com/santi020k/santi020k-theme/commit/e74d8bbaeb84a589dfb1ef08d749a66559d1a116) Thanks [@santi020k](https://github.com/santi020k)! - Add a curated, one-command Zsh setup with Homebrew-managed plugins, modern CLI tools, safe config integration, and automatic Santi020k Starship theming.

- [#28](https://github.com/santi020k/santi020k-theme/pull/28) [`e74d8bb`](https://github.com/santi020k/santi020k-theme/commit/e74d8bbaeb84a589dfb1ef08d749a66559d1a116) Thanks [@santi020k](https://github.com/santi020k)! - Add guided and reproducible configuration, Bash and Fish integrations, automatic WezTerm and Windows Terminal installation, portable settings, Nerd Font diagnostics, custom prompt generation, SSH-aware prompts, and a live accessible web configurator.

- [#28](https://github.com/santi020k/santi020k-theme/pull/28) [`e74d8bb`](https://github.com/santi020k/santi020k-theme/commit/e74d8bbaeb84a589dfb1ef08d749a66559d1a116) Thanks [@santi020k](https://github.com/santi020k)! - Add rich, portable, and minimal Starship presets, shared prompt metadata, parsed TOML and runtime validation, generated-file drift checks, and dark/light visual references.

- [#28](https://github.com/santi020k/santi020k-theme/pull/28) [`e74d8bb`](https://github.com/santi020k/santi020k-theme/commit/e74d8bbaeb84a589dfb1ef08d749a66559d1a116) Thanks [@santi020k](https://github.com/santi020k)! - Add preset selection, terminal color installation helpers, status and migration commands, interactive repair, and native shell completions while hardening Homebrew releases with reproducible archives and immutable assets.

- [#28](https://github.com/santi020k/santi020k-theme/pull/28) [`e74d8bb`](https://github.com/santi020k/santi020k-theme/commit/e74d8bbaeb84a589dfb1ef08d749a66559d1a116) Thanks [@santi020k](https://github.com/santi020k)! - Add instant web previews, settings recipes, compatibility and accessibility evidence, downloadable wallpapers, generated terminal ports, and a contributor port starter.

### Patch Changes

- [#28](https://github.com/santi020k/santi020k-theme/pull/28) [`e74d8bb`](https://github.com/santi020k/santi020k-theme/commit/e74d8bbaeb84a589dfb1ef08d749a66559d1a116) Thanks [@santi020k](https://github.com/santi020k)! - Clarify the Starship manual installation copy on the terminal theme website.

- [#28](https://github.com/santi020k/santi020k-theme/pull/28) [`e74d8bb`](https://github.com/santi020k/santi020k-theme/commit/e74d8bbaeb84a589dfb1ef08d749a66559d1a116) Thanks [@santi020k](https://github.com/santi020k)! - Fix iTerm2 asset lookup and WezTerm color installation on case-sensitive filesystems by preserving title-cased palette filenames.

- Updated dependencies [[`e74d8bb`](https://github.com/santi020k/santi020k-theme/commit/e74d8bbaeb84a589dfb1ef08d749a66559d1a116), [`e74d8bb`](https://github.com/santi020k/santi020k-theme/commit/e74d8bbaeb84a589dfb1ef08d749a66559d1a116)]:
  - @santi020k/theme@1.2.0
