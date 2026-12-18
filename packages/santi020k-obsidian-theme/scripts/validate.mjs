import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { contrastRatio } from '../../../scripts/lib/color-contrast.mjs'

export const validateObsidianTheme = (css, manifest) => {
  assert.equal(manifest.name, 'Santi020k')

  assert.match(manifest.version, /^\d+\.\d+\.\d+$/)

  assert.match(manifest.minAppVersion, /^\d+\.\d+\.\d+$/)

  assert.equal(manifest.authorUrl, 'https://santi020k.com')

  assert.doesNotMatch(css, /!important|@import|url\(/i, 'Theme must be self-contained and preserve native overrides')

  assert.match(
    css,
    /\.cm-searchMatch\s*\{[^}]*background-color:\s*transparent;[^}]*box-shadow:[^;]*var\(--text-warning\)/,
    'Search matches must leave selections visible'
  )

  for (const appearance of ['dark', 'light']) {
    const block = css.match(new RegExp(`\\.theme-${appearance} \\{([^}]+)\\}`))?.[1]

    assert.ok(block, `Missing ${appearance} appearance`)

    const variables = new Map([...block.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(match => [match[1], match[2]]))

    const color = name => {
      const value = variables.get(name)

      assert.match(value ?? '', /^#[\da-f]{6}$/i, `Missing or invalid ${name}`)

      return value
    }

    const selection = color('text-selection')
    const inactive = color('text-selection-inactive')

    assert.ok(contrastRatio(selection, color('background-primary')) >= 2, `${appearance}: selection on canvas`)

    assert.ok(
      contrastRatio(selection, color('background-secondary')) >= 1.8,
      `${appearance}: selection on secondary surface`
    )

    assert.ok(
      contrastRatio(inactive, color('background-primary')) >= 1.5,
      `${appearance}: inactive selection on canvas`
    )

    assert.ok(contrastRatio(selection, inactive) >= 1.2, `${appearance}: focused and unfocused selection`)

    for (const variable of ['text-highlight-bg', 'tag-background', 'background-modifier-hover']) {
      assert.notEqual(selection, color(variable), `${appearance}: ${variable} looks like a selection`)
    }

    for (const foreground of [
      'text-normal',
      'text-muted',
      'text-faint',
      'text-accent',
      'text-error',
      'text-warning',
      'text-success',
      'code-comment',
      'code-normal',
      'code-function',
      'code-keyword',
      'code-string',
      'code-value',
      'code-tag',
      'code-operator',
      'code-property',
      'code-punctuation',
      'link-color'
    ]) {
      for (const background of [
        'background-primary',
        'background-secondary',
        'text-highlight-bg',
        'text-selection',
        'text-selection-inactive'
      ]) {
        assert.ok(
          contrastRatio(color(foreground), color(background)) >= 4.5,
          `${appearance}: ${foreground} on ${background}`
        )
      }
    }

    for (const [foreground, background] of [
      ['text-on-accent', 'interactive-accent'],
      ['text-on-accent', 'interactive-accent-hover'],
      ['checkbox-marker-color', 'checkbox-color'],
      ['checkbox-marker-color', 'checkbox-color-hover'],
      ['tag-color', 'tag-background'],
      ['nav-item-color-active', 'nav-item-background-active']
    ]) {
      assert.ok(
        contrastRatio(color(foreground), color(background)) >= 4.5,
        `${appearance}: ${foreground} on ${background}`
      )
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  validateObsidianTheme(
    readFileSync(new URL('../theme.css', import.meta.url), 'utf8'),
    JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'))
  )

  console.log('Validated Obsidian manifest, offline CSS and dark/light text contrast.')
}
