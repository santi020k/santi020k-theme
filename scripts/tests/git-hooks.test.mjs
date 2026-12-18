import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, test as it } from 'vitest'
import { parse } from 'yaml'

const root = resolve(import.meta.dirname, '../..')

// quality.yml declares the hooks; `quality hooks install` writes launchers that run these steps in order.
const hooks = async () => parse(await readFile(resolve(root, 'quality.yml'), 'utf8')).hooks

const cases = [
  {
    event: 'pre-commit',
    command: 'pnpm',
    args: ['--silent', 'exec', 'pawl', 'check', '--changed'],
    passHookArgs: undefined
  },
  { event: 'pre-push', command: 'pnpm', args: ['run', 'pre-push'], passHookArgs: undefined },
  { event: 'commit-msg', command: 'quality', args: ['commit', 'check'], passHookArgs: true }
]

describe('Git hook steps', () => {
  it.each(cases)('$event preserves its command contract', async ({ event, command, args, passHookArgs }) => {
    const steps = (await hooks())[event].steps

    expect(steps).toHaveLength(1)

    expect(steps[0]).toMatchObject({ command, args })

    expect(steps[0].pass_hook_args).toBe(passHookArgs)
  })

  it('pushes only after the full dependency audit and validation', async () => {
    const { scripts } = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'))

    expect(scripts['pre-push']).toBe('pnpm run audit:dependencies && pnpm run validate')

    expect(scripts['hooks:install']).toBe('quality hooks install')
  })
})
