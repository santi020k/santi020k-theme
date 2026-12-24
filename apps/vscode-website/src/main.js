import {
  bindPreferredSiteThemeSync,
  bindSiteNavigation,
  SITE_DESKTOP_NAV_QUERY,
  syncSiteThemeToggle
} from '@santi020k/theme/site'

import { bindPageLifecycle } from '../../website/src/utils/page-lifecycle'

import { settingsRecipe } from './preview'

/** Swap the preview for the chosen language, contrast and syntax style. */
const bindPreview = signal => {
  const preview = document.querySelector('.editor-preview')
  const stage = preview?.querySelector('.preview-code')
  const first = stage?.firstElementChild

  if (!preview || !stage || !first) return

  // The first sample is already on the page. The others are copied from their template once.
  const samples = new Map([[stage.getAttribute('data-preview-initial'), first]])

  const sampleFor = key => {
    const template = preview.querySelector(`template[data-preview-sample="${key}"]`)
    const copy = template?.content.firstElementChild?.cloneNode(true)

    if (!samples.has(key) && copy) samples.set(key, copy)

    return samples.get(key)
  }

  const chosen = name => preview.querySelector(`.preview-${name}-select select`)?.value

  const update = () => {
    const variant = chosen('variant') ?? 'normal'
    const sample = sampleFor(`${chosen('lang')}-${chosen('contrast')}`)

    if (!sample) return

    for (const label of sample.querySelectorAll('[data-theme-name]')) {
      const name = label.getAttribute('data-theme-name')

      label.textContent = variant === 'normal' ? name : `${name} ${variant}`
    }

    preview.setAttribute('data-preview-variant', variant)

    stage.replaceChildren(sample)
  }

  for (const select of preview.querySelectorAll('select')) select.addEventListener('change', update, { signal })
}

bindPageLifecycle('vscode', signal => {
  bindPreview(signal)

  const buildSettingsRecipe = () => {
    const output = settingsRecipe({
      style: document.querySelector('.settings-style select')?.value,
      auto: document.querySelector('.settings-auto')?.checked,
      font: document.querySelector('.settings-font')?.checked
    })

    const code = document.querySelector('.settings-code')

    if (code) code.textContent = output

    return output
  }

  for (const control of document.querySelectorAll('.settings-builder input, .settings-builder select'))
    control.addEventListener('change', buildSettingsRecipe)

  document.querySelector('.settings-copy')?.addEventListener('click', async event => {
    const button = event.currentTarget

    if (!(button instanceof HTMLButtonElement)) return

    // The pill keeps its roll and icon; only the label text changes.
    const label = button.querySelector('.settings-copy-label') ?? button

    try {
      await navigator.clipboard.writeText(buildSettingsRecipe())

      label.textContent = 'Copied'
    } catch {
      label.textContent = 'Could not copy'
    }

    window.setTimeout(() => {
      if (label.isConnected) label.textContent = 'Copy settings'
    }, 1800)
  })

  buildSettingsRecipe()

  // ── Boot ──────────────────────────────────────────────────────────────────────
  // Theme is already set by the anti-FOUC inline script in <head>. Lumen's <ThemeToggle> animates
  // the switch, so only the button state follows it here.
  const toggle = document.querySelector('.theme-toggle')
  const header = document.querySelector('.site-header')
  const navToggle = document.querySelector('.nav-toggle')
  const navLinks = document.querySelectorAll('.nav-links a')
  const desktopNavQuery = window.matchMedia(SITE_DESKTOP_NAV_QUERY)

  syncSiteThemeToggle(toggle)

  const disposeNavigation = bindSiteNavigation({
    desktopNavQuery,
    header,
    navLinks,
    navToggle
  })

  // Respect OS-level theme changes (only when user has no stored preference)
  const disposePreference = bindPreferredSiteThemeSync({
    onThemeChange: () => {
      syncSiteThemeToggle(toggle)
    }
  })

  // Lumen bubbles changes from both the desktop and mobile appearance controls.
  document.addEventListener(
    'ui:theme-change',
    () => {
      syncSiteThemeToggle(toggle)
    },
    { signal }
  )

  // Clipboard handlers
  const setupClipboard = () => {
    const installBtn = document.querySelector('.button-copy-install')
    const settingsBtn = document.querySelector('.button-copy-settings')

    if (installBtn) {
      const commandText = installBtn.querySelector('.command')
      const originalText = commandText?.textContent ?? 'ext install santi020k.santi020k-theme'

      installBtn.addEventListener('click', async () => {
        const command = 'ext install santi020k.santi020k-theme'

        try {
          await navigator.clipboard.writeText(command)

          if (commandText) {
            commandText.textContent = 'Copied to clipboard!'

            installBtn.setAttribute('aria-label', 'Installation command copied')

            setTimeout(() => {
              commandText.textContent = originalText

              installBtn.setAttribute('aria-label', 'Copy ext install santi020k.santi020k-theme')
            }, 2000)
          }
        } catch (error) {
          globalThis.reportError(error)
        }
      })
    }

    if (settingsBtn) {
      settingsBtn.addEventListener('click', async () => {
        const settings = {
          'editor.fontFamily': "'Fira Code', Menlo, monospace",
          'editor.fontLigatures': true,
          'editor.fontWeight': '500',
          'editor.lineHeight': 1.9,
          'editor.letterSpacing': -0.2
        }

        try {
          await navigator.clipboard.writeText(JSON.stringify(settings, null, 2))

          const originalHtml = settingsBtn.innerHTML

          settingsBtn.innerHTML = '<span>Copied!</span>'

          setTimeout(() => {
            settingsBtn.innerHTML = originalHtml
          }, 2000)
        } catch (error) {
          globalThis.reportError(error)
        }
      })
    }
  }

  setupClipboard()

  return () => {
    disposeNavigation()

    disposePreference()
  }
})
