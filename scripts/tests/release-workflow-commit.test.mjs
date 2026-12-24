import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, expect, it as test } from 'vitest'

const directories = []
const environment = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')))
afterEach(() => {
  for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

test('trusts only the generated terminal formula before auditing and installing it', () => {
  const terminalWorkflow = readFileSync(
    new URL('../../.github/workflows/terminal-release.yml', import.meta.url),
    'utf8'
  )

  const steps = [
    'cp "$formula" "$tap_formula"',
    'brew trust --formula santi020k/tap/santi020k-terminal',
    'brew audit --strict --formula santi020k/tap/santi020k-terminal',
    'brew install --formula santi020k/tap/santi020k-terminal'
  ].map(command => terminalWorkflow.indexOf(command))

  expect(steps.every((position, index) => position >= 0 && (index === 0 || position > steps[index - 1]))).toBe(true)

  expect(terminalWorkflow).not.toContain('brew trust santi020k/tap')
})

test.each([true, false])('accepts only a merged Terminal source commit (merged: %s)', merged => {
  const terminalWorkflow = readFileSync(
    new URL('../../.github/workflows/terminal-release.yml', import.meta.url),
    'utf8'
  )
  const sourceStep = terminalWorkflow
    .split('      - name: Verify release source is merged into main\n')[1]
    .split('\n      - name:')[0]
  const sourceScript = sourceStep
    .split('        run: |\n')[1]
    .split('\n')
    .map(line => line.slice(10))
    .join('\n')
  const directory = mkdtempSync(join(tmpdir(), 'terminal-source-'))
  const git = args =>
    execFileSync('git', args, {
      cwd: directory,
      env: environment,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    }).trim()

  directories.push(directory)

  git(['init', '--quiet'])

  git(['config', 'user.name', 'Release test'])

  git(['config', 'user.email', 'test@santi020k.com'])

  git(['commit', '--quiet', '--allow-empty', '-m', 'test: merged release'])

  git(['update-ref', 'refs/remotes/origin/main', 'HEAD'])

  if (!merged) git(['commit', '--quiet', '--allow-empty', '-m', 'test: unmerged source'])

  const run = () =>
    execFileSync('bash', ['-e', '-c', sourceScript], {
      cwd: directory,
      env: { ...environment, RELEASE_COMMIT: git(['rev-parse', 'HEAD']) },
      stdio: ['ignore', 'pipe', 'pipe']
    })

  if (merged) expect(run).not.toThrow()
  else expect(run).toThrow()
})
