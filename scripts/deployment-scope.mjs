import { execFileSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

import { gitEnvironment } from './ci-scope.mjs'

export const legacyProjects = [
  'santi020k-vscode-theme',
  'santi020k-chrome-theme',
  'santi020k-terminal-theme',
  'santi020k-zed-theme',
  'santi020k-codex-theme'
]

const sharedTooling = new Set([
  'scripts/deploy-legacy-pages.sh',
  'scripts/deployment-scope.mjs',
  '.github/workflows/deploy-websites.yml'
])
const websiteInputs =
  /^(?:apps\/(?:website|vscode-website|chrome-website|codex-website|terminal-website|zed-website)\/|artwork\/|packages\/(?:theme|theme-core|santi020k-(?:chrome|codex|terminal|zed|raycast|slack|jetbrains|xcode|obsidian|neovim)-theme)\/|packages\/santi020k-theme\/(?:src\/tokens\/vscode\/base-themes\/|scripts\/validate-themes\.mjs$)|scripts\/(?:build-theme-downloads|generate-wallpaper-downloads|generate-banner-downloads|sync-consolidated-site-assets|deployment-scope)\.mjs$|scripts\/lib\/(?:port-palette|color-contrast)\.mjs$|docs\/iphone-setup\.md$|(?:package\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|turbo\.json|LICENSE)$|\.github\/workflows\/deploy-websites\.yml$)/u

export const classifyDeployment = (paths, { full = false } = {}) => {
  const refreshRedirects = full || paths.some(path => sharedTooling.has(path))
  const legacy = refreshRedirects
    ? [...legacyProjects]
    : legacyProjects.filter(project => paths.some(path => path.startsWith(`cloudflare/legacy-pages/${project}/`)))

  for (const path of paths.filter(value => value.startsWith('cloudflare/legacy-pages/'))) {
    if (!legacyProjects.some(project => path.startsWith(`cloudflare/legacy-pages/${project}/`)))
      throw new Error(`Unknown legacy Pages project: ${path}`)
  }

  // There is one website artifact and one Pages deployment. Product changes may
  // require rebuilding it, but never imply republishing unchanged legacy projects.
  const website = full || paths.some(path => websiteInputs.test(path))

  return { website, legacy }
}

export const planDeployment = ({ cwd = process.cwd(), base, head = 'HEAD', full = false, env = process.env } = {}) => {
  if (full) return classifyDeployment([], { full: true })

  const git = args =>
    execFileSync('git', ['--no-pager', ...args], {
      cwd,
      env: gitEnvironment(env),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    })

  try {
    const before = git(['rev-parse', '--verify', '--end-of-options', `${base}^{commit}`]).trim()
    const after = git(['rev-parse', '--verify', '--end-of-options', `${head}^{commit}`]).trim()

    // A stale queued run or rewritten main must not deploy an older/unrelated tree.
    git(['merge-base', '--is-ancestor', before, after])

    const paths = git(['diff', '--no-renames', '--name-only', '-z', before, after, '--']).split('\0').filter(Boolean)

    return classifyDeployment(paths)
  } catch (cause) {
    // Never silently skip a redirect change or refresh all redirects on an
    // ordinary push. Dispatch is the explicit full-refresh recovery path.
    throw new Error(
      'Cannot determine deployment scope; retry with available history or use workflow_dispatch for a full refresh.',
      { cause }
    )
  }
}

const readHistoryPage = async response => {
  if (!response.ok) throw new Error(`Deployment history lookup failed (HTTP ${response.status}).`)

  const data = await response.json()

  if (!Number.isSafeInteger(data.total_count) || data.total_count < 0 || !Array.isArray(data.workflow_runs))
    throw new Error('Invalid deployment history response.')

  return data
}

const addHistoryRuns = (runs, ids, page) => {
  for (const run of page) {
    if (!Number.isSafeInteger(run.id) || ids.has(run.id)) throw new Error('Invalid or duplicate deployment run.')

    ids.add(run.id)

    runs.push(run)
  }
}

const isDeploymentRun = run => run.head_branch === 'main' && ['push', 'workflow_dispatch'].includes(run.event)
const isSuccessfulDeployment = (run, currentRun) =>
  String(run.id) !== currentRun && run.status === 'completed' && run.conclusion === 'success'
const isUncertainDeployment = run => run.conclusion !== 'success' && (run.status === 'completed' || run.run_attempt > 1)

const selectSuccessfulDeployment = (runs, currentRun) => {
  const successful = runs.filter(run => isSuccessfulDeployment(run, currentRun))

  for (const run of successful) {
    if (!/^[a-f\d]{40}$/u.test(run.head_sha ?? '') || !Number.isFinite(Date.parse(run.updated_at)))
      throw new Error('Invalid successful deployment metadata.')
  }

  // updated_at reflects rerun completion, unlike run ID or creation order.
  successful.sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at))

  const latest = successful[0]

  if (latest && successful.some(run => run.updated_at === latest.updated_at && run.head_sha !== latest.head_sha))
    throw new Error('Ambiguous latest successful deployment.')

  return latest ?? null
}

const selectDeploymentHistory = (runs, currentRun) => {
  const deployments = runs.filter(isDeploymentRun)

  for (const run of deployments) {
    if (!Number.isFinite(Date.parse(run.updated_at))) throw new Error('Invalid deployment attempt timestamp.')
  }

  const latest = selectSuccessfulDeployment(deployments, currentRun)
  // A failed/canceled attempt may have published only some targets. A net diff
  // from the last success misses targets subsequently reverted to that success.
  const recovery =
    latest !== null &&
    deployments.some(run => isUncertainDeployment(run) && Date.parse(run.updated_at) >= Date.parse(latest.updated_at))

  return { base: latest?.head_sha ?? null, recovery }
}

const isRerun = env => {
  const attempt = Number(env.GITHUB_RUN_ATTEMPT ?? 1)

  if (!Number.isSafeInteger(attempt) || attempt < 1) throw new Error('Invalid deployment run attempt.')

  // The runs API replaces previous attempts' status; this run may already have
  // partially published even when its own previous attempt is no longer listed.
  return attempt > 1
}

const historyContext = env => {
  const { GITHUB_REPOSITORY: repository, GITHUB_RUN_ID: currentRun, GH_TOKEN: token } = env

  if (!/^[\w.-]+\/[\w.-]+$/u.test(repository ?? '') || !/^\d+$/u.test(currentRun ?? '') || !token)
    throw new Error('Missing deployment history lookup context.')

  return { repository, currentRun, token, apiUrl: env.GITHUB_API_URL || 'https://api.github.com' }
}

export const deploymentHistory = async ({ env = process.env, fetchRuns = globalThis.fetch } = {}) => {
  const { repository, currentRun, token, apiUrl } = historyContext(env)
  const runs = []
  const ids = new Set()
  let total

  // Do not filter the API request: filtered run searches are capped at 1,000.
  // Inspect every page because an old run can be rerun after newer deployments.
  for (let page = 1; ; page++) {
    const response = await fetchRuns(
      `${apiUrl}/repos/${repository}/actions/workflows/deploy-websites.yml/runs?per_page=100&page=${page}`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${token}`,
          'X-GitHub-Api-Version': '2022-11-28'
        },
        signal: AbortSignal.timeout(30_000)
      }
    )

    const data = await readHistoryPage(response)

    total ??= data.total_count

    if (data.total_count !== total) throw new Error('Deployment history changed during lookup; retry.')

    addHistoryRuns(runs, ids, data.workflow_runs)

    if (runs.length === total) break

    if (!data.workflow_runs.length || runs.length > total) throw new Error('Incomplete deployment history response.')
  }

  return selectDeploymentHistory(runs, currentRun)
}

export const planWorkflowDeployment = async ({ cwd = process.cwd(), env = process.env, fetchRuns } = {}) => {
  if (env.GITHUB_EVENT_NAME === 'workflow_dispatch') return planDeployment({ full: true })

  if (env.GITHUB_EVENT_NAME !== 'push' || !/^[a-f\d]{40}$/u.test(env.DEPLOY_HEAD_SHA ?? ''))
    throw new Error('Invalid deployment event or head commit.')

  const { base, recovery } = await deploymentHistory({ env, fetchRuns })
  const rerun = isRerun(env)
  const plan = planDeployment({ cwd, env, base, head: env.DEPLOY_HEAD_SHA, full: base === null })

  // Validate the baseline/current comparison even when recovering. Historical
  // failed heads need not be available: the full refresh overwrites all targets.
  return recovery || rerun ? classifyDeployment([], { full: true }) : plan
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const plan = await planWorkflowDeployment()

  console.log(JSON.stringify(plan))

  if (process.env.GITHUB_OUTPUT)
    appendFileSync(process.env.GITHUB_OUTPUT, `website=${plan.website}\nlegacy=${JSON.stringify(plan.legacy)}\n`)
}
