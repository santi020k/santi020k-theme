import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { describe, expect, test as it } from 'vitest'

import { extensionPackageDir, fromExtensionPackage } from '../scripts/paths.mjs'
import { sourceThemeVariants } from '../scripts/variants.mjs'

const readBaseThemes = root =>
  new Map(sourceThemeVariants.map(({ path }) => [path, readFileSync(join(root, path), 'utf8')]))

describe('generated base themes', () => {
  it('checked-in base themes match the token source output', () => {
    const fixture = mkdtempSync(join(tmpdir(), 'santi-base-themes-'))

    try {
      cpSync(fromExtensionPackage('scripts'), join(fixture, 'scripts'), { recursive: true })

      cpSync(fromExtensionPackage('src/tokens'), join(fixture, 'src/tokens'), { recursive: true })

      mkdirSync(join(fixture, 'themes'))

      for (const script of ['generate-base-themes', 'format-themes']) {
        execFileSync(process.execPath, [`scripts/${script}.mjs`], { cwd: fixture, stdio: 'pipe' })

        expect(readBaseThemes(fixture)).toEqual(readBaseThemes(extensionPackageDir))
      }
    } finally {
      rmSync(fixture, { force: true, recursive: true })
    }
  })
})
