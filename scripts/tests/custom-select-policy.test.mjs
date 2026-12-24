import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import { afterAll, describe, expect, it } from 'vitest'

const root = resolve(import.meta.dirname, '../..')
const biome = join(root, 'node_modules/.bin/biome')
const directory = mkdtempSync(join(tmpdir(), 'custom-select-policy-'))

// Biome applies pawl.config.json's noRestrictedImports to Astro frontmatter, so lint a file with the repository config.
const importMessages = source => {
  const file = join(directory, `${crypto.randomUUID()}.astro`)

  writeFileSync(file, source)

  const result = spawnSync(
    biome,
    ['lint', '--reporter=json', `--config-path=${root}`, '--only=style/noRestrictedImports', file],
    {
      cwd: root,
      encoding: 'utf8'
    }
  )

  return JSON.parse(result.stdout).diagnostics.filter(
    diagnostic => diagnostic.category === 'lint/style/noRestrictedImports'
  )
}

// Biome reads Astro frontmatter but not templates, so a raw select in a template is found here instead.
// Git lists new templates and ones deleted but not yet staged, so both read the working tree.
const templatesWithRawSelect = () =>
  execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z', 'apps/**/*.astro'], {
    cwd: root,
    encoding: 'utf8'
  })
    .split('\0')
    .filter(path => path && existsSync(join(root, path)))
    .filter(path => /<select[\s>]/u.test(readFileSync(join(root, path), 'utf8').replace(/^---\n[\s\S]*?\n---\n/u, '')))

describe('custom selection policy', () => {
  afterAll(() => rmSync(directory, { force: true, recursive: true }))

  it('rejects native imports, including aliases', () => {
    const imported = importMessages(
      '---\nimport { NativeSelect as Choice } from "@santi020k/lumen-astro"\n---\n<Choice />\n'
    )

    expect(imported).toHaveLength(1)
  })

  it('accepts Lumen Select with its built-in fallback', () => {
    const messages = importMessages(
      '---\nimport { Select } from "@santi020k/lumen-astro"\n---\n<Select options={["Dark", "Light"]} />\n'
    )

    expect(messages).toEqual([])
  })

  it('keeps raw browser selects out of Astro templates', () => {
    expect(templatesWithRawSelect()).toEqual([])
  })
})
