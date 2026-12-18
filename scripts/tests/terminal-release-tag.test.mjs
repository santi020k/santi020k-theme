import { describe, expect, test as it, vi } from 'vitest'

import { ensureTerminalReleaseTag } from '../ensure-terminal-release-tag.mjs'

const head = '4c07cb1'.padEnd(40, '0')
const other = 'b'.repeat(40)
const tagObject = 'c'.repeat(40)
const tag = 'santi020k-terminal-v1.1.1'
const ref = `refs/tags/${tag}`
const repository = 'santi020k/santi020k-theme'
const endpoint = `repos/${repository}/git`

const createTag = [
  'api',
  '--method',
  'POST',
  `${endpoint}/tags`,
  '-f',
  `tag=${tag}`,
  '-f',
  `message=${tag}`,
  '-f',
  `object=${head}`,
  '-f',
  'type=commit',
  '--jq',
  '.sha'
]

const createRef = ['api', '--method', 'POST', `${endpoint}/refs`, '-f', `ref=${ref}`, '-f', `sha=${tagObject}`]

const fixture = ({ ci = false, remote = '', local = '', localTarget = head, apiTagObject = tagObject } = {}) => {
  const env = ci
    ? { GITHUB_ACTIONS: 'true', GITHUB_REPOSITORY: repository, GH_TOKEN: 'test-token' }
    : { GITHUB_ACTIONS: 'false' }

  const log = vi.fn()

  const run = vi.fn((command, args) => {
    const invocation = `${command} ${args.join(' ')}`

    switch (invocation) {
      case 'git rev-parse HEAD':
        return `${head}\n`

      case `git ls-remote --tags origin ${ref} ${ref}^{}`:
        return remote

      case `git tag --list ${tag}`:
        return local

      case `git rev-parse ${ref}^{commit}`:
        return `${localTarget}\n`

      case `git tag -a ${tag} ${head} -m ${tag}`:
        local = tag

        return ''

      case `git push origin ${ref}`:
        remote = `${tagObject}\t${ref}\n${head}\t${ref}^{}\n`

        return ''

      case `gh ${createTag.join(' ')}`:
        return `${apiTagObject}\n`

      case `gh ${createRef.join(' ')}`:
        remote = `${tagObject}\t${ref}\n${head}\t${ref}^{}\n`

        return '{}\n'

      default:
        throw new Error(`Unexpected command: ${invocation}`)
    }
  })

  const ensure = () => ensureTerminalReleaseTag({ version: '1.1.1', env, run, log })

  const writes = () =>
    run.mock.calls.filter(
      ([command, args]) => command === 'gh' || args[0] === 'push' || (args[0] === 'tag' && args[1] === '-a')
    )

  return { ensure, env, log, run, writes }
}

describe('Terminal release tags', () => {
  it('creates a pinned annotated local tag and pushes with normal hooks', () => {
    const { ensure, env, log, run } = fixture()

    ensure()

    expect(run).toHaveBeenCalledWith('git', ['tag', '-a', tag, head, '-m', tag], expect.any(Object))

    expect(run).toHaveBeenLastCalledWith('git', ['push', 'origin', ref], expect.any(Object))

    expect(log).toHaveBeenCalledWith(`Published ${tag}`)

    for (const [, , options] of run.mock.calls) {
      expect(options.env).toBe(env)

      expect(options.env).not.toHaveProperty('HUSKY')

      expect(options.env).not.toHaveProperty('GIT_CONFIG_COUNT')
    }
  })

  it('reuses a matching local tag without recreating it', () => {
    const { ensure, writes } = fixture({ local: tag })

    ensure()

    expect(writes().map(([command, args]) => [command, args])).toEqual([['git', ['push', 'origin', ref]]])
  })

  it('uses authenticated GitHub annotated tag and ref APIs in Actions, never git push or tag creation', () => {
    const { ensure, env, log, run, writes } = fixture({ ci: true })

    ensure()

    expect(writes().map(([command, args]) => [command, args])).toEqual([
      ['gh', createTag],
      ['gh', createRef]
    ])

    expect(run).toHaveBeenCalledWith('gh', createTag, expect.objectContaining({ env }))

    expect(run).toHaveBeenCalledWith('gh', createRef, expect.objectContaining({ env }))

    expect(JSON.stringify(log.mock.calls)).not.toContain(env.GH_TOKEN)

    expect(JSON.stringify(run.mock.calls.map(([, args]) => args))).not.toContain(env.GH_TOKEN)
  })

  it('creates the CI annotated tag even when a matching local tag exists', () => {
    const { ensure, writes } = fixture({ ci: true, local: tag })

    ensure()

    expect(writes().map(([command, args]) => [command, args])).toEqual([
      ['gh', createTag],
      ['gh', createRef]
    ])
  })

  it.each(['GITHUB_REPOSITORY', 'GH_TOKEN'])('requires %s in Actions before any commands', name => {
    const { ensure, env, run } = fixture({ ci: true })

    delete env[name]

    expect(ensure).toThrow('GITHUB_REPOSITORY and GH_TOKEN are required')

    expect(run).not.toHaveBeenCalled()
  })

  it('requires the exact Actions flag before selecting the API path', () => {
    const { ensure, env, run } = fixture()

    env.GITHUB_ACTIONS = 'false'

    env.CI = 'true'

    ensure()

    expect(run).toHaveBeenLastCalledWith('git', ['push', 'origin', ref], expect.any(Object))
  })

  describe.each([false, true])('with GITHUB_ACTIONS=%s', ci => {
    it.each([`${head}\t${ref}\n`, `${tagObject}\t${ref}\n${head}\t${ref}^{}\n`])(
      'is idempotent for an existing matching remote tag: %s',
      remote => {
        const { ensure, log, writes } = fixture({ ci, remote })

        ensure()

        expect(writes()).toEqual([])

        expect(log).toHaveBeenCalledWith(`${tag} already exists on origin`)
      }
    )

    it('is idempotent after publishing a new tag', () => {
      const { ensure, run, writes } = fixture({ ci })

      ensure()

      run.mockClear()

      ensure()

      expect(writes()).toEqual([])
    })

    it.each([`${other}\t${ref}\n`, `${head}\t${ref}\n${other}\t${ref}^{}\n`])(
      'rejects an immutable remote tag mismatch: %s',
      remote => {
        const { ensure, writes } = fixture({ ci, remote })

        expect(ensure).toThrow(`Remote tag ${tag} does not point to the current release commit ${head}`)

        expect(writes()).toEqual([])
      }
    )

    it.each(['', `${head}\t${ref}\n`])('rejects a local mismatch even if the remote already matches: %s', remote => {
      const { ensure, writes } = fixture({ ci, local: tag, localTarget: other, remote })

      expect(ensure).toThrow(`Local tag ${tag} does not point to the current release commit ${head}`)

      expect(writes()).toEqual([])
    })
  })

  it('does not create a ref when GitHub returns an invalid tag object SHA', () => {
    const { ensure, writes } = fixture({ ci: true, apiTagObject: '' })

    expect(ensure).toThrow('GitHub did not return a valid annotated tag object SHA')

    expect(writes()).toHaveLength(1)
  })

  it('propagates API failure without falling back to git push', () => {
    const { ensure, run, writes } = fixture({ ci: true })
    const execute = run.getMockImplementation()

    run.mockImplementation((command, args, options) => {
      if (command === 'gh') throw new Error('GitHub API rejected the request')

      return execute(command, args, options)
    })

    expect(ensure).toThrow('GitHub API rejected the request')

    expect(writes().map(([command]) => command)).toEqual(['gh'])
  })
})
