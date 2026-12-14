#!/usr/bin/env bash
set -euo pipefail

# Validates the pull request title and changeset requirement from live GitHub data,
# so a re-run after a title or label edit never checks a stale event payload.
: "${PR_NUMBER:?Set PR_NUMBER to the pull request number}"
: "${GITHUB_REPOSITORY:?Set GITHUB_REPOSITORY to owner/name}"

metadata="$(gh pr view "$PR_NUMBER" --repo "$GITHUB_REPOSITORY" --json title,labels,headRefName)"

jq --raw-output '.title' <<<"$metadata" | pnpm exec commitprompt validate --input -

branch="$(jq --raw-output '.headRefName' <<<"$metadata")"
if [[ "$branch" == release/v* ]]; then
  # A product release branch can still contain a normal pending changeset.
  # A prepared release must match an actual product version change versus main.
  for product in santi020k-theme santi020k-terminal-theme; do
    version="$(node -p "require('./packages/$product/package.json').version")"
    previous_version="$(git show "origin/main:packages/$product/package.json" | node -e 'let input = ""; process.stdin.on("data", chunk => input += chunk); process.stdin.on("end", () => console.log(JSON.parse(input).version))' 2>/dev/null)" || previous_version=''
    if [[ "$branch" == "release/v$version" && -n "$previous_version" && "$version" != "$previous_version" ]]; then
      echo "Prepared $product release version matches; Changesets have already been consumed."
      exit 0
    fi
  done
  echo 'Ordinary release branch; checking pending Changesets.'
fi

if [[ "$branch" == changeset-release/* ]]; then
  node scripts/check-theme-versions.mjs
  echo 'Changesets release pull request; a changeset is not required.'
  exit 0
fi

if jq --exit-status 'any(.labels[]; .name == "skip-changelog")' <<<"$metadata" >/dev/null; then
  echo 'skip-changelog label present; a changeset is not required.'
  exit 0
fi

plan="$(mktemp)"
trap 'rm -f "$plan"' EXIT
pnpm changeset status --since=origin/main --output "$plan"
node scripts/check-theme-versions.mjs "$plan"
