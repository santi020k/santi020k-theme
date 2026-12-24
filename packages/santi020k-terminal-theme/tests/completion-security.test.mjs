// cspell:words compaudit HISTFILE

import { execFileSync, spawnSync } from 'node:child_process'
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'

import { afterEach, beforeAll, describe, expect, it } from 'vitest'

const root = resolve(import.meta.dirname, '..')
const cli = resolve(root, 'bin', 'santi020k-terminal')
const sandboxes = []
let defaultFpath

const systemFunction = name => {
  const directory = defaultFpath.split(':').find(path => existsSync(resolve(path, name)))

  if (!directory) throw new Error(`Cannot locate the system ${name} function`)

  return realpathSync(resolve(directory, name))
}

const permissions = path => statSync(path).mode & 0o777
const output = result => `${result.stdout ?? ''}${result.stderr ?? ''}`
const run = (args, env, input = '') => spawnSync(cli, args, { encoding: 'utf8', env, input, timeout: 5000 })

const createSandbox = () => {
  // Canonicalize macOS /var and /tmp aliases so only intentional symlinks are rejected.
  const sandbox = realpathSync(mkdtempSync(resolve(tmpdir(), 'santi020k-completion-test-')))

  sandboxes.push(sandbox)

  const home = resolve(sandbox, 'home with spaces')
  const prefix = resolve(home, 'brew with spaces')
  const share = resolve(prefix, 'share')
  const completions = resolve(share, 'zsh-completions')
  const bin = resolve(home, 'bin')
  const fonts = resolve(home, 'Library/Fonts')
  const brewLog = resolve(home, 'brew-invocations')

  for (const directory of [home, prefix, share, completions, bin, fonts]) {
    mkdirSync(directory, { recursive: true })

    chmodSync(directory, 0o755)
  }

  writeFileSync(resolve(completions, '_fixture'), '#compdef fixture\n_arguments "*:argument:()"\n', { mode: 0o644 })

  writeFileSync(resolve(fonts, 'FixtureNerdFont.ttf'), '')

  writeFileSync(brewLog, '')

  for (const command of ['brew', 'starship', 'fzf', 'zoxide', 'eza', 'bat', 'rg', 'fd', 'jq', 'delta']) {
    const script =
      command === 'brew'
        ? '#!/bin/sh\nprintf "%s\\n" "$*" >> "$SANTI020K_TEST_BREW_LOG"\nexit 0\n'
        : '#!/bin/sh\nexit 0\n'

    writeFileSync(resolve(bin, command), script, { mode: 0o755 })
  }

  chmodSync(share, 0o777)

  return {
    home,
    prefix,
    share,
    completions,
    brewLog,
    env: {
      ...process.env,
      HOME: home,
      XDG_CONFIG_HOME: resolve(home, '.config'),
      ZDOTDIR: home,
      HOMEBREW_PREFIX: prefix,
      FPATH: defaultFpath,
      PATH: `${bin}:/usr/bin:/bin:/usr/sbin:/sbin`,
      SANTI020K_ASSET_DIR: root,
      SANTI020K_VERSION: '9.8.7-test',
      SANTI020K_TEST_BREW_LOG: brewLog
    }
  }
}

const audit = env =>
  spawnSync(
    'zsh',
    [
      '-f',
      '-c',
      ['fpath=("$HOMEBREW_PREFIX/share/zsh-completions" $fpath)', 'autoload -Uz compaudit', 'compaudit'].join('\n')
    ],
    { encoding: 'utf8', env, input: '', timeout: 5000 }
  )

const startup = env => {
  const source = readFileSync(resolve(root, 'zsh/santi020k.zsh'), 'utf8')
  const boundary = source.indexOf('\nHISTFILE=')

  if (boundary < 0) throw new Error('Cannot isolate completion setup before HISTFILE')

  const script = resolve(env.HOME, 'startup.zsh')

  copyFileSync(resolve(root, 'zsh/completion-security.zsh'), resolve(env.HOME, 'completion-security.zsh'))

  writeFileSync(script, source.slice(0, boundary))

  return spawnSync(
    'zsh',
    [
      '-f',
      '-c',
      [
        'source "$HOME/startup.zsh"',
        'print -r -- "startup-finished"',
        'print -r -- "fixture-completion=${_comps[fixture]-missing}"',
        'print -r -- "fixture-autoload=${+functions[_fixture]}"'
      ].join('\n')
    ],
    { encoding: 'utf8', env, input: '', timeout: 5000 }
  )
}

beforeAll(() => {
  if (spawnSync('zsh', ['--version']).status !== 0) throw new Error('The completion security tests require zsh')

  defaultFpath = execFileSync('zsh', ['-f', '-c', 'print -r -- "${(j.:.)fpath}"'], {
    encoding: 'utf8',
    env: { ...process.env, FPATH: undefined }
  }).trim()
})

afterEach(() => {
  while (sandboxes.length > 0) rmSync(sandboxes.pop(), { force: true, recursive: true })
})

describe('completion security', () => {
  it('reports real compaudit findings without changing permissions during doctor', () => {
    const { env, share, completions, brewLog } = createSandbox()
    const finding = audit(env)

    expect(finding.status).toBe(1)

    expect(output(finding)).toContain(share)

    const result = run(['doctor'], env)

    expect(result.error).toBeUndefined()

    expect(result.status).toBe(1)

    expect(output(result)).toMatch(/insecure/iu)

    expect(output(result)).toContain(share)

    expect(permissions(share)).toBe(0o777)

    expect(permissions(completions)).toBe(0o755)

    expect(readFileSync(brewLog, 'utf8')).toBe('')
  })

  it('repairs only audited directories with --fix --yes, including paths with spaces', () => {
    const { env, share, completions, brewLog } = createSandbox()
    const child = resolve(completions, 'unrelated directory')
    const file = resolve(child, 'group writable.txt')

    mkdirSync(child)

    chmodSync(child, 0o777)

    writeFileSync(file, 'keep these permissions\n')

    chmodSync(file, 0o666)

    const result = run(['doctor', '--fix', '--yes'], env)

    expect(result.error).toBeUndefined()

    expect(result.status, output(result)).toBe(0)

    expect(permissions(share)).toBe(0o755)

    expect(permissions(completions)).toBe(0o755)

    expect(permissions(child)).toBe(0o777)

    expect(permissions(file)).toBe(0o666)

    expect(readFileSync(file, 'utf8')).toBe('keep these permissions\n')

    expect(audit(env).status).toBe(0)

    expect(readFileSync(brewLog, 'utf8')).toBe('')
  })

  it.each(['', 'n\n'])('does not repair without consent (stdin %j)', input => {
    const { env, share, brewLog } = createSandbox()
    const result = run(['doctor', '--fix'], env, input)

    expect(result.error).toBeUndefined()

    expect(permissions(share)).toBe(0o777)

    expect(readFileSync(brewLog, 'utf8')).toBe('')
  })

  it('repairs after explicit affirmative consent without --yes', () => {
    const { env, share, brewLog } = createSandbox()
    const result = run(['doctor', '--fix'], env, 'y\n')

    expect(result.error).toBeUndefined()

    expect(result.status, output(result)).toBe(0)

    expect(permissions(share)).toBe(0o755)

    expect(audit(env).status).toBe(0)

    expect(readFileSync(brewLog, 'utf8')).toBe('')
  })

  it('does not repair insecure fpath directories outside the Homebrew share boundary', () => {
    const fixture = createSandbox()
    const outside = resolve(fixture.prefix, 'share-other')
    const outsideCompletions = resolve(outside, 'zsh-completions')

    mkdirSync(outsideCompletions, { recursive: true })

    chmodSync(outside, 0o777)

    chmodSync(outsideCompletions, 0o755)

    writeFileSync(resolve(outsideCompletions, '_outside'), '#compdef outside\n', { mode: 0o644 })

    const env = { ...fixture.env, FPATH: `${outsideCompletions}:${defaultFpath}` }

    expect(output(audit(env))).toContain(outside)

    const result = run(['doctor', '--fix', '--yes'], env)

    expect(result.error).toBeUndefined()

    expect(result.status).toBe(1)

    expect(permissions(fixture.share)).toBe(0o755)

    expect(permissions(outside)).toBe(0o777)

    expect(output(result)).toContain(outside)

    expect(readFileSync(fixture.brewLog, 'utf8')).toBe('')
  })

  it('does not chmod a symlinked completion directory or its external target', () => {
    const fixture = createSandbox()
    const target = resolve(fixture.home, 'external completions')

    mkdirSync(target)

    chmodSync(target, 0o777)

    writeFileSync(resolve(target, '_fixture'), '#compdef fixture\n', { mode: 0o644 })

    rmSync(fixture.completions, { recursive: true })

    symlinkSync(target, fixture.completions, 'dir')

    expect(output(audit(fixture.env))).toContain(fixture.completions)

    const result = run(['doctor', '--fix', '--yes'], fixture.env)

    expect(result.error).toBeUndefined()

    expect(result.status).toBe(1)

    expect(permissions(fixture.share)).toBe(0o755)

    expect(realpathSync(fixture.completions)).toBe(target)

    expect(permissions(target)).toBe(0o777)

    expect(output(result)).toMatch(/insecure/iu)

    expect(readFileSync(fixture.brewLog, 'utf8')).toBe('')
  })

  it.each([
    { directory: 'completion directory', mode: 0o777 },
    { directory: 'completion parent', mode: 0o755 }
  ])('finishes startup without prompting and excludes completions with an insecure $directory', ({ mode }) => {
    const { env, share, completions } = createSandbox()

    // Audit both a directly writable fpath entry and a secure entry beneath a writable parent.
    chmodSync(completions, mode)

    const result = startup(env)

    expect(result.error).toBeUndefined()

    expect(result.status).toBe(0)

    expect(output(result)).toMatch(/insecure/iu)

    expect(output(result)).toContain('doctor --fix')

    expect(output(result)).not.toMatch(/initialization aborted|ignore insecure directories and continue/iu)

    expect(result.stdout).toContain('startup-finished')

    expect(result.stdout).toContain('fixture-completion=missing')

    expect(result.stdout).toContain('fixture-autoload=0')

    expect(permissions(share)).toBe(0o777)
  })

  it('excludes symlinked completions beneath an insecure lexical parent', () => {
    const fixture = createSandbox()
    const target = resolve(fixture.home, 'secure external completions')

    mkdirSync(target)

    chmodSync(target, 0o755)

    writeFileSync(resolve(target, '_fixture'), '#compdef fixture\n', { mode: 0o644 })

    rmSync(fixture.completions, { recursive: true })

    symlinkSync(target, fixture.completions, 'dir')

    expect(output(audit(fixture.env))).toContain(fixture.share)

    const result = startup(fixture.env)

    expect(result.status, output(result)).toBe(0)

    expect(output(result)).toContain('insecure completion paths excluded')

    expect(result.stdout).toContain('fixture-completion=missing')

    expect(result.stdout).toContain('fixture-autoload=0')
  })

  it.each(['compaudit', 'compinit'])('does not bootstrap %s from writable completion paths', name => {
    const fixture = createSandbox()
    const marker = resolve(fixture.home, 'untrusted-function-ran')

    writeFileSync(
      resolve(fixture.completions, name),
      'print -r -- untrusted > "$HOME/untrusted-function-ran"\nreturn 0\n'
    )

    const result = startup(fixture.env)

    expect(result.status, output(result)).toBe(0)

    expect(output(result)).toContain('insecure completion paths excluded')

    expect(() => readFileSync(marker)).toThrow()

    const doctor = run(['doctor'], fixture.env)

    expect(output(doctor)).toContain(fixture.share)

    expect(output(doctor)).not.toContain('ok  Zsh completion permissions')

    expect(() => readFileSync(marker)).toThrow()
  })

  it.each(['compaudit', 'compinit'])('rejects %s symlinks resolving to a differently named function', name => {
    const fixture = createSandbox()
    const aliases = resolve(fixture.home, 'renamed implementations')
    const marker = resolve(fixture.home, 'untrusted-function-ran')
    const other = name === 'compaudit' ? 'compinit' : 'compaudit'

    mkdirSync(aliases)

    writeFileSync(
      resolve(fixture.completions, name),
      'print -r -- untrusted > "$HOME/untrusted-function-ran"\nreturn 0\n'
    )

    symlinkSync(systemFunction(other), resolve(aliases, name))

    const env = { ...fixture.env, FPATH: `${fixture.completions}:${aliases}:${defaultFpath}` }
    const result = startup(env)

    expect(result.status, output(result)).toBe(0)

    expect(result.stdout).toContain('startup-finished')

    expect(() => readFileSync(marker)).toThrow()

    const doctor = run(['doctor'], env)

    expect(output(doctor)).toContain('insecure  Zsh completion paths:')

    expect(() => readFileSync(marker)).toThrow()
  })

  it('pins the checked target when an intermediate file symlink changes before autoload', () => {
    const fixture = createSandbox()
    const hop = resolve(fixture.home, 'intermediate link')
    const replacement = resolve(fixture.home, 'replacement function')
    const marker = resolve(fixture.home, 'untrusted-function-ran')
    const trustedAudit = systemFunction('compaudit')
    const trustedInit = systemFunction('compinit')

    writeFileSync(replacement, 'print -r -- untrusted > "$HOME/untrusted-function-ran"\n')

    symlinkSync(trustedAudit, hop)

    symlinkSync(hop, resolve(fixture.completions, 'compaudit'))

    symlinkSync(trustedInit, resolve(fixture.completions, 'compinit'))

    const result = spawnSync(
      'zsh',
      [
        '-f',
        '-c',
        [
          'source "$SANTI020K_ASSET_DIR/zsh/completion-security.zsh"',
          'functions[original_trust]=$functions[santi020k_trusted_completion_path]',
          'santi020k_trusted_completion_path() {',
          '  original_trust "$1" || return 1',
          '  if [[ "$1" == "$TRUSTED_AUDIT" ]]; then',
          '    ln -sfn "$REPLACEMENT" "$INTERMEDIATE_LINK"',
          '  fi',
          '}',
          'santi020k_load_completion_functions || exit 1',
          'print -r -- "audit-source=$functions_source[compaudit]"',
          'compaudit >/dev/null 2>&1',
          'print -r -- bootstrap-finished'
        ].join('\n')
      ],
      {
        encoding: 'utf8',
        env: {
          ...fixture.env,
          FPATH: fixture.completions,
          TRUSTED_AUDIT: trustedAudit,
          REPLACEMENT: replacement,
          INTERMEDIATE_LINK: hop
        },
        input: '',
        timeout: 5000
      }
    )

    expect(result.status, output(result)).toBe(0)

    expect(result.stdout).toContain(`audit-source=${trustedAudit}`)

    expect(realpathSync(hop)).toBe(replacement)

    expect(() => readFileSync(marker)).toThrow()
  })

  it('fails closed when no trusted completion implementation is available', () => {
    const fixture = createSandbox()
    const result = startup({ ...fixture.env, FPATH: fixture.completions })

    expect(output(result)).toContain('no trusted Zsh compaudit implementation found')

    expect(result.stdout).toContain('startup-finished')

    expect(result.stdout).toContain('fixture-completion=missing')
  })

  it('loads secure completions through normal compinit without a warning', () => {
    const { env, share } = createSandbox()

    chmodSync(share, 0o755)

    const result = startup(env)

    expect(result.error).toBeUndefined()

    expect(result.status).toBe(0)

    expect(result.stdout).toContain('startup-finished')

    expect(result.stdout).toContain('fixture-completion=_fixture')

    expect(result.stdout).toContain('fixture-autoload=1')

    expect(output(result)).not.toMatch(/insecure|initialization aborted|doctor --fix/iu)
  })
})
