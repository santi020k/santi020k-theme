import { execFile } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'

import { createVSIX } from '@vscode/vsce'
import { expect, test } from 'vitest'

const exec = promisify(execFile)
const extension = resolve(import.meta.dirname, '../../packages/santi020k-theme')

test('the release uploads one VSIX with OIDC for Marketplace and a separate Open VSX token', async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'theme-marketplace-'))

  try {
    const manifest = await readFile(join(extension, 'package.json'), 'utf8')
    const { name, version } = JSON.parse(manifest)
    const vsix = `${name}-${version}.vsix`

    await createVSIX({ cwd: extension, packagePath: join(cwd, vsix), dependencies: false })

    // Intercept the registry commands before either client can make a real upload.
    await writeFile(join(cwd, 'package.json'), manifest)

    await writeFile(join(cwd, 'fetch.mjs'), 'globalThis.fetch = async () => Response.json({ allVersions: {} })')

    await writeFile(
      join(cwd, 'pnpm'),
      `#!/bin/sh
case "$*" in
  "exec vsce show santi020k.santi020k-theme --json") echo '{"versions":[]}' ;;
  "exec ovsx publish "*) test -n "$OVSX_PAT" || exit 1; echo "$*" >> calls ;;
  *) echo "$*" >> calls ;;
esac
`,
      { mode: 0o755 }
    )

    await exec(
      process.execPath,
      ['--import', join(cwd, 'fetch.mjs'), join(extension, 'scripts/publish-registries.mjs'), '--validated'],
      {
        cwd,
        env: {
          PATH: `${cwd}:/usr/bin:/bin`,
          CI: 'true',
          GITHUB_ACTIONS: 'true',
          OVSX_PAT: 'fixture',
          ACTIONS_ID_TOKEN_REQUEST_URL: 'https://example.invalid/token',
          ACTIONS_ID_TOKEN_REQUEST_TOKEN: 'fixture'
        }
      }
    )

    expect((await readFile(join(cwd, 'calls'), 'utf8')).trim().split('\n')).toEqual([
      `exec vsce publish --oidc --packagePath ${vsix} --skip-duplicate`,
      `exec ovsx publish ${vsix} --skip-duplicate`
    ])
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
}, 30000)
