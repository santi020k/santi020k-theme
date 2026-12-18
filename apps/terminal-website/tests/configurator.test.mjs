// @vitest-environment jsdom
import { afterEach, expect, it as test, vi } from 'vitest'

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))

  document.head.innerHTML = ''

  document.body.innerHTML = ''

  vi.unstubAllGlobals()
})

test('keeps the shell, prompt modules and generated commands in sync across preset changes', async () => {
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }))

  document.head.innerHTML = '<meta name="theme-page" content="terminal">'

  document.body.innerHTML = `
    <div data-configurator>
      <form>
        <input type="radio" name="shell" value="zsh" checked>
        <input type="radio" name="shell" value="fish">
        <input type="radio" name="prompt" value="rich" checked>
        <input type="radio" name="prompt" value="minimal">
        <input name="terminal" value="kitty">
        <input name="palette" value="light">
        <fieldset data-runtime-modules>
          <input type="checkbox" name="module" value="nodejs" checked>
          <input type="checkbox" name="module" value="rust">
        </fieldset>
      </form>
      <div class="terminal"><span data-shell-name></span><span class="runtime"></span></div>
      <code data-config-command></code>
      <div data-custom-command><code data-prompt-command></code></div>
    </div>`

  await import('../src/main.js')

  const custom = document.querySelector('[data-custom-command]')

  expect(custom).toHaveProperty('hidden', true)

  document.querySelector('[value="fish"]')?.click()

  document.querySelector('[value="rust"]')?.click()

  expect(document.querySelector('[data-shell-name]')?.textContent).toBe('fish')

  expect(document.querySelector('[data-config-command]')?.textContent).toBe(
    'santi020k-terminal configure fish rich kitty light'
  )

  expect(document.querySelector('.runtime')?.textContent).toBe('node rust')

  expect(custom).toHaveProperty('hidden', false)

  expect(custom?.textContent).toBe('santi020k-terminal prompt build my-prompt nodejs,rust,cmd_duration,time light')

  document.querySelector('[value="minimal"]')?.click()

  expect(document.querySelectorAll('[name="module"]:disabled')).toHaveLength(2)

  expect(custom).toHaveProperty('hidden', true)

  document.querySelector('[value="rich"]')?.click()

  expect(custom).toHaveProperty('hidden', false)

  expect(document.querySelector('.runtime')?.textContent).toBe('node rust')
})
