#!/usr/bin/env zsh
set -euo pipefail

if ! command -v brew >/dev/null 2>&1; then
  print -u2 'Homebrew is required. Install it from https://brew.sh, then run this command again.'
  exit 1
fi

# Use the versioned formula rather than downloading separate, potentially mismatched assets.
print 'Installing Santi020k Terminal and its curated shell dependencies…'
brew install santi020k/tap/santi020k-terminal

# Homebrew need not be on PATH in every new shell yet.
cli="$(brew --prefix)/bin/santi020k-terminal"
if [[ ! -x "$cli" ]]; then
  print -u2 "The installed CLI was not found at $cli. Run brew doctor and retry."
  exit 1
fi

if (( $# )); then
  exec "$cli" "$@"
fi
exec "$cli" install
