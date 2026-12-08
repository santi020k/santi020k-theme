#!/usr/bin/env bash
set -euo pipefail

if [[ $# == 0 ]]; then
  echo 'No legacy Pages projects selected; skipping redirects.'
  exit 0
fi

all_projects=(santi020k-vscode-theme santi020k-chrome-theme santi020k-terminal-theme santi020k-zed-theme santi020k-codex-theme)
projects=("$@")
if [[ "${1:-}" == --all && $# == 1 ]]; then
  projects=("${all_projects[@]}")
fi

# Validate the entire selection before starting any deployment.
for project in "${projects[@]}"; do
  case "$project" in
    santi020k-vscode-theme|santi020k-chrome-theme|santi020k-terminal-theme|santi020k-zed-theme|santi020k-codex-theme) ;;
    *) echo "Unknown legacy Pages project: $project" >&2; exit 2 ;;
  esac
done


# Different Cloudflare projects can deploy independently. Await every process so
# one failed redirect deployment cannot be hidden by a later successful job.
children=()
for project in "${projects[@]}"; do
  pnpm exec wrangler pages deploy "cloudflare/legacy-pages/$project" --project-name="$project" --branch=main &
  children+=("$!")
done
status=0
for child in "${children[@]}"; do
  if ! wait "$child"; then status=1; fi
done
exit "$status"
