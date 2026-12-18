import { execFileSync, spawnSync } from 'node:child_process'
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'

import { afterEach, beforeAll, describe, expect, it as test } from 'vitest'

const root = resolve(import.meta.dirname, '..')

const installers = [
  { name: 'packaged', installer: resolve(root, 'zsh/install.zsh') },
  { name: 'hosted', installer: resolve(root, '../../apps/terminal-website/public/zsh/install.zsh') }
]

const sandboxes = []
let zsh
const output = result => `${result.stdout ?? ''}${result.stderr ?? ''}`
const invocations = log => readFileSync(log, 'utf8').split('\0').slice(0, -1)

const run = (installer, args, env) =>
  spawnSync(zsh, ['-f', installer, ...args], {
    encoding: 'utf8',
    env,
    input: '',
    timeout: 5000
  })

const createSandbox = () => {
  const home = realpathSync(mkdtempSync(resolve(tmpdir(), 'santi020k-installer-test-')))

  sandboxes.push(home)

  const bin = resolve(home, 'mock commands with spaces')
  const prefix = resolve(home, 'brew prefix with spaces')
  const cli = resolve(prefix, 'bin/santi020k-terminal')
  const log = resolve(home, 'command invocations')

  mkdirSync(bin)

  mkdirSync(resolve(prefix, 'bin'), { recursive: true })

  writeFileSync(log, '')

  writeFileSync(
    resolve(bin, 'brew'),
    [
      '#!/bin/sh',
      'printf "%s\\0" brew "$@" >> "$SANTI020K_TEST_LOG"',
      'case "$1" in',
      '  install) exit "$SANTI020K_TEST_BREW_STATUS" ;;',
      '  --prefix) printf "%s\\n" "$SANTI020K_TEST_PREFIX" ;;',
      '  *) exit 64 ;;',
      'esac',
      ''
    ].join('\n'),
    { mode: 0o755 }
  )

  writeFileSync(cli, ['#!/bin/sh', 'printf "%s\\0" cli "$@" >> "$SANTI020K_TEST_LOG"', 'exit 0', ''].join('\n'), {
    mode: 0o755
  })

  return {
    cli,
    log,
    env: {
      ...process.env,
      HOME: home,
      ZDOTDIR: home,
      XDG_CONFIG_HOME: resolve(home, '.config'),
      // Resolve zsh before isolating PATH; neither Brew nor network tools can fall through to real binaries.
      PATH: bin,
      SANTI020K_TEST_LOG: log,
      SANTI020K_TEST_PREFIX: prefix,
      SANTI020K_TEST_BREW_STATUS: '0'
    }
  }
}

beforeAll(() => {
  if (spawnSync('zsh', ['--version']).status !== 0) throw new Error('The installer tests require zsh')

  zsh = execFileSync('zsh', ['-f', '-c', 'whence -p zsh'], { encoding: 'utf8' }).trim()
})

afterEach(() => {
  while (sandboxes.length > 0) rmSync(sandboxes.pop(), { force: true, recursive: true })
})

describe.each(installers)('$name installer', ({ installer }) => {
  test('installs the formula before invoking the installed CLI with the default install argument', () => {
    const { env, log } = createSandbox()
    const result = run(installer, [], env)

    expect(result.error).toBeUndefined()

    expect(result.status, output(result)).toBe(0)

    expect(invocations(log)).toEqual([
      'brew',
      'install',
      'santi020k/tap/santi020k-terminal',
      'brew',
      '--prefix',
      'cli',
      'install'
    ])
  })

  test('forwards explicit arguments unchanged through paths containing spaces', () => {
    const { env, log } = createSandbox()
    const args = [
      'config',
      'import',
      '/path with spaces/settings.json',
      'argument with spaces',
      '',
      'literal * [value] $HOME'
    ]
    const result = run(installer, args, env)

    expect(result.error).toBeUndefined()

    expect(result.status, output(result)).toBe(0)

    expect(invocations(log)).toEqual([
      'brew',
      'install',
      'santi020k/tap/santi020k-terminal',
      'brew',
      '--prefix',
      'cli',
      ...args
    ])
  })

  test('stops before prefix lookup or CLI execution when brew install fails', () => {
    const { env, log } = createSandbox()
    const result = run(installer, ['doctor', '--fix', '--yes'], { ...env, SANTI020K_TEST_BREW_STATUS: '42' })

    expect(result.error).toBeUndefined()

    expect(result.status, output(result)).toBe(42)

    expect(invocations(log)).toEqual(['brew', 'install', 'santi020k/tap/santi020k-terminal'])
  })

  test.each(['missing', 'not executable'])('reports an actionable error when the installed CLI is %s', state => {
    const { env, cli, log } = createSandbox()

    if (state === 'missing') rmSync(cli)
    else chmodSync(cli, 0o644)

    const result = run(installer, [], env)

    expect(result.error).toBeUndefined()

    expect(result.status).toBe(1)

    expect(result.stderr).toContain('The installed CLI was not found')

    expect(result.stderr).toContain(cli)

    expect(result.stderr).toContain('brew doctor')

    expect(invocations(log)).toEqual(['brew', 'install', 'santi020k/tap/santi020k-terminal', 'brew', '--prefix'])
  })
})
