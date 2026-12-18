import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { gitEnvironment } from './ci-scope.mjs'
import { executeRelease, planRelease, publishNpmPackage, releaseTasks } from './release-changed.mjs'

const chrome = 'packages/santi020k-chrome-theme'
const terminal = 'packages/santi020k-terminal-theme'
const vscode = 'packages/santi020k-theme'
const root = fileURLToPath(new URL('../', import.meta.url))
const manifests = readdirSync(join(root, 'packages'))
  .map(name => `packages/${name}`)
  .filter(directory => existsSync(join(root, directory, 'package.json')))

const fixture = () => {
  const cwd = mkdtempSync(join(tmpdir(), 'theme-release-'))
  const env = { ...gitEnvironment(), GIT_EDITOR: 'true' }
  const git = (...args) =>
    execFileSync('git', ['--no-pager', ...args], {
      cwd,
      env,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    }).trim()

  const write = (path, content) => {
    mkdirSync(dirname(join(cwd, path)), { recursive: true })

    writeFileSync(join(cwd, path), content)
  }

  const version = (directory, value) => {
    const pkg = JSON.parse(readFileSync(join(root, directory, 'package.json'), 'utf8'))

    write(`${directory}/package.json`, JSON.stringify({ ...pkg, version: value }))
  }

  const commit = () => {
    git('add', '.')

    git('commit', '-qm', 'fixture')

    return git('rev-parse', 'HEAD')
  }

  git('init', '-q')

  git('config', 'user.name', 'Release fixture')

  git('config', 'user.email', 'ci@example.test')

  for (const directory of manifests) version(directory, '1.0.0')

  commit()

  git('update-ref', 'refs/remotes/origin/main', 'HEAD')

  return { cwd, git, write, version, commit, close: () => rmSync(cwd, { recursive: true, force: true }) }
}

test('terminal-only version release does not validate or query other products', async () => {
  const repo = fixture()

  try {
    repo.version(terminal, '1.1.1')

    repo.commit()

    const plan = planRelease({ cwd: repo.cwd })
    const calls = []

    assert.equal(plan.mode, 'changed')

    assert.deepEqual(plan.changed, [terminal])

    assert.equal(plan.terminal, true)

    assert.equal(plan.vscode, false)

    assert.equal(plan.neovim, false)

    assert.deepEqual(plan.npm, [])

    await executeRelease(plan, {
      cwd: repo.cwd,
      run: (...args) => calls.push(args),
      publish: (...args) => calls.push(args)
    })

    assert.deepEqual(calls, [])

    assert.deepEqual(planRelease({ cwd: repo.cwd }), plan, 'retries keep the same version-diff scope')

    assert.equal(planRelease({ cwd: repo.cwd, full: true }).terminal, true)

    const output = join(repo.cwd, 'plan-output')

    const result = spawnSync(process.execPath, [join(root, 'scripts/release-changed.mjs'), '--plan'], {
      cwd: repo.cwd,
      encoding: 'utf8',
      env: { ...gitEnvironment(), RELEASE_FULL: 'false', GITHUB_OUTPUT: output }
    })

    assert.equal(result.status, 0, result.stderr)

    assert.equal(
      readFileSync(output, 'utf8'),
      'full=false\nnpm=false\nvscode=false\nchrome=false\nterminal=true\nneovim=false\npending=false\n'
    )
  } finally {
    repo.close()
  }
})

test('pending changesets are captured from the checked commit, independently of version bumps and later branch changes', () => {
  const repo = fixture()

  try {
    repo.version(terminal, '1.1.1')

    repo.version(vscode, '4.1.0')

    repo.write('.changeset/README.md', 'Changesets instructions')

    repo.write('.changeset/config.json', '{}')

    const prepared = repo.commit()

    assert.equal(planRelease({ cwd: repo.cwd }).pendingChangesets, false)

    repo.write('.changeset/pending-terminal.md', '---\n"santi020k-terminal-theme": patch\n---\nPending change\n')

    repo.version(terminal, '1.1.2')

    repo.version(vscode, '4.1.1')

    repo.commit()

    const pendingSource = planRelease({ cwd: repo.cwd })

    assert.equal(pendingSource.terminal, true)

    assert.equal(pendingSource.vscode, true)

    assert.equal(pendingSource.pendingChangesets, true)

    assert.equal(planRelease({ cwd: repo.cwd, full: true }).pendingChangesets, true)

    assert.equal(planRelease({ cwd: repo.cwd, head: prepared }).pendingChangesets, false)

    repo.git('rm', '.changeset/pending-terminal.md')

    repo.version(terminal, '1.1.3')

    repo.commit()

    assert.equal(planRelease({ cwd: repo.cwd }).pendingChangesets, false)

    assert.equal(
      pendingSource.pendingChangesets,
      true,
      'a generated branch consuming the changeset cannot change the original plan'
    )
  } finally {
    repo.close()
  }
})

test('source, changelog, dependency and pending-changeset edits do not imply a release', () => {
  const repo = fixture()

  try {
    repo.write(`${terminal}/src/index.ts`, 'changed source')

    repo.write(`${terminal}/CHANGELOG.md`, 'pending release')

    repo.write('.changeset/terminal.md', 'pending changeset')

    repo.write('pnpm-lock.yaml', 'changed dependencies')

    repo.commit()

    assert.deepEqual(planRelease({ cwd: repo.cwd }).changed, [])

    repo.version(terminal, '1.1.1')

    assert.deepEqual(planRelease({ cwd: repo.cwd }).changed, [], 'uncommitted versions cannot publish')
  } finally {
    repo.close()
  }
})

test('Chrome workflow publishes only a committed Chrome version change or a manual request', () => {
  const repo = fixture()

  try {
    const workflow = readFileSync(join(root, '.github/workflows/chrome-release.yml'), 'utf8')
    const planStep = workflow.split('      - name: Plan Chrome publication\n')[1].split('      - name:')[0]
    const planScript = planStep.split('        run: |\n')[1]
    const resultPath = join(repo.cwd, 'chrome-plan-output')
    const summaryPath = join(repo.cwd, 'chrome-step-summary')

    const planChrome = event => {
      writeFileSync(resultPath, '')

      const result = spawnSync('bash', ['-e', '-c', planScript], {
        cwd: repo.cwd,
        encoding: 'utf8',
        env: {
          ...gitEnvironment(),
          GITHUB_EVENT_NAME: event,
          GITHUB_OUTPUT: resultPath,
          GITHUB_STEP_SUMMARY: summaryPath
        }
      })

      assert.equal(result.status, 0, result.stderr)

      return readFileSync(resultPath, 'utf8')
        .split('\n')
        .find(line => line.startsWith('chrome='))
    }

    // The fixture runs the workflow's shell, using the real planner as a CLI.
    for (const script of ['release-changed.mjs', 'changesets-release-output.mjs', 'ci-scope.mjs']) {
      repo.write(`scripts/${script}`, readFileSync(join(root, 'scripts', script)))
    }

    repo.write(`${chrome}/manifest.json`, '{"version":"1.0.0","name":"Changed theme"}')

    repo.write(
      `${chrome}/package.json`,
      '{"name":"santi020k-chrome-theme","version":"1.0.0","description":"Changed metadata"}'
    )

    repo.commit()

    repo.version(chrome, '5.0.0')

    assert.equal(planChrome('push'), 'chrome=false')

    repo.commit()

    assert.equal(planChrome('push'), 'chrome=true')

    repo.version('packages/theme', '5.0.0')

    repo.commit()

    assert.equal(planChrome('push'), 'chrome=false')

    assert.equal(planChrome('workflow_dispatch'), 'chrome=true')

    assert.match(workflow, /if: steps\.scope\.outputs\.chrome == 'true' && env\.CHROME_WEBSTORE_DRY_RUN != 'true'/u)

    assert.match(workflow, /publish_args\+=\("--dry-run"\)/u)
  } finally {
    repo.close()
  }
})

test('first-parent comparison does not re-release a previous main package bump', () => {
  const repo = fixture()

  try {
    repo.version(vscode, '4.1.0')

    const previousMain = repo.commit()

    repo.version(terminal, '1.1.1')

    repo.commit()

    assert.deepEqual(planRelease({ cwd: repo.cwd }).changed, [terminal])

    assert.deepEqual(
      planRelease({ cwd: repo.cwd, head: previousMain }).changed,
      [vscode],
      'manual recovery may target the exact earlier release commit'
    )
  } finally {
    repo.close()
  }
})

test('VS Code scoped release validates and packages before publishing and preserves Changesets reporting', async () => {
  const repo = fixture()

  try {
    repo.version(vscode, '4.1.0')

    repo.commit()

    const calls = []

    await executeRelease(planRelease({ cwd: repo.cwd }), {
      cwd: repo.cwd,
      run: (command, args) => calls.push([command, ...args]),
      publish: () => assert.fail('npm must not be queried')
    })

    assert.deepEqual(calls, [
      [process.execPath, 'scripts/publish-registries.mjs', '--check-access'],
      ...['validate:themes', 'validate:marketplace', 'package', 'check:vsix', 'release:validated'].map(script => [
        'pnpm',
        '--filter',
        script === 'release:validated' ? 'santi020k-theme' : `./${vscode}`,
        'run',
        script
      ]),
      [process.execPath, 'scripts/report-vscode-release.mjs']
    ])
  } finally {
    repo.close()
  }
})

test('npm and other product validators are selected only by version changes', async () => {
  const repo = fixture()

  try {
    repo.version('packages/theme-core', '1.0.1')

    repo.version('packages/santi020k-neovim-theme', '1.0.1')

    repo.commit()

    const plan = planRelease({ cwd: repo.cwd })
    const published = []
    const tasks = []

    assert.deepEqual(plan.npm, ['packages/theme-core'])

    assert.equal(plan.neovim, true)

    await executeRelease(plan, {
      cwd: repo.cwd,
      run: (command, args) => tasks.push([command, ...args]),
      publish: async ({ directory }) => {
        published.push(directory)
      }
    })

    assert.deepEqual(published, ['packages/theme-core'])

    assert.equal(
      tasks.some(args => args.includes('./packages/santi020k-neovim-theme')),
      true
    )

    assert.equal(
      tasks.some(args => args.includes('./packages/theme')),
      false
    )

    assert.equal(
      tasks.some(args => args.includes('release:validated')),
      false
    )

    assert.equal(
      tasks.some(args => args.includes('--check-access')),
      false
    )
  } finally {
    repo.close()
  }
})

test('unavailable history, new package layouts and explicit full recovery use the conservative legacy path', async () => {
  const repo = fixture()

  try {
    for (const options of [{}, { head: 'missing-ref' }, { full: true }]) {
      const plan = planRelease({ cwd: repo.cwd, ...options })

      assert.equal(plan.mode, 'full')

      assert.equal(plan.neovim, true)

      assert.equal(plan.terminal, false, 'never dispatch an unproven terminal version from a full fallback')

      assert.equal(plan.chrome, false, 'never publish an unproven Chrome version from a full fallback')

      assert.deepEqual(releaseTasks(plan), [['run', 'release']])
    }

    repo.write('packages/new-product/package.json', '{"name":"new-product","version":"1.0.0"}')

    repo.commit()

    assert.equal(planRelease({ cwd: repo.cwd }).mode, 'full')

    const calls = []

    await executeRelease(planRelease({ full: true }), {
      run: (command, args) => calls.push([command, ...args]),
      publish: () => assert.fail('full runner already owns npm publication')
    })

    assert.deepEqual(calls, [
      [process.execPath, 'scripts/publish-registries.mjs', '--check-access'],
      ['pnpm', 'run', 'release']
    ])
  } finally {
    repo.close()
  }
})

test('VSIX access checks exchange GitHub OIDC only for missing Marketplace versions and never upload', () => {
  const repo = fixture()

  try {
    const cwd = join(repo.cwd, vscode)
    const script = join(root, vscode, 'scripts/publish-registries.mjs')
    const calls = join(repo.cwd, 'calls')

    // Check the Marketplace token exchange with local responses and no network or credentials.
    repo.write(
      'fetch.mjs',
      `import assert from 'node:assert/strict'
import { appendFileSync } from 'node:fs'

globalThis.fetch = async (url, options) => {
  const request = new Request(url, options)

  if (request.url === 'https://open-vsx.org/api/santi020k/santi020k-theme') {
    assert.equal(request.method, 'GET')
    return Response.json({ allVersions: { [process.env.OPEN_VERSION]: {} } })
  }

  if (request.url === process.env.ACTIONS_ID_TOKEN_REQUEST_URL + '?audience=marketplace.visualstudio.com') {
    assert.equal(request.method, 'GET')
    assert.equal(request.headers.get('authorization'), 'Bearer fixture-request')
    appendFileSync(process.env.CALLS, 'github\\n')
    if (process.env.DENIED === 'github') return Response.json({ value: 'fixture-identity' }, { status: 403 })
    if (process.env.DENIED === 'empty-identity') return Response.json({ value: '' })
    return Response.json({ value: 'fixture-identity' })
  }

  assert.equal(request.url, 'https://marketplace.visualstudio.com/_apis/gallery/token?api-version=7.2-preview.1')
  assert.equal(request.method, 'POST')
  assert.equal(request.headers.get('authorization'), 'FederatedToken fixture-identity')
  assert.deepEqual(await request.json(), { publisherName: 'santi020k' })
  appendFileSync(process.env.CALLS, 'exchange\\n')
  if (process.env.DENIED === 'marketplace') return Response.json({ message: 'Denied fixture-identity' }, { status: 403 })
  if (process.env.DENIED === 'empty-credential') return Response.json({ credential: '' })
  return Response.json({ credential: 'fixture-credential' })
}
`
    )

    repo.write(
      'pnpm',
      `#!/bin/sh
case "$*" in
  "exec vsce show santi020k.santi020k-theme --json") echo "$MARKETPLACE" ;;
  "exec ovsx verify-pat santi020k") echo ovsx >> "$CALLS"; test "$DENIED" != ovsx ;;
  *) echo unexpected >> "$CALLS"; exit 2 ;;
esac
`
    )

    chmodSync(join(repo.cwd, 'pnpm'), 0o755)

    const check = (marketplace, open, credentials) => {
      writeFileSync(calls, '')

      const result = spawnSync(process.execPath, ['--import', join(repo.cwd, 'fetch.mjs'), script, '--check-access'], {
        cwd,
        encoding: 'utf8',
        env: {
          PATH: repo.cwd,
          CALLS: calls,
          MARKETPLACE: JSON.stringify({ versions: [{ version: marketplace }] }),
          OPEN_VERSION: open,
          ...credentials
        }
      })

      assert.doesNotMatch(result.stdout + result.stderr, /fixture-(?:credential|identity|request|legacy)/u)

      const checks = readFileSync(calls, 'utf8').split('\n').filter(Boolean)

      assert.ok(!checks.includes('unexpected'), 'preflight cannot publish or fall back to a Marketplace PAT')

      return { ...result, checks }
    }

    const actions = {
      GITHUB_ACTIONS: 'true',
      ACTIONS_ID_TOKEN_REQUEST_URL: 'https://example.actions.githubusercontent.com/token',
      ACTIONS_ID_TOKEN_REQUEST_TOKEN: 'fixture-request'
    }

    const credentials = { ...actions, OVSX_PAT: 'fixture' }
    const current = '1.0.0'
    const old = '0.9.0'

    for (const [marketplace, open, env, expected] of [
      [old, old, credentials, ['github', 'exchange', 'ovsx']],
      [old, current, { ...actions, VSCE_PAT: 'fixture-legacy' }, ['github', 'exchange']],
      [current, old, { OVSX_PAT: 'fixture' }, ['ovsx']],
      [current, current, {}, []]
    ]) {
      const result = check(marketplace, open, env)

      assert.equal(result.status, 0, result.stderr)

      assert.deepEqual(result.checks, expected)
    }

    for (const key of Object.keys(actions)) {
      const missing = check(old, current, { ...actions, [key]: '', VSCE_PAT: 'fixture-legacy' })

      assert.notEqual(missing.status, 0)

      assert.match(missing.stderr, /OIDC/u)
    }

    assert.match(check(current, old, {}).stderr, /OVSX_PAT is required/u)

    for (const failure of ['github', 'empty-identity', 'marketplace', 'empty-credential']) {
      const denied = check(old, old, { ...credentials, DENIED: failure, VSCE_PAT: 'fixture-legacy' })

      assert.notEqual(denied.status, 0)

      assert.deepEqual(
        denied.checks,
        ['github', 'empty-identity'].includes(failure) ? ['github'] : ['github', 'exchange']
      )
    }

    assert.notEqual(check(old, old, { ...credentials, DENIED: 'ovsx' }).status, 0)

    const redirected = check(old, current, { ...actions, VSCE_MARKETPLACE_URL: 'https://example.com' })

    assert.notEqual(redirected.status, 0)

    assert.deepEqual(redirected.checks, [])

    repo.write(
      `${vscode}/package.json`,
      JSON.stringify({ name: 'another-extension', publisher: 'santi020k', version: current })
    )

    const wrongExtension = check(old, current, actions)

    assert.match(wrongExtension.stderr, /Unexpected VS Code extension identity/u)

    assert.deepEqual(wrongExtension.checks, [])
  } finally {
    repo.close()
  }
})

test('registry access or validation failure prevents all publication', async () => {
  const repo = fixture()

  try {
    repo.version(vscode, '4.1.0')

    repo.version('packages/theme', '4.1.0')

    repo.commit()

    const plan = planRelease({ cwd: repo.cwd })

    for (const failAt of ['--check-access', 'validate', 'check:vsix']) {
      await assert.rejects(
        executeRelease(plan, {
          cwd: repo.cwd,
          run: (command, args, { cwd }) => {
            if (args.includes('--check-access')) assert.equal(cwd, join(repo.cwd, vscode))

            if (args.includes(failAt)) throw new Error('preflight failed')
          },
          publish: () => assert.fail('must not publish')
        }),
        /preflight failed/u
      )
    }
  } finally {
    repo.close()
  }
})

test('npm recovery skips an existing version but still reports it to Changesets', async () => {
  const repo = fixture()

  try {
    const reports = []
    const requests = []

    await publishNpmPackage({
      directory: 'packages/theme-core',
      cwd: repo.cwd,
      env: {},
      request: async url => {
        requests.push(url.href)

        return { ok: true, json: async () => ({ versions: { '1.0.0': {} } }) }
      },
      run: () => assert.fail('must not republish'),
      report: async value => {
        reports.push(value)
      }
    })

    assert.deepEqual(requests, ['https://registry.npmjs.org/%40santi020k%2Ftheme-core'])

    assert.equal(reports.length, 1)

    assert.equal(reports[0].version, '1.0.0')
  } finally {
    repo.close()
  }
})

test('npm registry errors fail closed; unpublished versions require OIDC', async () => {
  const repo = fixture()

  try {
    for (const [response, message] of [
      [{ ok: false, status: 503 }, /Unable to check npm/u],
      [{ ok: false, status: 404 }, /OIDC/u]
    ]) {
      await assert.rejects(
        publishNpmPackage({
          directory: 'packages/theme',
          cwd: repo.cwd,
          env: {},
          request: async () => response,
          run: () => assert.fail('must not publish'),
          report: () => assert.fail('must not report')
        }),
        message
      )
    }
  } finally {
    repo.close()
  }
})

test('npm publishes only the selected package using token-free OIDC and cleans its archive', async () => {
  const repo = fixture()

  try {
    const calls = []
    let archiveDirectory

    await publishNpmPackage({
      directory: 'packages/theme',
      cwd: repo.cwd,
      env: {
        GITHUB_ACTIONS: 'true',
        ACTIONS_ID_TOKEN_REQUEST_URL: 'url',
        ACTIONS_ID_TOKEN_REQUEST_TOKEN: 'token',
        NODE_AUTH_TOKEN: 'secret',
        NPM_TOKEN: 'secret',
        NPM_CONFIG_USERCONFIG: 'private'
      },
      request: async () => ({ ok: false, status: 404 }),
      run: (command, args, options) => {
        calls.push([command, args])

        assert.equal(options.cwd, join(repo.cwd, 'packages/theme'))

        assert.equal(options.env.NODE_AUTH_TOKEN, undefined)

        assert.equal(options.env.NPM_TOKEN, undefined)

        assert.equal(options.env.NPM_CONFIG_USERCONFIG, undefined)

        if (command === 'pnpm') {
          archiveDirectory = args[2]

          writeFileSync(join(archiveDirectory, 'theme.tgz'), 'archive')
        }
      },
      report: async ({ name }) => {
        assert.equal(name, '@santi020k/theme')
      }
    })

    assert.equal(calls.length, 2)

    assert.equal(calls[1][0], 'npm')

    assert.equal(existsSync(archiveDirectory), false)
  } finally {
    repo.close()
  }
})

test('metadata checks ordinary pending-changeset branches and exempts genuine prepared VS Code and terminal releases', () => {
  const repo = fixture()

  try {
    const bin = join(repo.cwd, 'bin')
    const calls = join(repo.cwd, 'calls')

    mkdirSync(bin)

    symlinkSync(process.execPath, join(bin, 'node'))

    writeFileSync(
      join(bin, 'gh'),
      `#!${process.execPath}\nconsole.log(JSON.stringify({title:'fix(terminal): release',labels:[],headRefName:process.env.TEST_BRANCH}))\n`
    )

    writeFileSync(
      join(bin, 'pnpm'),
      `#!${process.execPath}
const fs = require('node:fs')
fs.appendFileSync(process.env.TEST_CALLS, process.argv.slice(2).join(' ')+'\\n')
if (process.argv.includes('--output')) fs.writeFileSync(process.argv.at(-1), JSON.stringify({releases: []}))
`
    )

    repo.write('scripts/check-theme-versions.mjs', readFileSync(join(root, 'scripts/check-theme-versions.mjs')))

    repo.write('.changeset/config.json', JSON.stringify({ linked: [] }))

    chmodSync(join(bin, 'gh'), 0o755)

    chmodSync(join(bin, 'pnpm'), 0o755)

    repo.write('.changeset/pending.md', 'pending changeset')

    for (const [branch, vscodeVersion, terminalVersion, changesetRequired] of [
      ['release/v1.1.1', '1.0.0', '1.0.0', true],
      ['release/v1.0.0', '1.0.0', '1.0.0', true],
      ['release/v999.0.0', '1.0.0', '1.0.0', true],
      ['release/v4.1.0', '4.1.0', '1.0.0', false],
      ['release/v1.1.1', '1.0.0', '1.1.1', false],
      ['release/v1.1.1', '1.0.0', '1.1.2', true],
      ['release/v4.1.0', '1.0.0', '1.1.1', true],
      ['changeset-release/main', '1.0.0', '1.0.0', false]
    ]) {
      repo.version(vscode, vscodeVersion)

      repo.version(terminal, terminalVersion)

      writeFileSync(calls, '')

      const result = spawnSync('bash', [join(root, 'scripts/check-pr-metadata.sh')], {
        cwd: repo.cwd,
        encoding: 'utf8',
        env: {
          ...gitEnvironment(),
          PATH: `${bin}:${process.env.PATH}`,
          TEST_BRANCH: branch,
          TEST_CALLS: calls,
          PR_NUMBER: '123',
          GITHUB_REPOSITORY: 'owner/repo'
        }
      })

      assert.equal(result.status, 0, result.stderr)

      assert.equal(
        readFileSync(calls, 'utf8').includes('changeset status --since=origin/main'),
        changesetRequired,
        branch
      )
    }
  } finally {
    repo.close()
  }
})

test('release workflow keeps Changesets, conditional runtimes and exact-commit terminal recovery', () => {
  const workflow = readFileSync(join(root, '.github/workflows/release.yml'), 'utf8')

  assert.match(workflow, /environment:\s+name: release\s/u)

  assert.match(workflow, /id-token: write/u)

  assert.doesNotMatch(workflow, /VSCE_PAT/u)

  assert.match(workflow, /uses: changesets\/action@/u)

  assert.ok(workflow.includes('github-token: ${{ secrets.CHANGESETS_TOKEN || github.token }}'))

  const changesetsStep = workflow
    .split('      - name: Create release pull request or publish')[1]
    .split('      - name:')[0]

  assert.doesNotMatch(changesetsStep, /GITHUB_TOKEN:/u)

  assert.match(workflow, /publish-script: node scripts\/release-changed\.mjs/u)

  assert.match(workflow, /if: steps\.scope\.outputs\.neovim == 'true'/u)

  assert.match(workflow, /if: steps\.scope\.outputs\.npm == 'true'/u)

  for (const product of ['vscode', 'terminal']) {
    assert.equal(
      workflow.includes(`if: steps.scope.outputs.${product} == 'true' && steps.scope.outputs.pending == 'false'`),
      true
    )
  }

  assert.equal(
    workflow.indexOf('id: scope') < workflow.indexOf('id: changesets'),
    true,
    'pending state must be captured before Changesets switches branches'
  )

  assert.match(workflow, /gh workflow run terminal-release\.yml --ref main -f release_commit="\$RELEASE_COMMIT"/u)

  assert.doesNotMatch(workflow, /BEFORE_SHA/u)
})
