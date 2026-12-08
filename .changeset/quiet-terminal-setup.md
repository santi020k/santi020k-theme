---
"santi020k-terminal-theme": patch
---

Make terminal setup safer and easier to troubleshoot: exclude insecure Zsh completion paths, including symlinked entries beneath writable parents, without interactive startup prompts. Bootstrap completion audits only from checked function files and ancestors, report insecure paths in doctor, and offer consent-based, non-recursive repairs for user-owned Homebrew directories. Explain active Nerd Font selection and prompt glyph requirements, validate configuration before writing files, and route the hosted installer through the versioned Homebrew CLI.

Scope CI validation and release publishing to changed workspaces and their consumers, and deploy legacy redirects only when their own inputs change. Run terminal type checks and CLI, installer, and completion-security tests before publishing the Homebrew release. Correct dependency-audit counting for advisories affecting multiple installed versions, and update vulnerable cross-spawn, ws, and minimatch dependencies without lowering the security threshold.
