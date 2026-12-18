# Contributing

## Setup

```bash
pnpm install --frozen-lockfile
```

## Quality and Git hooks

Install the Quality CLI release pinned in `.quality-version` (4.1.0), then activate the
hooks declared in `quality.yml`:

```bash
pnpm run hooks:install   # quality hooks install
quality hooks status
```

The managed launchers run these steps:

- `pre-commit`: `pawl check --changed` on the files the commit contains.
- `commit-msg`: `quality commit check`, which reads the rules in `.commitlintrc.json`.
  Commitprompt (`pnpm run commit`) follows the same rules.
- `pre-push`: the full dependency audit followed by `pnpm run validate`.

Keep the hooks enabled and correct failures before committing or pushing. If an older
checkout still sets `core.hooksPath` to `.husky/_`, run `git config --unset core.hooksPath`
before installing.

`pnpm run quality:check` runs every gate in `quality.yml`: Pawl, Astro Doctor for the six
Astro apps, the social image check, the dependency audit and `pnpm run validate:repo`, then
audits the built site's metadata. CI installs the same Quality release through
`.github/actions/setup-quality`.

## Validate Changes

Run the full validation before opening a PR or publishing:

```bash
pnpm run validate
```

This runs Pawl and Astro Doctor, then checks types, theme output, accessibility, SEO, spelling, tests, unused code, and package readiness; builds the consolidated website; and packages the VS Code extension locally. Run `pnpm run audit:dependencies` for the complete dependency gate. It blocks every advisory at low severity or above. The [MSAL regression tests](scripts/check-msal.mjs) exercise the publishing tools' installed dependency in both CommonJS and ES modules.

For a faster package metadata check, run:

```bash
pnpm run validate:marketplace
```

## Brand Consistency

Read [`docs/brand-guidelines.md`](docs/brand-guidelines.md) before changing colors, product copy, screenshots, icons, website UI, store metadata, or shared assets. That file is the canonical brand source of truth across all packages and apps.

## Change files

For user-visible changes, add a change file to `.changeset/`:

```bash
pnpm run changeset   # runs quality release add
```

Use `patch` for fixes, `minor` for new theme coverage or project capabilities, and `major` only for breaking marketplace or compatibility changes.

### Theme family versions

The 11 themes and both shared libraries in `packages/` share one major version.
The first coordinated release is 5.0.0. Each product can then ship its own fixes
and features. For example, Terminal can move from 5.0.0 to 5.0.1 while VS Code
stays at 5.2.0. The six sites in `apps/` keep their own versions.

- Add patch or minor change files only for the workspaces you changed. Quality
  handles updates required by workspace dependencies.
- For a new family major, include every theme and both libraries in a major change file.
- Preview the plan with `quality release status`. The PR check and
  `pnpm run version:sync` reject a split major.

## Environment Files

- `.infisical.json` identifies the project and the `dev` environment for local work. Use the authenticated Infisical CLI to inject needed values at runtime, for example `infisical run --env=dev -- pnpm run site:dev`.
- `.env.example` documents variable names and safe placeholders. Never copy secret values into tracked files or command output. Existing ignored local files must remain private.
- Visual Studio Marketplace uses GitHub Actions OIDC. Only Open VSX needs a registry secret (`OVSX_PAT`).
- The Chrome Web Store release uses the `CHROME_WEBSTORE_*` variables.
- The only production website deployment is `apps/website/dist/` on `theme.santi020k.com`. Former product subdomains redirect to their corresponding routes. See [the website guide](apps/website/WEBSITE.md).

## Local Extension Testing

Open this repository in VS Code and press `F5` to launch an Extension Development Host. After editing a theme file, reload the development host window to see the latest colors.

The VS Code extension package lives in `packages/santi020k-theme`, the Chrome theme package lives in `packages/santi020k-chrome-theme`, the hub website lives in `apps/website`, the VS Code website lives in `apps/vscode-website`, and the Chrome website lives in `apps/chrome-website`.

Rehearse an in-place update with the previous and candidate VSIX files. Use the desktop
executable and its matching CLI. The smoke test installs both archives in a temporary
profile and verifies the active theme and preferred themes after the upgrade.

```bash
VSCODE_EXECUTABLE=/path/to/editor-desktop \
  pnpm --filter santi020k-theme run test:upgrade \
  /path/to/editor-cli /path/to/previous.vsix /path/to/candidate.vsix
```

## Release Checklist

Release preparation happens on `release/v<semver>` from current `main`. Preserve and inspect dirty work, branches, working trees, and stashes before consolidation. A patch release fixes behavior; a minor release adds coverage or capabilities.

- Run `pnpm run validate`
- Review the complete release diff independently and open a pull request into `main`
- Wait for current required checks and resolve review findings before merging
- `quality release pr` prepares the release pull request on `release/next`; `pnpm run version-packages` (`quality release version`) generates version and changelog changes, never hand-edit them
- Merge the release pull request after validation. The release workflow publishes the changed packages, then `quality release publish` creates their tags and GitHub Releases
- Verify the [Marketplace Trusted Publishing policy](https://marketplace.visualstudio.com/manage/publishers/santi020k/trustedpublishing) matches `santi020k/santi020k-theme`, workflow `release.yml`, and environment `release`. Keep this environment restricted to `main`.
- The release job needs `id-token: write`. It checks Marketplace access before npm uploads and requests a fresh credential for `vsce publish --oidc`.
- The release workflow publishes the same VSIX to Open VSX with `OVSX_PAT`
- The consolidated website deploys to Cloudflare Pages with `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and `CLOUDFLARE_PAGES_PROJECT_THEME_HUB`
- Publishing and production website dispatches accept only `main`; release-branch pushes run CI without publishing
- Verify tags, registry versions, downloadable artifacts, canonical routes, and sitemap after release; a passing workflow alone does not prove the published result
- Published version tags and artifacts are immutable. Recover with a new patch release. For a website regression, revert the source change through a reviewed PR and rerun the deployment workflow; preserve the previous Pages deployment until the replacement passes smoke checks

## Affected-project validation and deployment

`pnpm run ci:check` selects changed workspaces and their transitive consumers for
pull requests (including release branches) and main pushes. Pull requests use the
Git merge-base; pushes compare their exact before/after commits. Both sides of
renames and deletions count. Local `HEAD` comparisons also include staged,
unstaged, and untracked files. Set `CI_BASE_SHA` and optionally `CI_HEAD_SHA` to
preview the selected commands with `pnpm run ci:check --plan`.

For example, terminal-only changes validate and test the terminal package, its
website, and the consuming consolidated hub. They do not validate unrelated theme
ports, package the VS Code extension, or install native Neovim. Workspace
lifecycle hooks still generate the assets required by selected builds. Astro
Doctor checks the selected apps and Pawl lints the selected workspaces after the
builds; CI planning tests, dependency-security policy and spelling remain shared
contracts.

Shared tooling, root configuration, dependency changes, unknown paths, unavailable
history, manual CI dispatch, or `pnpm run ci:check --full` retain full validation.
Change file Markdown and spelling-dictionary edits alone do not expand workspace
scope. Dependency audits and native wallpaper checks can be skipped only when the
plan explicitly says they are unnecessary; the stable Required checks job rejects
failed or unplanned skipped jobs. Scheduled dependency audits remain independent.
The local pre-push hook still performs the complete audit and validation.

Release publication compares package versions with the merged commit's first
parent. Only versioned products are validated and published; a terminal-only bump
does not query npm or the VS Code registries. The dedicated macOS terminal workflow
runs terminal type checks, validation, security/CLI tests, and packaging before
updating Homebrew. Pending change files still go through the release pull request.
For recovery, dispatch the release workflow on `main` with the original merged
`release_commit`; explicit `full` recovery retains the legacy complete release.

There is one consolidated website artifact, so affected product pages rebuild and
deploy that site as a unit. Legacy redirect projects deploy only when their own
files change. Changes to shared redirect-deployment tooling or a manual website
dispatch refresh every legacy redirect. Once the serialized deployment job starts,
pushes query the deployment workflow's run history through the GitHub API and
compare against the most recently completed successful `main` push or manual
dispatch (including reruns), not the push event's `before` commit. GitHub can
replace pending concurrency runs even with `cancel-in-progress: false`; comparing
from the last success retains redirect edits from those canceled runs. A failed
or partially completed deployment does not advance that baseline. If an attempt
failed or was canceled at or after that success, the next deployment conservatively
refreshes the site and all redirects: an earlier attempt may have published a
target that the current commit reverts, leaving no net diff from the last success.
Completion timestamps, not run IDs or commit order, determine recovery, so failed
or canceled reruns of older commits are included. Rerunning the current workflow
also forces full recovery because the runs API replaces previous attempt status.
Ordinary pushes without uncertain attempts remain scoped to affected targets.

Recovery still checks the successful baseline and current head for available,
ancestral history. Failed attempt commits need not be available because full
recovery overwrites every target rather than comparing those historical trees.

A verified empty successful history triggers a full site and redirect deployment.
Failed, incomplete, or ambiguous history lookups fail closed. Unknown commits or
a baseline that is not an ancestor of the requested head also stop deployment,
rather than deploying a stale/unrelated comparison. Retry after a lookup failure;
use a manual website dispatch on current `main` for an explicit full recovery.
The history query requires only `actions: read` and the job's GitHub token.

If selection regresses, force full validation or revert the focused selection
change through a reviewed PR. Never replace a published version to recover.
