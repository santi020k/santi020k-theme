# Upgrading to Santi020k Theme 5

Version 5 brings the eleven themes and both shared npm packages to 5.0.0.
The update improves selection contrast across editors, adjusts active tabs in Chrome,
and updates Terminal colors. Each product can ship later minor and patch updates on its own schedule.

## Update your installation

- **VS Code and compatible editors.** Update `santi020k.santi020k-theme` from your usual extension registry.
  Keep your theme selection and personal color overrides. If a selection or diff still uses the old
  colors, check `workbench.colorCustomizations` for individual overrides.
  [VS Code installation](../packages/santi020k-theme/README.md#install)
- **Chrome and Zed.** Update the installed theme from its existing listing when 5.0.0 is available.
  The two Chrome listings and the Zed extension each have their own review process.
  [Chrome theme](https://theme.santi020k.com/chrome/) · [Zed theme](https://theme.santi020k.com/zed/)
- **Terminal.** Run `brew upgrade santi020k/tap/santi020k-terminal`, then `santi020k-terminal install zsh`
  to refresh your managed prompt files. Use `bash`, `fish`, or `all` in place of `zsh` if it matches
  your setup. The installer keeps the selected preset and backs up managed Zsh and Starship files
  it replaces. Run `santi020k-terminal status` to check the installed CLI and managed configuration versions.
  To refresh a previously imported terminal palette, use your terminal's existing import flow or
  `santi020k-terminal colors install` with your terminal and appearance.
  [Terminal setup](../packages/santi020k-terminal-theme/README.md#powerful-zsh-setup)
- **Manual themes.** Download the current files from the theme hub and follow the product's update
  instructions. In Obsidian, replace the Santi020k theme's CSS and manifest. In Neovim, replace
  `colors/santi020k.lua` and keep your existing activation line.
  [Theme hub](https://theme.santi020k.com/) · [Obsidian update](../packages/santi020k-obsidian-theme/README.md#update-or-remove) · [Neovim update](../packages/santi020k-neovim-theme/README.md#update-or-remove)
- **Shared npm packages.** Upgrade `@santi020k/theme` and any direct dependency on `@santi020k/theme-core`
  to v5. Replace imports under `@santi020k/theme/assets/wallpapers/` with direct gallery downloads
  or copy your chosen files into your app and import them locally. If you listed wallpapers through
  the package manifest, use your own list of local files or point users to the gallery. Keep your CSS,
  Shiki, Tailwind, and other bundled asset imports. If you use the palette helpers directly, refresh
  Chrome manifests to pick up the new tab colors. The Terminal helper now prefers `terminalCursor.foreground`
  and falls back to `editorCursor.foreground`.
  [Wallpaper migration](../packages/theme/README.md#wallpaper-imports) · [Gallery downloads](https://theme.santi020k.com/gallery/)

## Release sequence

`quality release pr` generates the release pull request and synchronizes the affected package and product
manifests. The merged version commit is the source for publication. Confirm 5.0.0 from VS Code
Marketplace, Open VSX, npm, and the Terminal Homebrew tap. Check the two Chrome listings and the Zed
registry separately while their reviews complete, and verify that the hub delivers the expected
manual downloads. Publish the announcement once its linked channels have the advertised versions.

Use the [release checklist](../CONTRIBUTING.md#release-checklist) for validation and the
[recovery steps](../CONTRIBUTING.md#affected-project-validation-and-deployment) for a failed
publication. Ship a new patch release for a regression in a published artifact.
