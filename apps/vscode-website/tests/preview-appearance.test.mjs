// @vitest-environment jsdom
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { previewSamples } from '../src/data/preview-samples'

const sample = (language, name) =>
  `<div class="split-editor" data-language="${language}"><span data-theme-name="${name}">${name}</span></div>`

const template = (key, language, name) => `<template data-preview-sample="${key}">${sample(language, name)}</template>`

const fixture = `
  <button class="theme-toggle" id="site-theme"></button>
  <div class="editor-preview" data-preview-variant="normal">
    <div class="preview-lang-select"><select>
      <option value="ts">TypeScript</option><option value="rust">Rust</option><option value="cobol">COBOL</option>
    </select></div>
    <div class="preview-contrast-select"><select>
      <option value="standard">Standard</option><option value="high">High contrast</option>
    </select></div>
    <div class="preview-variant-select"><select>
      <option value="normal">Regular</option><option value="bold">Bold</option><option value="italic">Italic</option>
    </select></div>
    <div class="preview-code" data-preview-initial="ts-standard">${sample('ts', 'santi020k dark')}</div>
    ${template('ts-high', 'ts', 'santi020k high contrast dark')}
    ${template('rust-standard', 'rust', 'santi020k dark')}
    ${template('rust-high', 'rust', 'santi020k high contrast dark')}
  </div>
`

const element = selector => {
  const found = document.querySelector(selector)

  if (!found) throw new Error(`Missing fixture element: ${selector}`)

  return found
}

const choose = (name, value) => {
  const select = element(`.preview-${name}-select select`)

  if (!(select instanceof HTMLSelectElement)) throw new Error('Expected a native Select fallback')

  select.value = value

  select.dispatchEvent(new Event('change', { bubbles: true }))
}

const shown = () => ({
  language: element('.preview-code .split-editor').getAttribute('data-language'),
  theme: element('.preview-code [data-theme-name]').textContent
})

beforeAll(async () => {
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }))

  await import('../src/main.js')
})

afterAll(() => vi.unstubAllGlobals())

beforeEach(() => {
  document.head.innerHTML = '<meta name="theme-page" content="vscode">'

  document.body.innerHTML = fixture

  document.documentElement.setAttribute('data-theme', 'dark')

  document.dispatchEvent(new Event('astro:page-load'))
})

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))

  document.head.innerHTML = ''

  document.body.innerHTML = ''
})

describe('VS Code preview samples', () => {
  it.each(previewSamples)('fits $label in the opening preview', ({ code, filename }) => {
    const lines = code.split('\n')

    expect(lines.length).toBeGreaterThanOrEqual(10)

    expect(lines.length).toBeLessThanOrEqual(15)

    expect(Math.max(...lines.map(line => line.length))).toBeLessThanOrEqual(72)

    expect(filename).toMatch(/^[\w-]+\.\w+$/u)
  })

  it('lists each language once', () => {
    expect(new Set(previewSamples.map(({ value }) => value)).size).toBe(previewSamples.length)
  })
})

describe('VS Code preview', () => {
  it('shows the chosen language and returns to the first one', () => {
    const first = element('.preview-code .split-editor')

    choose('lang', 'rust')

    expect(shown()).toEqual({ language: 'rust', theme: 'santi020k dark' })

    choose('lang', 'ts')

    expect(element('.preview-code .split-editor')).toBe(first)

    expect(document.querySelectorAll('.preview-code .split-editor')).toHaveLength(1)
  })

  it('keeps the contrast and the syntax style when the language changes', () => {
    choose('contrast', 'high')

    choose('variant', 'italic')

    choose('lang', 'rust')

    expect(shown()).toEqual({ language: 'rust', theme: 'santi020k high contrast dark italic' })

    expect(element('.editor-preview').getAttribute('data-preview-variant')).toBe('italic')

    choose('variant', 'normal')

    expect(shown().theme).toBe('santi020k high contrast dark')
  })

  it('keeps the current sample when a language has no preview', () => {
    choose('lang', 'cobol')

    expect(shown().language).toBe('ts')
  })

  it('always shows both appearances, whichever one the page uses', () => {
    choose('lang', 'rust')

    const before = element('.preview-code').innerHTML

    for (const theme of ['light', 'dark']) {
      document.documentElement.setAttribute('data-theme', theme)

      element('#site-theme').dispatchEvent(new CustomEvent('ui:theme-change', { bubbles: true, detail: { theme } }))

      expect(element('.preview-code').innerHTML).toBe(before)
    }
  })

  it('stops updating a departing page and binds the returning page', () => {
    document.dispatchEvent(new Event('astro:before-swap'))

    choose('lang', 'rust')

    expect(shown().language).toBe('ts')

    document.body.innerHTML = fixture

    document.dispatchEvent(new Event('astro:page-load'))

    choose('lang', 'rust')

    expect(shown().language).toBe('rust')
  })
})
