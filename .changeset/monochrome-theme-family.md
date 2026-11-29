---
"santi020k-theme": major
"@santi020k/theme": major
"@santi020k/theme-core": major
"santi020k-chrome-theme": minor
"santi020k-codex-theme": minor
"santi020k-jetbrains-theme": minor
"santi020k-neovim-theme": minor
"santi020k-obsidian-theme": minor
"santi020k-raycast-theme": minor
"santi020k-slack-theme": minor
"santi020k-terminal-theme": minor
"santi020k-xcode-theme": minor
"santi020k-zed-theme": minor
---

Adopt the v4 Monochrome design, matching the santi020k.com v6 era. Every theme moves its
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
