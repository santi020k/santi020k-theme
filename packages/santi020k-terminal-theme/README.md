<p align="center">
  <a href="https://github.com/santi020k/santi020k-theme/blob/main/README.md">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/santi020k/santi020k-theme/main/docs/assets/readme/workspace-dark.svg">
      <img src="https://raw.githubusercontent.com/santi020k/santi020k-theme/main/docs/assets/readme/workspace-light.svg" alt="Santi020k Theme — Calm contrast. A violet thread through your tools." width="1200" height="220">
    </picture>
  </a>
</p>

<h1 align="center">Terminal theme</h1>

<p align="center">
  <a href="https://github.com/santi020k/santi020k-theme/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-13967e?style=flat-square" alt="License: MIT"></a>
  <a href="https://github.com/santi020k/santi020k-theme/blob/main/packages/santi020k-terminal-theme/package.json"><img src="https://img.shields.io/badge/workspace-Private-6319be?style=flat-square" alt="Workspace: Private"></a>
</p>

<p align="center">
  <a href="../../README.md">Project overview</a> ·
  <a href="package.json">Package manifest</a> ·
  <a href="CHANGELOG.md">Changelog</a> ·
  <a href="#resources">Resources</a>
</p>

<details>
<summary>On this page</summary>

- [Powerful Zsh setup](#powerful-zsh-setup)
- [Homebrew releases](#homebrew-releases)
- [Transparent iTerm2 profiles](#transparent-iterm2-profiles)
- [Automatic light and dark mode](#automatic-light-and-dark-mode)
- [Build and validate](#build-and-validate)
- [Generated color presets](#generated-color-presets)
- [Resources](#resources)

</details>

The terminal edition of Santi020k Theme combines matching terminal colors and a Powerline-style prompt:

- `iterm2/`: generated dark and light iTerm2 color presets.
- `starship/`: generated rich, portable, and minimal Starship configurations in dark and light.
- `zsh/`, `bash/`, and `fish/`: managed shell integration with automatic appearance selection.
- `zsh/install.zsh`: a one-command macOS installer for the curated Zsh setup.
- `zsh/santi020k.zsh`: completions, history, key bindings, plugin loading, and tool initialization.

Visit the [Terminal website](https://theme.santi020k.com/terminal/), [guided setup](https://theme.santi020k.com/terminal/configure/), or [installation guide](https://theme.santi020k.com/terminal/docs/). Product source lives in [santi020k/santi020k-theme](https://github.com/santi020k/santi020k-theme); Homebrew packaging lives in [santi020k/homebrew-tap](https://github.com/santi020k/homebrew-tap).

The default rich presets use Nerd Font icons and relaxed segment padding. Portable presets replace application icons with plain labels, while minimal presets remove runtime modules and use tighter spacing. For matching physical scale in iTerm2, use CaskaydiaCove Nerd Font at 15 pt with approximately 110% vertical spacing.

| Preset          | Dark                           | Light                           | Font requirement       |
| --------------- | ------------------------------ | ------------------------------- | ---------------------- |
| Rich icons      | `santi020k-dark.toml`          | `santi020k-light.toml`          | Nerd Font              |
| Portable labels | `santi020k-dark-portable.toml` | `santi020k-light-portable.toml` | Powerline-capable font |
| Minimal         | `santi020k-dark-minimal.toml`  | `santi020k-light-minimal.toml`  | Powerline-capable font |

## Powerful Zsh setup

The recommended installation uses the `santi020k-terminal` formula from the shared `santi020k/tap` Homebrew tap:

```sh
brew install santi020k/tap/santi020k-terminal &&
brew install --cask font-caskaydia-cove-nerd-font &&
santi020k-terminal configure
```

Select **CaskaydiaCove Nerd Font** in your terminal profile after installing it; Homebrew cannot select the active font. For a non-interactive shell-only setup, use `santi020k-terminal install`; for reproducible configuration, use `santi020k-terminal configure zsh rich iterm2 dark` (replace the terminal and palette as needed).

The CLI installs managed configuration and also provides preset selection, terminal color helpers, health checks, repair, migrations, and status reporting. Homebrew installs native completions for Zsh, Bash, and Fish.

```sh
santi020k-terminal preset list
santi020k-terminal preset use portable
santi020k-terminal colors list
santi020k-terminal colors install iterm2 dark
santi020k-terminal status
santi020k-terminal preview dark
santi020k-terminal doctor --fix
santi020k-terminal configure
santi020k-terminal config export
santi020k-terminal prompt build work nodejs,python,rust dark
```

`configure` guides an interactive install, or accepts `SHELL PRESET TERMINAL PALETTE` for reproducible setup. `preset use` switches the rich, portable, or minimal Starship configuration while preserving automatic macOS light/dark selection. `colors install` supports every packaged terminal, backs up files it changes, and accepts `--dry-run`. `config export` and `config import` move choices between machines. `prompt build` creates a custom runtime-module selection without changing generated presets. `doctor` checks the recommended Nerd Font and can offer its Homebrew cask during repair.

The prompt shows an `ssh` segment only when `SSH_CONNECTION` is present, making remote sessions recognizable without adding noise locally. Set `SANTI020K_THEME=dark` or `light` to override automatic appearance selection in Bash or Fish.

Homebrew owns the formula and its dependencies; the explicit `install` command keeps shell configuration changes reviewable.

The hosted install script remains available as an alternative. It now delegates to the same versioned Homebrew formula and CLI instead of downloading separate configuration files. The formula installs Starship, Zsh autosuggestions, syntax highlighting, extra completions, fzf, zoxide, eza, bat, ripgrep, fd, jq, and git-delta. Both paths keep managed configuration in `~/.config/santi020k-terminal`, preserve the rest of `.zshrc`, and are safe to run again. Extra script arguments are forwarded to the CLI (for example, `zsh -s -- configure zsh rich ghostty dark`).

```sh
curl --proto '=https' --tlsv1.2 -fsSL https://terminal.santi020k.com/zsh/install.zsh | zsh
```

Review `zsh/install.zsh` before running it. Homebrew is required and is intentionally not installed automatically.

## Troubleshooting setup

### Insecure Zsh completion directories

Run `autoload -Uz compaudit; compaudit` in the affected terminal. The managed setup excludes insecure completion paths without prompting or trusting their contents. `santi020k-terminal doctor` reports affected paths; `santi020k-terminal doctor --fix` asks before removing group/other write permission from audited Homebrew directories owned by your account. `--fix --yes` opts into those repairs and existing dependency/font installations. Repairs are non-recursive, skip symlinked or foreign-owned paths, and never use `sudo`.

For the common `/opt/homebrew/share` case, inspect `ls -ld /opt/homebrew /opt/homebrew/share`. If the reported directory is owned by you and group/other-writable, `chmod go-w /opt/homebrew/share` is the targeted manual fix. Rerun `compaudit` to confirm. Review ownership problems separately; do not recursively change `/opt/homebrew` or disable Zsh security checks. Other shell frameworks that initialize completions before this setup may still prompt until permissions are repaired.

### Boxes, question marks, or broken prompt separators

Font installation and font selection are separate steps. Run `brew install --cask font-caskaydia-cove-nerd-font`, then select **CaskaydiaCove Nerd Font**:

- **iTerm2:** Settings → Profiles → Text → Font. If a separate non-ASCII font is enabled, select the Nerd Font there too, or disable that override.
- **Apple Terminal:** Settings → Profiles → Text → Font; edit the profile used by new windows.
- **VS Code:** set `terminal.integrated.fontFamily` to `CaskaydiaCove Nerd Font`.
- **Other terminals:** set the active profile's font family to the installed Nerd Font.

Open a new tab after changing the font. `doctor` can detect an installed font, but cannot verify which font your terminal is rendering. `santi020k-terminal preset use portable` removes application icons; portable and minimal presets still require Powerline glyphs and are not ASCII fallbacks.

## Homebrew releases

`pnpm --filter santi020k-terminal-theme run package` creates a versioned release archive, SHA-256 metadata, and `santi020k-terminal.rb` formula under `dist/`. After a version merge, the release workflow creates `santi020k-terminal-v<version>` and dispatches Terminal publication from protected `main` with the exact merged commit. The Terminal workflow verifies that commit and tag, publishes the archive, and updates `santi020k/homebrew-tap` using the `HOMEBREW_TAP_TOKEN` repository secret. For recovery, dispatch `terminal-release.yml` on `main` with `release_commit` set to the original merged release SHA; matching published archives are reused.

## Transparent iTerm2 profiles

Starship emits solid RGB backgrounds for every Powerline segment. If the segment text backgrounds look translucent while the separator arrows stay solid, open iTerm2 Settings → Profiles → Window and enable **Keep background colors opaque**. You can still use any Background Transparency value for the terminal canvas.

This is an iTerm2 profile preference and cannot be stored in an `.itermcolors` color preset.

## Automatic light and dark mode

The optional `zsh/santi020k-auto-theme.zsh` helper follows the macOS system appearance and the preset stored by `santi020k-terminal preset use`. It sets `STARSHIP_CONFIG` at startup and before every prompt, allowing an open Zsh session to follow appearance or preset changes.

Detection follows macOS rather than an independently selected iTerm2 profile color preset.

## Build and validate

```sh
pnpm run build:themes
pnpm --filter santi020k-terminal-theme run sync:themes
pnpm --filter santi020k-terminal-theme run build
node apps/terminal-website/scripts/sync-themes.mjs
pnpm --filter santi020k-terminal-theme run validate
```

Run these commands from the repository root. The terminal background, foreground, cursor, selection, and ANSI colors come from the VS Code base themes. Edit `palettes.mjs` for terminal-specific accents, `prompt-presets.mjs` for shared prompt metadata, and `scripts/build.mjs` for output mappings.

Validation checks contrast, parses every TOML file, compares generated assets with website downloads, and renders smoke prompts when the Starship CLI is installed.

## Generated color presets

| Terminal         | Directory           |
| ---------------- | ------------------- |
| iTerm2           | `iterm2/`           |
| Ghostty          | `ghostty/`          |
| Kitty            | `kitty/`            |
| WezTerm          | `wezterm/`          |
| Windows Terminal | `windows-terminal/` |
| Alacritty        | `alacritty/`        |

## Resources

[Project overview](../../README.md) · [Contributing](../../CONTRIBUTING.md) · [License](../../LICENSE)
