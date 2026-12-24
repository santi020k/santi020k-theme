/** The settings.json entries for a syntax style. Shared by the static page and the builder. */
export const settingsRecipe = ({ style = 'base', auto = true, font = true } = {}): string => {
  const suffix = style === 'base' ? '' : ` ${style}`
  const settings: Record<string, string | number | boolean> = { 'workbench.colorTheme': `santi020k dark${suffix}` }

  if (auto) {
    settings['window.autoDetectColorScheme'] = true

    settings['window.autoDetectHighContrast'] = true

    settings['workbench.preferredDarkColorTheme'] = `santi020k dark${suffix}`

    settings['workbench.preferredLightColorTheme'] = `santi020k light${suffix}`

    settings['workbench.preferredHighContrastColorTheme'] = `santi020k hc dark${suffix}`

    settings['workbench.preferredHighContrastLightColorTheme'] = `santi020k hc light${suffix}`
  }

  if (font) {
    settings['editor.fontFamily'] = "'Fira Code', monospace"

    settings['editor.fontLigatures'] = true

    settings['editor.lineHeight'] = 1.55
  }

  return `${JSON.stringify(settings, null, 2)}\n`
}
