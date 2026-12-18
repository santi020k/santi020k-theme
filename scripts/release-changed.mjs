import { execFileSync, spawnSync } from 'node:child_process'
import { appendFileSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

import { reportChangesetsRelease } from './changesets-release-output.mjs'
import { gitEnvironment } from './ci-scope.mjs'

const npmDirectories = ['packages/theme-core', 'packages/theme']
const vscodeDirectory = 'packages/santi020k-theme'
const chromeDirectory = 'packages/santi020k-chrome-theme'
const terminalDirectory = 'packages/santi020k-terminal-theme'
const products = ['chrome', 'terminal', 'zed', 'codex', 'raycast', 'slack', 'jetbrains', 'xcode', 'obsidian', 'neovim']
const directories = [...npmDirectories, vscodeDirectory, ...products.map(name => `packages/santi020k-${name}-theme`)]

// A legacy fallback does not authorize a separate Chrome or Terminal release
// without a version change confirmed in the committed manifests.
const fullPlan = (reason, changed = [], pendingChangesets = true) => ({
  mode: 'full',
  reason,
  changed: [...directories],
  npm: [...npmDirectories],
  vscode: true,
  chrome: changed.includes(chromeDirectory),
  terminal: changed.includes(terminalDirectory),
  neovim: true,
  pendingChangesets
})

const committedPaths = (git, commit, directory) =>
  git(['ls-tree', '-r', '--name-only', '-z', commit, '--', directory]).split('\0').filter(Boolean)

const packageVersionChanged = (git, directory, parent, commit) => {
  const previous = JSON.parse(git(['show', `${parent}:${directory}/package.json`]))
  const current = JSON.parse(git(['show', `${commit}:${directory}/package.json`]))

  if (
    typeof previous.version !== 'string' ||
    typeof current.version !== 'string' ||
    !current.name ||
    previous.name !== current.name
  )
    throw new Error('Unknown package metadata')

  return previous.version !== current.version
}

const readChangedVersions = (git, commit) => {
  const parent = git(['rev-parse', '--verify', `${commit}^1`]).trim()
  const paths = revision =>
    committedPaths(git, revision, 'packages').filter(path => /^packages\/[^/]+\/package\.json$/u.test(path))
  const manifests = [...new Set([...paths(parent), ...paths(commit)])]

  if (
    manifests.length !== directories.length ||
    manifests.some(path => !directories.includes(path.slice(0, -'/package.json'.length)))
  )
    throw new Error('Unknown package layout')

  return directories.filter(directory => packageVersionChanged(git, directory, parent, commit))
}

const changedPlan = (changed, pendingChangesets) => ({
  mode: 'changed',
  reason: 'Committed versions versus previous main commit',
  changed,
  npm: npmDirectories.filter(directory => changed.includes(directory)),
  vscode: changed.includes(vscodeDirectory),
  chrome: changed.includes(chromeDirectory),
  terminal: changed.includes(terminalDirectory),
  neovim: changed.includes('packages/santi020k-neovim-theme'),
  pendingChangesets
})

// Compare committed versions to the first parent on main, not changed source paths
// or event.before (which can span multiple unrelated pushes). Re-run the exact
// release commit for recovery so existing tags and immutable assets remain valid.
export const planRelease = ({ cwd = process.cwd(), head = 'HEAD', full = false, env = process.env } = {}) => {
  const git = args =>
    execFileSync('git', ['--no-pager', ...args], {
      cwd,
      env: gitEnvironment(env),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    })

  try {
    const commit = git(['rev-parse', '--verify', '--end-of-options', `${head}^{commit}`]).trim()
    const changed = readChangedVersions(git, commit)
    // Read the checked source before Changesets can switch to a generated branch.
    const pendingChangesets = committedPaths(git, commit, '.changeset').some(
      path => /^\.changeset\/[^/]+\.md$/u.test(path) && path !== '.changeset/README.md'
    )

    if (full) return fullPlan('Explicit full recovery requested', changed, pendingChangesets)

    return changedPlan(changed, pendingChangesets)
  } catch {
    return fullPlan('Unavailable history or package metadata')
  }
}

export const releaseTasks = plan => {
  if (plan.mode === 'full') return [['run', 'release']]

  const tasks = []

  for (const directory of plan.changed) {
    // The macOS terminal-release workflow owns validation, packaging and publication.
    if (directory === terminalDirectory) continue

    if (directory === vscodeDirectory) {
      tasks.push(
        ...['validate:themes', 'validate:marketplace', 'package', 'check:vsix'].map(script => [
          '--filter',
          `./${directory}`,
          'run',
          script
        ])
      )
    } else {
      tasks.push(['--filter', `./${directory}`, 'run', 'validate'])
    }

    if (npmDirectories.includes(directory)) {
      const tests =
        directory === 'packages/theme-core'
          ? ['scripts/tests/theme-core-utils.test.mjs']
          : [
              'scripts/tests/theme-assets.test.mjs',
              'scripts/tests/palette-colors.test.mjs',
              'scripts/tests/theme-typography.test.mjs'
            ]

      tasks.push(['exec', 'tsc', '-p', `${directory}/tsconfig.json`], ['exec', 'vitest', 'run', ...tests])
    }
  }

  return tasks
}

const runCommand = (command, args, options = {}) => {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options })

  if (result.error) throw result.error

  if (result.status !== 0) throw new Error(`${command} ${args.join(' ')} failed (${result.status ?? 'signal'})`)
}

const isNpmVersionPublished = async (pkg, env, request) => {
  const registry = env.NPM_CONFIG_REGISTRY || 'https://registry.npmjs.org/'
  const response = await request(new URL(encodeURIComponent(pkg.name), registry))

  if (!response.ok && response.status !== 404)
    throw new Error(`Unable to check npm package ${pkg.name}: ${response.status}`)

  return response.ok && Object.hasOwn((await response.json()).versions ?? {}, pkg.version)
}

const trustedPublishingEnvironment = env => {
  if (env.GITHUB_ACTIONS !== 'true' || !env.ACTIONS_ID_TOKEN_REQUEST_URL || !env.ACTIONS_ID_TOKEN_REQUEST_TOKEN)
    throw new Error('GitHub Actions OIDC is required for npm Trusted Publishing')

  return Object.fromEntries(
    Object.entries(env).filter(([key]) => !['NODE_AUTH_TOKEN', 'NPM_TOKEN', 'NPM_CONFIG_USERCONFIG'].includes(key))
  )
}

const packAndPublishNpm = ({ pkg, directory, cwd, env, run }) => {
  const options = { cwd: resolve(cwd, directory), env: trustedPublishingEnvironment(env) }
  const destination = mkdtempSync(join(tmpdir(), 'theme-release-'))

  try {
    run('pnpm', ['pack', '--pack-destination', destination], options)

    const tarballs = readdirSync(destination).filter(name => name.endsWith('.tgz'))

    if (tarballs.length !== 1) throw new Error(`Expected one tarball for ${pkg.name}, found ${tarballs.length}`)

    run('npm', ['publish', join(destination, tarballs[0]), '--access', 'public'], options)
  } finally {
    rmSync(destination, { recursive: true, force: true })
  }
}

export const publishNpmPackage = async ({
  directory,
  cwd,
  run = runCommand,
  request = fetch,
  report = reportChangesetsRelease,
  env = process.env
}) => {
  const pkg = JSON.parse(readFileSync(resolve(cwd, directory, 'package.json'), 'utf8'))

  if (await isNpmVersionPublished(pkg, env, request)) {
    console.log(`${pkg.name}@${pkg.version} is already published; skipping npm publish.`)
  } else {
    packAndPublishNpm({ pkg, directory, cwd, env, run })
  }

  await report({ directory, name: pkg.name, root: cwd, version: pkg.version })
}

export const executeRelease = async (
  plan,
  { cwd = process.cwd(), run = runCommand, publish = publishNpmPackage } = {}
) => {
  // Check both VSIX destinations before any npm uploads, including full recovery.
  if (plan.vscode)
    run(process.execPath, ['scripts/publish-registries.mjs', '--check-access'], { cwd: resolve(cwd, vscodeDirectory) })

  for (const task of releaseTasks(plan)) run('pnpm', task, { cwd })

  if (plan.mode === 'full') return // The legacy path already publishes and reports everything.

  for (const directory of plan.npm) await publish({ directory, cwd })

  if (plan.vscode) {
    run('pnpm', ['--filter', 'santi020k-theme', 'run', 'release:validated'], { cwd })

    // Preserve Changesets' git-tag output and GitHub release creation contract.
    run(process.execPath, ['scripts/report-vscode-release.mjs'], { cwd })
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const plan = planRelease({ full: process.env.RELEASE_FULL === 'true' })

  console.log(JSON.stringify(plan))

  if (process.argv.includes('--plan')) {
    if (process.env.GITHUB_OUTPUT) {
      appendFileSync(
        process.env.GITHUB_OUTPUT,
        Object.entries({
          full: plan.mode === 'full',
          npm: plan.npm.length > 0,
          vscode: plan.vscode,
          chrome: plan.chrome,
          terminal: plan.terminal,
          neovim: plan.neovim,
          pending: plan.pendingChangesets
        })
          .map(([key, value]) => `${key}=${value}\n`)
          .join('')
      )
    }
  } else {
    await executeRelease(plan)
  }
}
