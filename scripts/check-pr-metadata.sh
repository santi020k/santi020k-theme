#!/usr/bin/env bash
set -euo pipefail

# Validates the pull request title and change file requirement from live GitHub data,
# so a re-run after a title or label edit never checks a stale event payload.
: "${PR_NUMBER:?Set PR_NUMBER to the pull request number}"
: "${GITHUB_REPOSITORY:?Set GITHUB_REPOSITORY to owner/name}"

metadata="$(gh pr view "$PR_NUMBER" --repo "$GITHUB_REPOSITORY" --json title,labels,headRefName)"

# The squash commit takes the title, so it follows the commit-msg hook's .commitlintrc.json rules.
# `--message=` keeps a title that starts with "-" from being read as an option.
quality commit check --message="$(jq --raw-output '.title' <<<"$metadata")"

branch="$(jq --raw-output '.headRefName' <<<"$metadata")"
if [[ "$branch" == release/v* ]]; then
  # A product release branch can still contain a normal pending change file.
  # A prepared release must match an actual product version change versus main.
  for product in santi020k-theme santi020k-terminal-theme; do
    version="$(node -p "require('./packages/$product/package.json').version")"
    previous_version="$(git show "origin/main:packages/$product/package.json" | node -e 'let input = ""; process.stdin.on("data", chunk => input += chunk); process.stdin.on("end", () => console.log(JSON.parse(input).version))' 2>/dev/null)" || previous_version=''
    if [[ "$branch" == "release/v$version" && -n "$previous_version" && "$version" != "$previous_version" ]]; then
      echo "Prepared $product release version matches; the change files have already been consumed."
      exit 0
    fi
  done
  echo 'Ordinary release branch; checking pending change files.'
fi

if [[ "$branch" == release/next ]]; then
  node scripts/check-theme-versions.mjs
  echo 'Quality release pull request; a change file is not required.'
  exit 0
fi

if jq --exit-status 'any(.labels[]; .name == "skip-changelog")' <<<"$metadata" >/dev/null; then
  echo 'skip-changelog label present; a change file is not required.'
  exit 0
fi

plan="$(mktemp)"
trap 'rm -f "$plan"' EXIT
# Fails when a package changed since main without a change file.
quality release status --since origin/main --format json >"$plan"
node scripts/check-theme-versions.mjs "$plan"
