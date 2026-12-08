import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { gitEnvironment } from './ci-scope.mjs'
import { classifyDeployment, legacyProjects, planDeployment } from './deployment-scope.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))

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

test('push comparisons include both sides of redirect moves and fail closed on unknown history', () => {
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

    assert.deepEqual(planDeployment({ cwd, base }), { website: false, legacy: ['santi020k-chrome-theme', 'santi020k-terminal-theme'] })

    assert.throws(() => planDeployment({ cwd, base: 'missing' }), /workflow_dispatch/u)

    assert.deepEqual(planDeployment({ cwd, full: true }), { website: true, legacy: legacyProjects })
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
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

  assert.match(workflow, /run: node scripts\/deployment-scope\.mjs/u)

  for (const step of ['Build consolidated website', 'Validate website SEO and links', 'Deploy consolidated website to Cloudflare Pages']) {
    assert.equal(workflow.includes(`- name: ${step}\n        if: steps.scope.outputs.website == 'true'`), true, step)
  }

  assert.match(workflow, /LEGACY_PROJECTS: \$\{\{ steps\.scope\.outputs\.legacy \}\}/u)

  assert.match(workflow, /bash scripts\/deploy-legacy-pages\.sh "\$\{projects\[@\]\}"/u)

  assert.equal(workflow.match(/wrangler pages deploy apps\/website\/dist/gu).length, 1)
})
