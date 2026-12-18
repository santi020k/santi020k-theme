import {
  bindPreferredSiteThemeSync,
  bindSiteNavigation,
  SITE_DESKTOP_NAV_QUERY,
  syncSiteThemeToggle
} from '@santi020k/theme/site'

import { bindPageLifecycle } from '../../website/src/utils/page-lifecycle'

bindPageLifecycle('terminal', () => {
  // The theme toggle is Lumen's <ThemeToggle>, which already animates the
  // switch with its own circular reveal effect (see UIPrimitives). We only
  // need to keep the button's aria state in sync with the current theme.
  const toggle = document.querySelector('.theme-toggle')

  syncSiteThemeToggle(toggle)

  toggle?.addEventListener('ui:theme-change', () => syncSiteThemeToggle(toggle))

  const disposeNavigation = bindSiteNavigation({
    desktopNavQuery: window.matchMedia(SITE_DESKTOP_NAV_QUERY),
    header: document.querySelector('.site-header'),
    navLinks: document.querySelectorAll('#primary-navigation a'),
    navToggle: document.querySelector('.nav-toggle')
  })
  const disposePreference = bindPreferredSiteThemeSync({ onThemeChange: () => syncSiteThemeToggle(toggle) })

  for (const button of document.querySelectorAll('[data-preset]'))
    button.addEventListener('click', () => {
      const terminal = button.closest('.terminal')

      terminal.dataset.terminalTheme = button.dataset.preset

      for (const item of terminal.querySelectorAll('[data-preset]')) {
        const active = item === button

        item.classList.toggle('is-active', active)

        item.setAttribute('aria-pressed', String(active))
      }
    })

  const updateConfigurator = configurator => {
    const form = configurator.querySelector('form')
    const preview = configurator.querySelector('.terminal')
    const setup = configurator.querySelector('[data-config-command]')
    const custom = configurator.querySelector('[data-custom-command]')
    const prompt = configurator.querySelector('[data-prompt-command]')
    const moduleOptions = form.querySelector('[data-runtime-modules]')

    // Minimal has no runtime segments. Preserve the chosen modules when switching back.
    moduleOptions.disabled = form.elements.namedItem('prompt').value === 'minimal'

    const data = new FormData(form)
    const shell = data.get('shell')
    const preset = data.get('prompt')
    const terminal = data.get('terminal')
    const palette = data.get('palette')
    const modules = data.getAll('module')
    const runtimeLabels = { docker_context: 'docker', golang: 'go', nodejs: 'node', python: 'python', rust: 'rust' }
    const label = modules.map(module => runtimeLabels[module]).join(' ')

    setup.textContent = `santi020k-terminal configure ${shell} ${preset} ${terminal} ${palette}`

    preview.querySelector('[data-shell-name]').textContent = shell === 'all' ? 'all shells' : shell

    preview.dataset.terminalTheme = palette

    preview.dataset.promptVariant = preset

    preview.dataset.hasRuntime = String(modules.length > 0)

    for (const runtime of preview.querySelectorAll('.runtime')) runtime.textContent = label

    const customized = Array.from(moduleOptions.elements).some(input => input.checked !== input.defaultChecked)

    custom.hidden = moduleOptions.disabled || !customized

    // The CLI disables every omitted module, including the duration and clock.
    prompt.textContent = `santi020k-terminal prompt build my-prompt ${[...modules, 'cmd_duration', 'time'].join(',')} ${palette}`
  }

  for (const configurator of document.querySelectorAll('[data-configurator]')) {
    const form = configurator.querySelector('form')

    form.addEventListener('change', () => updateConfigurator(configurator))

    updateConfigurator(configurator)
  }

  return () => {
    disposeNavigation()

    disposePreference()
  }
})
