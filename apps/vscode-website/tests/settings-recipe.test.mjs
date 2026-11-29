// @vitest-environment jsdom
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const fixture = `
  <div class="settings-builder">
    <div class="settings-style"><select>
      <option value="base">Base</option><option value="bold">Bold</option><option value="italic">Italic</option>
    </select></div>
    <input type="checkbox" class="settings-auto" checked>
    <input type="checkbox" class="settings-font" checked>
    <pre><code class="settings-code"></code></pre>
    <button class="settings-copy" type="button"><span data-roll><span><span class="settings-copy-label">Copy settings</span></span></span><svg aria-hidden="true"></svg></button>
  </div>
  <div class="preview-theme-select"><select><option value="dark">Dark</option><option value="light">Light</option></select></div>
  <div class="editor-preview"><span class="preview-filename"></span><pre class="preview-code"></pre></div>
`

const element = selector => {
  const found = document.querySelector(selector)

  if (!found) throw new Error(`Missing fixture element: ${selector}`)

  return found
}

const writeText = vi.fn()

beforeAll(async () => {
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }))

  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })

  await import('../src/main.js')
})

afterAll(() => vi.unstubAllGlobals())

beforeEach(() => {
  writeText.mockReset()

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

describe('VS Code settings recipe', () => {
  it('builds the recipe for the selected syntax style', () => {
    const select = element('.settings-style select')

    if (!(select instanceof HTMLSelectElement)) throw new Error('Expected a native Select fallback')

    select.value = 'italic'

    select.dispatchEvent(new Event('change', { bubbles: true }))

    const recipe = JSON.parse(element('.settings-code').textContent ?? '')

    expect(recipe['workbench.colorTheme']).toBe('santi020k dark italic')

    expect(recipe['workbench.preferredLightColorTheme']).toBe('santi020k light italic')

    expect(recipe['editor.fontLigatures']).toBe(true)
  })

  it('confirms a copy in the label and keeps the pill markup', async () => {
    writeText.mockResolvedValue(undefined)

    element('.settings-copy').dispatchEvent(new MouseEvent('click', { bubbles: true }))

    await vi.waitFor(() => expect(element('.settings-copy-label').textContent).toBe('Copied'))

    expect(writeText).toHaveBeenCalledWith(element('.settings-code').textContent)

    expect(element('.settings-copy [data-roll]')).toBeTruthy()

    expect(element('.settings-copy svg')).toBeTruthy()
  })

  it('reports a failed copy in the label', async () => {
    writeText.mockRejectedValue(new Error('denied'))

    element('.settings-copy').dispatchEvent(new MouseEvent('click', { bubbles: true }))

    await vi.waitFor(() => expect(element('.settings-copy-label').textContent).toBe('Could not copy'))
  })
})
