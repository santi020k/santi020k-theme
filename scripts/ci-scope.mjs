import { execFileSync } from 'node:child_process'
import { appendFileSync, existsSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export const gitEnvironment = (environment = process.env) =>
  Object.fromEntries(Object.entries(environment).filter(([key]) => !key.startsWith('GIT_')))

const products = [
  'theme',
  'chrome-theme',
  'terminal-theme',
  'zed-theme',
  'codex-theme',
  'raycast-theme',
  'slack-theme',
  'jetbrains-theme',
  'xcode-theme',
  'obsidian-theme',
  'neovim-theme'
]
const sites = ['website', 'vscode-website', 'chrome-website', 'terminal-website', 'zed-website', 'codex-website'].map(
  name => `apps/${name}`
)
const ports = products.map(name => `packages/santi020k-${name}`)
const workspacePaths = ['packages/theme-core', 'packages/theme', ...ports, ...sites]
const root = new URL('../', import.meta.url)
const manifest = workspace => JSON.parse(readFileSync(new URL(`${workspace}/package.json`, root), 'utf8'))

// File imports, generated downloads and shared UI are not all declared in package.json.
// Keep these edges alongside the manifest graph, rather than relying on pnpm filters alone.
const implicitDependencies = {
  'packages/theme': ['packages/santi020k-theme'],
  'apps/website': [
    ...sites.slice(1),
    ...ports.filter(path => /(?:terminal|chrome|codex|zed|obsidian|neovim)-theme$/u.test(path))
  ],
  'apps/vscode-website': [
    'packages/santi020k-theme',
    'packages/santi020k-chrome-theme',
    'packages/santi020k-codex-theme',
    'packages/santi020k-zed-theme'
  ],
  'apps/chrome-website': [
    'packages/santi020k-chrome-theme',
    'packages/santi020k-codex-theme',
    'packages/santi020k-zed-theme'
  ],
  'apps/zed-website': [
    'packages/santi020k-chrome-theme',
    'packages/santi020k-codex-theme',
    'packages/santi020k-zed-theme'
  ],
  'apps/codex-website': [
    'packages/santi020k-chrome-theme',
    'packages/santi020k-codex-theme',
    'packages/santi020k-zed-theme'
  ],
  ...Object.fromEntries(ports.slice(1).map(path => [path, ['packages/santi020k-theme']]))
}

export const workspaceGraph = () => {
  const manifests = new Map(workspacePaths.map(path => [path, manifest(path)]))
  const names = new Map([...manifests].map(([path, value]) => [value.name, path]))

  return new Map(
    [...manifests].map(([path, value]) => [
      path,
      [
        ...new Set([
          ...Object.keys({
            ...value.dependencies,
            ...value.devDependencies,
            ...value.peerDependencies,
            ...value.optionalDependencies
          }).flatMap(name => (names.has(name) ? [names.get(name)] : [])),
          ...(implicitDependencies[path] ?? [])
        ])
      ]
    ])
  )
}

export const affectedWorkspaces = (changed, graph = workspaceGraph()) => {
  const affected = new Set(changed)

  for (let size = -1; size !== affected.size; ) {
    size = affected.size

    for (const [workspace, dependencies] of graph) {
      if (dependencies.some(dependency => affected.has(dependency))) affected.add(workspace)
    }
  }

  return workspacePaths.filter(path => affected.has(path))
}

const fullPlan = reason => ({
  mode: 'full',
  workspaces: [...workspacePaths],
  reason,
  audit: true,
  neovim: true,
  appearance: true
})
const policyOnly = path => /^\.changeset\/[^/]+\.md$/u.test(path) || path === 'tilde.toml'
const dependencyFiles =
  /(?:^|\/)(?:pnpm-lock\.yaml|pnpm-workspace\.yaml|package-lock\.json|yarn\.lock|npm-shrinkwrap\.json|\.npmrc)$/u
const appearanceInputs =
  /^(?:artwork\/|scripts\/wallpapers\/|scripts\/build-appearance-wallpapers\.mjs$|scripts\/ci-scope\.mjs$|\.github\/workflows\/validate\.yml$)/u

export const requiresAppearance = paths => paths.length === 0 || paths.some(path => appearanceInputs.test(path))

export const classifyPaths = paths => {
  if (!paths.length) return fullPlan('No changed paths or unavailable history')

  const changed = new Set()

  for (const path of paths) {
    if (policyOnly(path)) continue

    const workspace = workspacePaths.find(candidate => path.startsWith(`${candidate}/`))

    if (!workspace || dependencyFiles.test(path) || path.includes('/../') || path.includes('/./'))
      return fullPlan(`Shared or unknown input: ${path}`)

    changed.add(workspace)

    // Product sites import the hub's shared source. Do not propagate generated hub
    // assets back to every product when only a terminal (for example) changed.
    if (path.startsWith('apps/website/src/')) {
      for (const site of sites) changed.add(site)
    }
  }

  const workspaces = affectedWorkspaces(changed)

  return {
    mode: 'affected',
    workspaces,
    reason: 'Known workspace or policy inputs',
    audit: false,
    neovim: workspaces.includes('packages/santi020k-neovim-theme'),
    appearance: requiresAppearance(paths)
  }
}

const rootTask = script => ['run', script]
const workspaceTask = (workspace, script) => ['--filter', `./${workspace}`, 'run', script]

const hubContractTests = [
  'appearance-bootstrap',
  'appearance-controls',
  'banner-downloads',
  'context-navigation',
  'custom-select-policy',
  'gallery-curation',
  'header-current',
  'menu-motion',
  'page-lifecycle',
  'route-motion',
  'seo-audit',
  'seo-sitemap',
  'site-theme-preference',
  'site-theme-toggle',
  'theme-downloads',
  'wallpaper-controls',
  'wallpaper-dialogs',
  'wallpaper-downloads',
  'website-link-text'
].map(name => `scripts/tests/${name}.test.mjs`)

const typecheckTasks = workspace => {
  if (workspace.startsWith('apps/'))
    return [['--filter', `./${workspace}`, 'exec', 'astro', 'check', '--minimumFailingSeverity', 'warning']]

  return existsSync(new URL(`${workspace}/tsconfig.json`, root))
    ? [['exec', 'tsc', '-p', `${workspace}/tsconfig.json`]]
    : []
}

// Keep workspace lifecycle hooks: the hub prebuild generates the download archives
// consumed by its build and contract tests without running other port validators.
const buildValidationTasks = workspace => {
  if (workspace === 'packages/santi020k-theme')
    return ['validate:themes', 'validate:marketplace', 'package', 'check:vsix'].map(script =>
      workspaceTask(workspace, script)
    )

  const { scripts = {} } = manifest(workspace)

  if (scripts.validate) return [workspaceTask(workspace, 'validate')]

  return scripts.build ? [workspaceTask(workspace, 'build')] : []
}

const contractTests = {
  'packages/theme-core': ['scripts/tests/theme-core-utils.test.mjs'],
  'packages/theme': ['theme-assets', 'palette-colors', 'theme-typography'].map(
    name => `scripts/tests/${name}.test.mjs`
  ),
  'apps/website': hubContractTests
}

const workspaceTestTasks = workspace => {
  const tasks = []

  if (existsSync(new URL(`${workspace}/tests/`, root))) tasks.push(['exec', 'vitest', 'run', `${workspace}/tests`])

  if (contractTests[workspace]) tasks.push(['exec', 'vitest', 'run', ...contractTests[workspace]])

  return tasks
}

// Explicit argument arrays are also the public execution plan; no shell parsing or
// root pretest/build/typecheck lifecycle can expand a narrow run to all projects.
export const selectValidationTasks = plan => {
  if (plan.mode === 'full') return [rootTask('validate')]

  if (
    plan.mode !== 'affected' ||
    !Array.isArray(plan.workspaces) ||
    plan.workspaces.some(path => !workspacePaths.includes(path))
  )
    throw new Error('Invalid CI scope')

  const tasks = ['test:ci', 'check:dependency-security', 'lint:spell'].map(rootTask)
  // Product asset sync must finish before the hub's prebuild copies those assets.
  const ordered = plan.workspaces.filter(workspace => workspace !== 'apps/website')

  if (plan.workspaces.includes('apps/website')) ordered.push('apps/website')

  for (const workspace of ordered) tasks.push(...typecheckTasks(workspace), ...buildValidationTasks(workspace))

  // Native port tests also consume archives produced by the hub's prebuild.
  for (const workspace of ordered) tasks.push(...workspaceTestTasks(workspace))

  // Check only the selected Astro apps with Astro Doctor, against the shared baseline.
  const apps = plan.workspaces.filter(workspace => workspace.startsWith('apps/'))

  if (apps.length) tasks.push(['run', 'lint:astro', ...apps.flatMap(app => ['--project', app])])

  // Lint only the selected workspaces, so unrelated apps stay out of an affected run.
  if (plan.workspaces.length) tasks.push(['exec', 'pawl', 'check', ...plan.workspaces])

  return tasks
}

const readHistory = ({ cwd, base, head, env, comparison }) => {
  const git = args =>
    execFileSync('git', ['--no-pager', ...args], {
      cwd,
      env: gitEnvironment(env),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    })

  const revision = ref => git(['rev-parse', '--verify', '--end-of-options', `${ref}^{commit}`]).trim()
  const before = revision(base)
  const after = revision(head)
  const start = comparison === 'two-dot' ? before : git(['merge-base', before, after]).trim()
  // Disabling rename detection deliberately reports both sides of moves, including
  // moves out of a known workspace and paths containing whitespace or newlines.
  const commands = [['diff', '--no-renames', '--name-only', '-z', start, after, '--']]

  if (head === 'HEAD')
    commands.push(
      ['diff', '--no-renames', '--name-only', '-z', '--cached'],
      ['diff', '--no-renames', '--name-only', '-z'],
      ['ls-files', '--others', '--exclude-standard', '-z']
    )

  const paths = [...new Set(commands.flatMap(args => git(args).split('\0').filter(Boolean)))]
  const dependencySignature = value =>
    JSON.stringify(
      [
        'name',
        'dependencies',
        'devDependencies',
        'peerDependencies',
        'optionalDependencies',
        'peerDependenciesMeta',
        'overrides',
        'pnpm',
        'engines',
        'packageManager'
      ].map(key => [key, value[key]])
    )

  const dependencyChanged = paths.some(path => {
    if (!/^packages\/[^/]+\/package\.json$|^apps\/[^/]+\/package\.json$/u.test(path)) return false

    const previous = JSON.parse(git(['show', `${start}:${path}`]))
    const current = JSON.parse(
      head === 'HEAD'
        ? readFileSync(new URL(path, pathToFileURL(`${cwd}/`)), 'utf8')
        : git(['show', `${after}:${path}`])
    )

    return dependencySignature(previous) !== dependencySignature(current)
  })

  return { paths, dependencyChanged }
}

const defaultComparison = env => (env.GITHUB_EVENT_NAME === 'push' ? 'two-dot' : 'merge-base')
const scopeOptions = ({
  cwd = process.cwd(),
  base,
  head = 'HEAD',
  full = false,
  env = process.env,
  comparison
} = {}) => ({ cwd, base, head, full, env, comparison: comparison ?? defaultComparison(env) })
const unsupportedEvent = env =>
  Boolean(env.GITHUB_EVENT_NAME) && !['pull_request', 'push'].includes(env.GITHUB_EVENT_NAME)

export const planScope = options => {
  const resolved = scopeOptions(options)

  if (resolved.full || !resolved.base || unsupportedEvent(resolved.env))
    return fullPlan('Full run requested or no supported comparison')

  if (!['two-dot', 'merge-base'].includes(resolved.comparison)) return fullPlan('Unknown comparison')

  try {
    const { paths, dependencyChanged } = readHistory(resolved)

    return dependencyChanged ? fullPlan('Workspace dependency metadata changed') : classifyPaths(paths)
  } catch {
    return fullPlan('Unreadable history or workspace metadata')
  }
}

export const planAppearance = options => planScope(options).appearance

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const plan = planScope({
    base: process.env.CI_BASE_SHA,
    head: process.env.CI_HEAD_SHA || 'HEAD',
    comparison: process.env.CI_COMPARISON || undefined,
    full: process.argv.includes('--full')
  })

  process.stdout.write(`${JSON.stringify(plan)}\n`)

  if (process.env.GITHUB_OUTPUT) {
    // Encode compound and free-text values as single-line JSON for Actions outputs.
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      Object.entries(plan)
        .map(([key, value]) => `${key}=${typeof value === 'boolean' || key === 'mode' ? value : JSON.stringify(value)}`)
        .join('\n') + '\n'
    )
  }
}
