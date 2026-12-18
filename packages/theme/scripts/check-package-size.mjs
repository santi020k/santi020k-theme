import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { assets } from '../index.js'

const bytesPerMiB = 1024 * 1024
const maxBytes = 6 * bytesPerMiB
const temporaryDirectory = mkdtempSync(join(tmpdir(), 'santi020k-package-size-'))
const tarball = join(temporaryDirectory, 'theme.tgz')
const pnpm = process.env.npm_execpath ?? 'pnpm'
const [command, ...args] = /\.[cm]?js$/iu.test(pnpm) ? [process.execPath, pnpm] : [pnpm]

try {
  const report = execFileSync(command, [...args, 'pack', '--out', tarball, '--json'], {
    cwd: new URL('../', import.meta.url),
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit']
  })

  const packagedPaths = new Set(JSON.parse(report).files.map(({ path }) => path))

  assert.ok(
    ![...packagedPaths].some(path => path.startsWith('assets/wallpapers/')),
    'Gallery wallpapers must stay out of the npm tarball'
  )

  const missingAssets = assets.map(({ path }) => path).filter(path => !packagedPaths.has(path))

  assert.deepEqual(missingAssets, [], 'The public asset manifest must resolve to files in the npm tarball')

  const size = statSync(tarball).size
  const summary = `@santi020k/theme tarball is ${(size / bytesPerMiB).toFixed(2)} MiB (budget ${maxBytes / bytesPerMiB} MiB).`

  if (size > maxBytes) throw new Error(summary + ' Review packaged assets before increasing the budget.')

  console.log(summary)
} finally {
  rmSync(temporaryDirectory, { recursive: true, force: true })
}
