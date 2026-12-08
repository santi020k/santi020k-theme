import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { gitEnvironment } from './ci-scope.mjs'
import { classifyDeployment, lastSuccessfulDeployment, legacyProjects, planDeployment, planWorkflowDeployment } from './deployment-scope.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const historyEnv = { GITHUB_REPOSITORY: 'owner/theme', GITHUB_RUN_ID: '999', GH_TOKEN: 'fixture-only', GITHUB_EVENT_NAME: 'push', DEPLOY_HEAD_SHA: 'c'.repeat(40) }
const successfulRun = (overrides = {}) => ({ id: 1, head_branch: 'main', status: 'completed', conclusion: 'success', event: 'push', head_sha: 'a'.repeat(40), updated_at: '2026-12-01T00:00:00Z', ...overrides })
const historyResponse = runs => async () => ({ ok: true, json: async () => ({ total_count: runs.length, workflow_runs: runs }) })

test('terminal, product and shared website inputs deploy the one consolidated site without touching redirects', () => {
  for (const path of [
    'packages/santi020k-terminal-theme/package.json', 'apps/terminal-website/src/page.astro',
    'apps/website/src/page.astro', 'apps/zed-website/src/page.astro', 'artwork/banner.svg',
    'packages/theme/index.js', 'pnpm-lock.yaml', 'scripts/build-theme-downloads.mjs',
  ]) {
    assert.deepEqual(classifyDeployment([path]), { website: true, legacy: [] }, path)
  }
})

test('only actual changed redirect project files select a legacy Pages deployment', () => {
  for (const project of legacyProjects) {
    assert.deepEqual(classifyDeployment([`cloudflare/legacy-pages/${project}/_redirects`, 'README.md']), { website: false, legacy: [project] })
  }

  assert.deepEqual(classifyDeployment([
    'cloudflare/legacy-pages/santi020k-chrome-theme/_redirects',
    'cloudflare/legacy-pages/santi020k-terminal-theme/index.html',
    'cloudflare/legacy-pages/santi020k-terminal-theme/_redirects',
  ]), { website: false, legacy: ['santi020k-chrome-theme', 'santi020k-terminal-theme'] })

  assert.deepEqual(classifyDeployment(['cloudflare/README.md', 'cloudflare/legacy-website-redirects.csv']), { website: false, legacy: [] })

  assert.deepEqual(classifyDeployment([]), { website: false, legacy: [] })

  assert.throws(() => classifyDeployment(['cloudflare/legacy-pages/unknown/_redirects']), /Unknown legacy Pages project/u)
})

test('shared redirect tooling and explicit dispatch refresh every redirect project', () => {
  for (const path of ['scripts/deploy-legacy-pages.sh', 'scripts/deployment-scope.mjs', '.github/workflows/deploy-websites.yml']) {
    assert.deepEqual(classifyDeployment([path]).legacy, legacyProjects)
  }

  assert.equal(classifyDeployment(['scripts/deploy-legacy-pages.sh']).website, false)

  assert.deepEqual(classifyDeployment([], { full: true }), { website: true, legacy: legacyProjects })
})

test('A success, B canceled redirect move, C website push retains both redirects and one website deployment', async () => {
  const cwd = mkdtempSync(join(tmpdir(), 'theme-deploy-scope-'))
  const git = (...args) => execFileSync('git', ['--no-pager', ...args], { cwd, env: { ...gitEnvironment(), GIT_EDITOR: 'true' }, encoding: 'utf8', stdio: 'pipe' }).trim()

  const write = path => {
    mkdirSync(dirname(join(cwd, path)), { recursive: true })

    writeFileSync(join(cwd, path), 'redirect\n')
  }

  try {
    git('init', '-q')

    git('config', 'user.name', 'Deploy fixture')

    git('config', 'user.email', 'ci@example.test')

    write('cloudflare/legacy-pages/santi020k-chrome-theme/_redirects')

    git('add', '.')

    git('commit', '-qm', 'initial')

    const base = git('rev-parse', 'HEAD')

    mkdirSync(join(cwd, 'cloudflare/legacy-pages/santi020k-terminal-theme'), { recursive: true })

    git('mv', 'cloudflare/legacy-pages/santi020k-chrome-theme/_redirects', 'cloudflare/legacy-pages/santi020k-terminal-theme/_redirects')

    git('commit', '-qm', 'move redirect')

    const canceled = git('rev-parse', 'HEAD')

    assert.deepEqual(planDeployment({ cwd, base }), { website: false, legacy: ['santi020k-chrome-theme', 'santi020k-terminal-theme'] })

    write('apps/website/src/page.astro')

    git('add', '.')

    git('commit', '-qm', 'website change')

    const head = git('rev-parse', 'HEAD')
    const env = { ...historyEnv, DEPLOY_HEAD_SHA: head }
    const runs = [successfulRun({ id: 2, head_sha: canceled, conclusion: 'cancelled' }), successfulRun({ head_sha: base })]

    // The old event.before comparison loses B; the last-success comparison retains it.
    assert.deepEqual(planDeployment({ cwd, base: canceled, head }), { website: true, legacy: [] })

    assert.deepEqual(await planWorkflowDeployment({ cwd, env, fetchRuns: historyResponse(runs) }), { website: true, legacy: ['santi020k-chrome-theme', 'santi020k-terminal-theme'] })

    assert.throws(() => planDeployment({ cwd, base: head, head: base }), /Cannot determine deployment scope/u)

    git('checkout', '--orphan', 'unrelated')

    git('commit', '-qm', 'unrelated history')

    assert.throws(() => planDeployment({ cwd, base, head: 'HEAD' }), /Cannot determine deployment scope/u)

    assert.throws(() => planDeployment({ cwd, base: 'missing' }), /workflow_dispatch/u)

    assert.deepEqual(planDeployment({ cwd, full: true }), { website: true, legacy: legacyProjects })
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})

test('successful dispatches and old reruns count by completion time, not creation order', async () => {
  const runs = [
    successfulRun({ id: 8, head_sha: 'b'.repeat(40), updated_at: '2026-12-02T00:00:00Z' }),
    successfulRun({ id: 1, event: 'workflow_dispatch', updated_at: '2026-12-03T00:00:00Z' }),
    successfulRun({ id: 9, conclusion: 'failure', updated_at: '2026-12-04T00:00:00Z' }),
    successfulRun({ id: 10, head_branch: 'feature', updated_at: '2026-12-04T00:00:00Z' }),
    successfulRun({ id: 11, event: 'pull_request', updated_at: '2026-12-04T00:00:00Z' }),
    successfulRun({ id: 999, updated_at: '2026-12-04T00:00:00Z' }),
  ]

  assert.equal(await lastSuccessfulDeployment({ env: historyEnv, fetchRuns: historyResponse(runs) }), 'a'.repeat(40))
})

test('history pagination finds old reruns and uses an unfiltered workflow-specific read-only API request', async () => {
  const requests = []
  const runs = Array.from({ length: 100 }, (_, id) => successfulRun({ id: id + 2 }))

  const fetchRuns = async (url, options) => {
    requests.push(url)

    assert.equal(options.headers.Authorization, `Bearer ${historyEnv.GH_TOKEN}`)

    assert.equal(options.method, undefined)

    assert.ok(options.signal instanceof AbortSignal)

    return { ok: true, json: async () => ({ total_count: 101, workflow_runs: requests.length === 1 ? runs : [successfulRun({ id: 1, head_sha: 'b'.repeat(40), updated_at: '2026-12-02T00:00:00Z' })] }) }
  }

  assert.equal(await lastSuccessfulDeployment({ env: historyEnv, fetchRuns }), 'b'.repeat(40))

  assert.deepEqual(requests, [1, 2].map(page => `https://api.github.com/repos/owner/theme/actions/workflows/deploy-websites.yml/runs?per_page=100&page=${page}`))
})

test('verified absence of a successful deployment and explicit dispatch safely refresh everything', async () => {
  for (const runs of [[], [successfulRun({ conclusion: 'failure' })], [successfulRun({ conclusion: 'cancelled' })]]) {
    assert.deepEqual(await planWorkflowDeployment({ env: historyEnv, fetchRuns: historyResponse(runs) }), { website: true, legacy: legacyProjects })
  }

  assert.deepEqual(await planWorkflowDeployment({ env: { GITHUB_EVENT_NAME: 'workflow_dispatch' }, fetchRuns: () => assert.fail('Dispatch does not need history') }), { website: true, legacy: legacyProjects })
})

test('failed, incomplete, malformed, changing and ambiguous API history fails closed', async () => {
  const responses = [
    { ok: false, status: 403 },
    { ok: false, status: 500 },
    { ok: true, json: async () => ({}) },
    { ok: true, json: async () => ({ total_count: 1, workflow_runs: [] }) },
    { ok: true, json: async () => ({ total_count: 0, workflow_runs: [successfulRun()] }) },
  ]

  for (const response of responses) {
    await assert.rejects(planWorkflowDeployment({ env: historyEnv, fetchRuns: async () => response }))
  }

  for (const runs of [
    [successfulRun({ head_sha: 'unknown' })],
    [successfulRun({ updated_at: undefined })],
    [successfulRun(), successfulRun()],
    [successfulRun(), successfulRun({ id: 2, head_sha: 'b'.repeat(40) })],
  ]) {
    await assert.rejects(planWorkflowDeployment({ env: historyEnv, fetchRuns: historyResponse(runs) }))
  }

  let page = 0

  await assert.rejects(lastSuccessfulDeployment({ env: historyEnv, fetchRuns: async () => ({ ok: true, json: async () => ({ total_count: ++page === 1 ? 2 : 3, workflow_runs: [successfulRun({ id: page })] }) }) }), /changed during lookup/u)

  await assert.rejects(planWorkflowDeployment({ env: historyEnv, fetchRuns: async () => { throw new Error('Network unavailable') } }), /Network unavailable/u)

  await assert.rejects(planWorkflowDeployment({ env: { ...historyEnv, GH_TOKEN: '' }, fetchRuns: () => assert.fail('Missing credentials must not request history') }), /lookup context/u)

  await assert.rejects(planWorkflowDeployment({ env: { ...historyEnv, DEPLOY_HEAD_SHA: '' } }), /head commit/u)

  await assert.rejects(planWorkflowDeployment({ env: historyEnv, fetchRuns: historyResponse([successfulRun()]) }), /Cannot determine deployment scope/u)
})

test('redirect shell deploys only explicit projects, supports full refresh and rejects invalid selections before deploying', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'theme-selected-redirects-'))
  const calls = join(cwd, 'calls')

  try {
    writeFileSync(join(cwd, 'pnpm'), `#!/usr/bin/env bash\nprintf '%s\\n' "$6" >> "$TEST_CALLS"\n`)

    chmodSync(join(cwd, 'pnpm'), 0o755)

    for (const [args, expected, status] of [
      [[], [], 0],
      [['santi020k-terminal-theme'], ['santi020k-terminal-theme'], 0],
      [['santi020k-chrome-theme', 'santi020k-terminal-theme'], ['santi020k-chrome-theme', 'santi020k-terminal-theme'], 0],
      [['--all'], legacyProjects, 0],
      [['santi020k-terminal-theme', '../invalid'], [], 2],
      [['--all', 'santi020k-terminal-theme'], [], 2],
    ]) {
      writeFileSync(calls, '')

      const result = spawnSync('bash', [join(root, 'scripts/deploy-legacy-pages.sh'), ...args], {
        encoding: 'utf8', env: { ...process.env, PATH: `${cwd}:${process.env.PATH}`, TEST_CALLS: calls },
      })

      assert.equal(result.status, status, result.stderr)

      assert.deepEqual(readFileSync(calls, 'utf8').split('\n').filter(Boolean).sort(), expected.map(project => `--project-name=${project}`).sort())
    }
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})

test('website workflow gates every consolidated build/deploy and passes an explicit legacy project selection', () => {
  const workflow = readFileSync(join(root, '.github/workflows/deploy-websites.yml'), 'utf8')

  assert.match(workflow, /fetch-depth: 0/u)

  assert.match(workflow, /actions: read/u)

  assert.match(workflow, /cancel-in-progress: false/u)

  assert.match(workflow, /GH_TOKEN: \$\{\{ github\.token \}\}/u)

  assert.doesNotMatch(workflow, /DEPLOY_BASE_SHA|github\.event\.before/u)

  assert.ok(workflow.indexOf('Plan consolidated site and legacy redirects') > workflow.indexOf('jobs:'))

  assert.match(workflow, /run: node scripts\/deployment-scope\.mjs/u)

  for (const step of ['Build consolidated website', 'Validate website SEO and links', 'Deploy consolidated website to Cloudflare Pages']) {
    assert.equal(workflow.includes(`- name: ${step}\n        if: steps.scope.outputs.website == 'true'`), true, step)
  }

  assert.match(workflow, /LEGACY_PROJECTS: \$\{\{ steps\.scope\.outputs\.legacy \}\}/u)

  assert.match(workflow, /bash scripts\/deploy-legacy-pages\.sh "\$\{projects\[@\]\}"/u)

  assert.equal(workflow.match(/wrangler pages deploy apps\/website\/dist/gu).length, 1)
})
