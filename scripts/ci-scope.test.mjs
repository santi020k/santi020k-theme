import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  affectedWorkspaces,
  classifyPaths,
  gitEnvironment,
  planAppearance,
  planScope,
  requiresAppearance,
  selectValidationTasks,
  workspaceGraph
} from './ci-scope.mjs'

const terminal = 'packages/santi020k-terminal-theme'
const neovim = 'packages/santi020k-neovim-theme'
const terminalPaths = [
  `${terminal}/src/cli.mjs`,
  `${terminal}/package.json`,
  `${terminal}/CHANGELOG.md`,
  '.changeset/terminal-fix.md',
  'tilde.toml'
]

test('Linux validation establishes trusted system Zsh permissions without relaxing the loader', () => {
  for (const workflow of ['validate', 'release']) {
    const contents = readFileSync(new URL(`../.github/workflows/${workflow}.yml`, import.meta.url), 'utf8')

    assert.ok(contents.includes('sudo chmod go-w /usr/share'))

    assert.ok(contents.includes('sudo chmod -R go-w /usr/share/zsh'))

    assert.ok(!contents.includes('sudo chmod -R go-w /usr/share\n'))
  }
})

test('terminal releases select only terminal and its real website consumers', () => {
  const plan = classifyPaths(terminalPaths)

  assert.equal(plan.mode, 'affected')

  assert.deepEqual(plan.workspaces, [terminal, 'apps/website', 'apps/terminal-website'])

  assert.equal(plan.neovim, false)

  assert.equal(plan.appearance, false)

  assert.equal(plan.audit, false)
})

test('known workspaces have dependency closure; unknown and shared inputs are full', () => {
  for (const path of [
    'pnpm-lock.yaml',
    'pnpm-workspace.yaml',
    'package.json',
    'turbo.json',
    'pawl.config.json',
    'biome.json',
    'scripts/check-ci.mjs',
    'scripts/lib/color-contrast.mjs',
    '.github/workflows/validate.yml',
    '.changeset/config.json',
    'apps/new-website/src/page.astro',
    'packages/new-theme/index.js',
    'docs/iphone-setup.md',
    'packages/theme/../unknown'
  ]) {
    const plan = classifyPaths([terminalPaths[0], path])

    assert.equal(plan.mode, 'full', path)

    for (const flag of ['audit', 'neovim', 'appearance']) assert.equal(plan[flag], true, path)
  }

  assert.equal(classifyPaths([]).mode, 'full')

  assert.equal(classifyPaths(['apps/terminal-website/astro.config.mjs']).mode, 'affected')

  assert.deepEqual(classifyPaths(['apps/terminal-website/src/page.astro']).workspaces, [
    'apps/website',
    'apps/terminal-website'
  ])

  assert.ok(classifyPaths(['apps/website/src/components/Header.astro']).workspaces.includes('apps/chrome-website'))

  assert.ok(classifyPaths(['packages/theme-core/utils.js']).workspaces.includes(terminal))

  assert.ok(
    classifyPaths(['packages/santi020k-theme/src/tokens/vscode/base-themes/dark.json']).workspaces.includes(neovim)
  )

  assert.deepEqual(classifyPaths(['.changeset/release.md', 'tilde.toml']).workspaces, [])
})

test('dependency closure is transitive, unions changes and terminates on cycles', () => {
  const graph = new Map([
    ['packages/theme-core', ['packages/theme']],
    ['packages/theme', ['packages/theme-core']],
    [terminal, ['packages/theme']],
    ['apps/terminal-website', [terminal]]
  ])

  assert.deepEqual(affectedWorkspaces(['packages/theme-core'], graph), [
    'packages/theme-core',
    'packages/theme',
    terminal,
    'apps/terminal-website'
  ])

  const combined = classifyPaths([`${terminal}/README.md`, `${neovim}/README.md`])

  assert.ok(combined.workspaces.includes(neovim))

  assert.ok(combined.workspaces.includes(terminal))

  assert.equal(combined.neovim, true)

  // Verify actual declared workspace dependencies are not omitted by the implicit graph.
  assert.ok(workspaceGraph().get('apps/terminal-website').includes(terminal))
})

test('narrow validation uses explicit workspace arguments, never root aggregate tasks', () => {
  const tasks = selectValidationTasks(classifyPaths(terminalPaths))
  const commands = tasks.map(args => args.join(' '))

  for (const script of [
    'test',
    'build',
    'typecheck',
    'validate',
    'lint',
    'lint:knip',
    'package:extension',
    'validate:neovim',
    'validate:themes'
  ]) {
    assert.ok(!commands.includes(`run ${script}`), script)
  }

  assert.ok(commands.includes(`--filter ./${terminal} run validate`))

  assert.ok(commands.includes(`exec tsc -p ${terminal}/tsconfig.json`))

  assert.ok(commands.includes(`exec vitest run ${terminal}/tests`))

  assert.ok(commands.includes('--filter ./apps/terminal-website exec astro check --minimumFailingSeverity warning'))

  assert.ok(commands.includes('--filter ./apps/terminal-website run build'))

  assert.ok(commands.includes('--filter ./apps/website run build'))

  assert.ok(
    commands.indexOf('--filter ./apps/terminal-website run build') <
      commands.indexOf('--filter ./apps/website run build')
  )

  for (const unrelated of [
    neovim,
    'packages/santi020k-theme',
    'packages/santi020k-chrome-theme',
    'apps/vscode-website'
  ]) {
    assert.ok(!commands.some(command => command.includes(unrelated)), unrelated)
  }

  assert.deepEqual(selectValidationTasks(classifyPaths([])), [['run', 'validate']])

  assert.throws(() => selectValidationTasks({ mode: 'affected', workspaces: ['unknown'] }), /Invalid CI scope/u)

  for (const workspace of workspaceGraph().keys()) {
    const plan = classifyPaths([`${workspace}/README.md`])
    const selected = selectValidationTasks(plan)

    assert.ok(
      selected.some(args => args.includes(`./${workspace}`)),
      workspace
    )
  }
})

test('affected VS Code validation checks the packaged theme inventory', () => {
  const packagePath = './packages/santi020k-theme'
  const tasks = selectValidationTasks(classifyPaths(['packages/santi020k-theme/package.json']))
  const scripts = tasks.filter(args => args[1] === packagePath && args[2] === 'run').map(args => args[3])

  assert.deepEqual(scripts, ['validate:themes', 'validate:marketplace', 'package', 'check:vsix'])
})

test('affected Pawl covers exactly selected workspaces after all type generation and builds', () => {
  for (const path of [
    `${terminal}/README.md`,
    'apps/website/src/components/Header.astro',
    'packages/theme-core/utils.js'
  ]) {
    const plan = classifyPaths([path])
    const tasks = selectValidationTasks(plan)
    const lint = tasks.filter(args => args[1] === 'pawl')

    assert.deepEqual(lint, [['exec', 'pawl', 'check', ...plan.workspaces]])

    assert.deepEqual(tasks.at(-1), lint[0])

    assert.ok(!tasks.some(args => args.join(' ') === 'run lint'))

    for (const [index, args] of tasks.entries()) {
      if (args.includes('astro') || args.includes('tsc') || args.includes('build') || args.includes('validate'))
        assert.ok(index < tasks.length - 1)
    }
  }
})

test('affected Astro Doctor checks only the selected apps', () => {
  const tasks = selectValidationTasks(classifyPaths(['apps/website/src/components/Header.astro']))
  const doctor = tasks.filter(args => args[1] === 'lint:astro')

  assert.equal(doctor.length, 1)

  assert.deepEqual(doctor[0].slice(0, 2), ['run', 'lint:astro'])

  assert.ok(doctor[0].includes('apps/website'))

  assert.ok(
    !selectValidationTasks(classifyPaths(['packages/santi020k-xcode-theme/README.md'])).some(
      args => args[1] === 'lint:astro'
    )
  )
})

test('policy-only scope keeps global contracts without an empty-path Pawl invocation', () => {
  const plan = classifyPaths(['.changeset/terminal-fix.md', 'tilde.toml'])

  assert.deepEqual(plan.workspaces, [])

  assert.deepEqual(
    selectValidationTasks(plan),
    ['test:ci', 'check:dependency-security', 'lint:spell'].map(script => ['run', script])
  )
})

test('all selected builds precede tests that consume the hub download archives', () => {
  const tasks = selectValidationTasks(classifyPaths([`${neovim}/tests/native.test.mjs`]))
  const commands = tasks.map(args => args.join(' '))
  const portBuild = commands.indexOf(`--filter ./${neovim} run validate`)
  const hubBuild = commands.indexOf('--filter ./apps/website run build')
  const nativeTest = commands.indexOf(`exec vitest run ${neovim}/tests`)

  assert.ok(portBuild >= 0 && hubBuild > portBuild && nativeTest > hubBuild)

  const firstTest = tasks.findIndex(args => args.includes('vitest'))

  for (const [index, args] of tasks.entries()) {
    if (args.includes('build') || args.includes('validate') || args.includes('astro') || args.includes('tsc'))
      assert.ok(index < firstTest)
  }
})

test('hub contract tests follow its lifecycle build and download prerequisites', () => {
  const tasks = selectValidationTasks(classifyPaths(terminalPaths))
  const hubBuild = tasks.findIndex(args => args.join(' ') === '--filter ./apps/website run build')
  const contracts = tasks.findIndex(args => args.includes('scripts/tests/theme-downloads.test.mjs'))
  const { scripts } = JSON.parse(readFileSync(new URL('../apps/website/package.json', import.meta.url), 'utf8'))

  assert.ok(hubBuild >= 0 && contracts > hubBuild)

  for (const generator of [
    'generate-wallpaper-downloads.mjs',
    'generate-banner-downloads.mjs',
    'build-theme-downloads.mjs'
  ]) {
    assert.ok(scripts.prebuild.includes(generator), generator)
  }
})

const fixture = run => {
  const cwd = mkdtempSync(join(tmpdir(), 'theme-ci-scope-'))
  const env = { ...gitEnvironment(), GITHUB_EVENT_NAME: 'pull_request', GITHUB_HEAD_REF: 'release/v1.1.1' }
  const git = (...args) =>
    execFileSync('git', ['--no-pager', ...args], { cwd, env, stdio: 'pipe' })
      .toString()
      .trim()

  const write = (path, content = 'fixture\n') => {
    mkdirSync(join(cwd, path, '..'), { recursive: true })

    writeFileSync(join(cwd, path), content)
  }

  const commit = () => {
    git('add', '.')

    git('commit', '-qm', 'fixture')

    return git('rev-parse', 'HEAD')
  }

  try {
    git('init', '-q', '-b', 'main')

    git('config', 'user.name', 'CI fixture')

    git('config', 'user.email', 'ci@example.test')

    run({ cwd, env, git, write, commit })
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}

test('PRs use merge-base, pushes use two-dot, including release branches', () =>
  fixture(({ cwd, env, git, write, commit }) => {
    write(`${terminal}/README.md`)

    const base = commit()

    git('branch', 'feature')

    write('unknown-base-file')

    const advancedBase = commit()

    git('switch', 'feature')

    write(`${terminal}/README.md`, 'changed')

    const head = commit()
    const options = { cwd, base: advancedBase, head, env }

    for (const branch of ['release/v1.1.1', 'changeset-release/main', 'feature/terminal']) {
      assert.equal(planScope({ ...options, env: { ...env, GITHUB_HEAD_REF: branch } }).mode, 'affected')
    }

    assert.equal(planScope({ ...options, env: { ...env, GITHUB_EVENT_NAME: 'push' } }).mode, 'full')

    assert.equal(
      planScope({ ...options, env: { ...env, GITHUB_EVENT_NAME: 'push' }, comparison: 'merge-base' }).mode,
      'affected'
    )

    assert.equal(
      planScope({
        cwd,
        base,
        head,
        env: { ...env, GITHUB_EVENT_NAME: 'push', GITHUB_REF: 'refs/heads/release/v1.1.1' }
      }).mode,
      'affected'
    )

    assert.equal(planAppearance(options), false)

    for (const override of [
      { base: undefined },
      { base: 'missing' },
      { base: '0'.repeat(40) },
      { comparison: 'unknown' },
      { full: true },
      { env: { GITHUB_EVENT_NAME: 'workflow_dispatch' } }
    ]) {
      const plan = planScope({ ...options, ...override })

      assert.equal(plan.mode, 'full')

      assert.equal(plan.neovim, true)

      assert.equal(plan.appearance, true)
    }

    assert.equal(planScope({ ...options, base: head }).mode, 'full')

    assert.equal(
      planScope({ ...options, env: { ...env, GIT_DIR: '/missing', GIT_WORK_TREE: '/missing' } }).mode,
      'affected'
    )
  }))

test('history handles deletions, both rename sides, local changes and unusual names', () =>
  fixture(({ cwd, env, git, write, commit }) => {
    write(`${terminal}/deleted.mjs`)

    write('packages/santi020k-codex-theme/moved.mjs')

    const base = commit()

    git('rm', `${terminal}/deleted.mjs`)

    let head = commit()

    assert.deepEqual(
      planScope({ cwd, base, head, env }).workspaces,
      classifyPaths([`${terminal}/deleted.mjs`]).workspaces
    )

    write(`${terminal}/ leading\nname.mjs`)

    assert.equal(planScope({ cwd, base, env }).mode, 'affected')

    write('local-config.json', '{}')

    assert.equal(planScope({ cwd, base, env }).mode, 'full')

    git('add', 'local-config.json')

    assert.equal(planScope({ cwd, base, env }).mode, 'full')

    assert.equal(planScope({ cwd, base, head, env }).mode, 'affected')

    git('reset', '--hard', head)

    rmSync(join(cwd, terminal, ' leading\nname.mjs'))

    git('mv', 'packages/santi020k-codex-theme/moved.mjs', `${terminal}/moved.mjs`)

    head = commit()

    const moved = planScope({ cwd, base, head, env })

    assert.ok(moved.workspaces.includes('packages/santi020k-codex-theme'))

    assert.ok(moved.workspaces.includes(terminal))

    git('mv', `${terminal}/moved.mjs`, 'unknown.mjs')

    assert.equal(planScope({ cwd, base, head: commit(), env }).mode, 'full')
  }))

test('version-only release manifests stay scoped; dependency changes and deleted manifests are full', () =>
  fixture(({ cwd, env, git, write, commit }) => {
    const path = `${terminal}/package.json`
    const original = { name: 'terminal-fixture', version: '1.1.0', dependencies: { example: '1.0.0' } }

    write(path, JSON.stringify(original))

    const base = commit()

    write(path, JSON.stringify({ ...original, version: '1.1.1' }))

    write('.changeset/terminal.md', 'release')

    write('tilde.toml', 'words = []')

    const release = commit()

    assert.equal(planScope({ cwd, base, head: release, env }).mode, 'affected')

    write(path, JSON.stringify({ ...original, dependencies: { example: '2.0.0' } }))

    assert.equal(planScope({ cwd, base, env }).mode, 'full')

    assert.equal(planScope({ cwd, base, head: commit(), env }).mode, 'full')

    git('rm', path)

    assert.equal(planScope({ cwd, base: release, head: commit(), env }).mode, 'full')
  }))

test('appearance follows native inputs and unknown history stays conservative', () => {
  for (const paths of [
    [],
    ['artwork/appearance/manifest.json'],
    ['scripts/wallpapers/appearance.swift'],
    ['scripts/build-appearance-wallpapers.mjs'],
    ['scripts/ci-scope.mjs'],
    ['.github/workflows/validate.yml']
  ]) {
    assert.equal(requiresAppearance(paths), true)
  }

  assert.equal(requiresAppearance(terminalPaths), false)

  assert.equal(classifyPaths(['unknown.txt']).appearance, true)
})

test('runner executes the printed plan exactly and stops on the first failed task', () =>
  fixture(({ cwd, env, write, commit }) => {
    write(`${terminal}/README.md`)

    const base = commit()

    write(`${terminal}/README.md`, 'changed')

    const head = commit()
    const runner = fileURLToPath(new URL('./check-ci.mjs', import.meta.url))
    const scope = fileURLToPath(new URL('./ci-scope.mjs', import.meta.url))
    const environment = { ...env, CI_BASE_SHA: base, CI_HEAD_SHA: head }
    const printed = spawnSync(process.execPath, [runner, '--plan'], { cwd, env: environment, encoding: 'utf8' })

    assert.equal(printed.status, 0, printed.stderr)

    const plan = JSON.parse(printed.stdout)
    const log = join(cwd, 'calls.log')

    write(
      'bin/pnpm',
      `#!${process.execPath}\nconst { appendFileSync } = require('node:fs')\nappendFileSync(process.env.MOCK_LOG, JSON.stringify(process.argv.slice(2)) + '\\n')\nif (process.env.MOCK_FAIL === '1') process.exit(7)\n`
    )

    chmodSync(join(cwd, 'bin/pnpm'), 0o755)

    for (const fail of ['0', '1']) {
      writeFileSync(log, '')

      const result = spawnSync(process.execPath, [runner], {
        cwd,
        env: { ...environment, PATH: `${cwd}/bin:${process.env.PATH}`, MOCK_LOG: log, MOCK_FAIL: fail },
        encoding: 'utf8'
      })
      const calls = readFileSync(log, 'utf8')
        .trim()
        .split('\n')
        .map(line => JSON.parse(line))

      assert.equal(result.status === 0, fail === '0', result.stderr)

      assert.deepEqual(calls, fail === '0' ? plan.tasks : plan.tasks.slice(0, 1))
    }

    const output = join(cwd, 'outputs')
    const exported = spawnSync(process.execPath, [scope], {
      cwd,
      env: { ...environment, GITHUB_OUTPUT: output },
      encoding: 'utf8'
    })

    assert.equal(exported.status, 0, exported.stderr)

    const outputs = Object.fromEntries(
      readFileSync(output, 'utf8')
        .trim()
        .split('\n')
        .map(line => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)])
    )

    assert.equal(outputs.mode, 'affected')

    assert.equal(outputs.neovim, 'false')

    assert.equal(outputs.audit, 'false')

    assert.deepEqual(JSON.parse(outputs.workspaces), plan.workspaces)
  }))

test('workflow gates audit and native runtime only on an explicit negative plan', () => {
  const workflow = readFileSync(new URL('../.github/workflows/validate.yml', import.meta.url), 'utf8')
  const script = workflow.split('      - name: Require every validation boundary')[1].split('        run: |\n')[1]
  const run = env => spawnSync('bash', ['-e', '-c', script], { env }).status
  const success = {
    METADATA: 'success',
    AUDIT: 'success',
    VALIDATION: 'success',
    IMPACT: 'success',
    APPEARANCE: 'success',
    APPEARANCE_REQUIRED: 'true',
    AUDIT_REQUIRED: 'true'
  }

  assert.equal(run(success), 0)

  for (const name of ['METADATA', 'AUDIT', 'VALIDATION', 'IMPACT', 'APPEARANCE']) {
    for (const result of ['skipped', 'failure', 'cancelled', '']) assert.equal(run({ ...success, [name]: result }), 1)
  }

  for (const name of ['AUDIT', 'APPEARANCE']) {
    for (const flag of ['', 'true', 'unknown'])
      assert.equal(run({ ...success, [name]: 'skipped', [`${name}_REQUIRED`]: flag }), 1)

    assert.equal(run({ ...success, [name]: 'skipped', [`${name}_REQUIRED`]: 'false' }), 0)

    assert.equal(run({ ...success, [name]: 'failure', [`${name}_REQUIRED`]: 'false' }), 1)
  }

  assert.match(workflow, /name: Install native Neovim test runtime\n\s+if: needs\.impact\.outputs\.neovim != 'false'/u)

  assert.match(workflow, /needs: \[metadata, impact\]/u)

  assert.ok(!workflow.includes('CI_HEAD_SHA: ${{ github.sha }}'))

  assert.ok(!workflow.includes('continue-on-error: true'))
})

test('pull request metadata uses live title and labels before requiring a changeset', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'theme-pr-metadata-'))

  const stub = (name, body) => {
    writeFileSync(join(cwd, name), `#!/usr/bin/env bash\nset -eu\n${body}\n`)

    chmodSync(join(cwd, name), 0o755)
  }

  stub('gh', 'echo "gh $*" >> "$MOCK_LOG"\nprintf "%s" "$MOCK_METADATA"')

  stub(
    'git',
    `case "$*" in
  *santi020k-terminal-theme/package.json*) printf '{"version":"%s"}\\n' "$MOCK_TERMINAL_BASE_VERSION" ;;
  *) printf '{"version":"%s"}\\n' "$MOCK_BASE_VERSION" ;;
esac`
  )

  stub(
    'pnpm',
    `if [[ "$1" == exec ]]; then
  echo "pnpm $*" >> "$MOCK_LOG"
  [[ "$(cat)" == 'ci: speed up validation' ]]
  exit
fi
[[ "$4" == --output ]]
echo "pnpm $1 $2 $3" >> "$MOCK_LOG"
printf '{"releases":[]}' > "$5"
exit "$MOCK_CHANGESET_STATUS"`
  )

  const version = '5.2.0'
  const terminalVersion = '5.0.1'

  for (const directory of ['scripts', '.changeset', 'packages/santi020k-theme', terminal])
    mkdirSync(join(cwd, directory), { recursive: true })

  writeFileSync(
    join(cwd, 'scripts/check-theme-versions.mjs'),
    readFileSync(new URL('./check-theme-versions.mjs', import.meta.url))
  )

  writeFileSync(join(cwd, '.changeset/config.json'), JSON.stringify({ linked: [] }))

  writeFileSync(
    join(cwd, 'packages/santi020k-theme/package.json'),
    JSON.stringify({ name: 'santi020k-theme', version })
  )

  writeFileSync(
    join(cwd, terminal, 'package.json'),
    JSON.stringify({ name: 'santi020k-terminal-theme', version: terminalVersion })
  )

  const run = (metadata, changesetStatus = 0, environment = {}) => {
    const log = join(cwd, 'calls.log')

    writeFileSync(log, '')

    const result = spawnSync('bash', [fileURLToPath(new URL('./check-pr-metadata.sh', import.meta.url))], {
      cwd,
      encoding: 'utf8',
      env: {
        PATH: `${cwd}:${process.env.PATH}`,
        PR_NUMBER: '7',
        GITHUB_REPOSITORY: 'owner/name',
        MOCK_LOG: log,
        MOCK_METADATA: JSON.stringify(metadata),
        MOCK_CHANGESET_STATUS: String(changesetStatus),
        MOCK_BASE_VERSION: version,
        MOCK_TERMINAL_BASE_VERSION: terminalVersion,
        ...environment
      }
    })

    return { status: result.status, calls: readFileSync(log, 'utf8').trim().split('\n') }
  }

  const title = 'ci: speed up validation'
  const changeset = 'pnpm changeset status --since=origin/main'

  try {
    const complete = run({ title, labels: [{ name: 'ci' }], headRefName: 'ci/faster-pipelines' })

    assert.equal(complete.status, 0)

    assert.deepEqual(complete.calls, [
      'gh pr view 7 --repo owner/name --json title,labels,headRefName',
      'pnpm exec commitprompt validate --input -',
      changeset
    ])

    assert.notEqual(run({ title, labels: [], headRefName: 'ci/faster-pipelines' }, 1).status, 0)

    const invalid = run({
      title: 'Speed up validation',
      labels: [{ name: 'skip-changelog' }],
      headRefName: 'ci/faster-pipelines'
    })

    assert.notEqual(invalid.status, 0)

    assert.ok(!invalid.calls.includes(changeset))

    for (const metadata of [
      { title, labels: [{ name: 'skip-changelog' }], headRefName: 'ci/faster-pipelines' },
      { title, labels: [], headRefName: 'changeset-release/main' }
    ]) {
      const skipped = run(metadata, 1)

      assert.equal(skipped.status, 0)

      assert.ok(!skipped.calls.includes(changeset))
    }

    const prepared = run({ title, labels: [], headRefName: `release/v${version}` }, 1, { MOCK_BASE_VERSION: '0.0.0' })

    assert.equal(prepared.status, 0)

    assert.ok(!prepared.calls.includes(changeset))

    const preparedTerminal = run({ title, labels: [], headRefName: `release/v${terminalVersion}` }, 1, {
      MOCK_TERMINAL_BASE_VERSION: '0.0.0'
    })

    assert.equal(preparedTerminal.status, 0)

    assert.ok(!preparedTerminal.calls.includes(changeset))

    for (const headRefName of ['release/v999.0.0', `release/v${terminalVersion}`, `release/v${version}`]) {
      const pending = run({ title, labels: [], headRefName })

      assert.equal(pending.status, 0)

      assert.ok(pending.calls.includes(changeset))

      assert.notEqual(run({ title, labels: [], headRefName }, 1).status, 0)
    }

    assert.notEqual(run({ title, labels: [], headRefName: 'ci/faster-pipelines' }, 0, { PR_NUMBER: '' }).status, 0)
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})

test('release audits freshly and validates once before publishing the packaged extension', () => {
  const { scripts } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  const steps = scripts.release.split(' && ')

  assert.deepEqual(steps.slice(0, 3), ['pnpm run audit:dependencies', 'pnpm run validate', 'pnpm run publish:npm'])

  assert.equal(steps.filter(step => step === 'pnpm run validate').length, 1)

  assert.ok(steps.includes('pnpm --filter santi020k-theme run release:validated'))
})
