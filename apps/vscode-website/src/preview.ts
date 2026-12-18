/** Shared by the static page and its interactive preview. */
export const jsonPreview = (
  data: { themeName: string },
  themeType: string
): string => `<span class="muted">// focused without glare</span>
{
  <span class="property">"name"</span>: <span class="string">"${data.themeName}"</span>,
  <span class="property">"type"</span>: <span class="string">"${themeType}"</span>,
  <span class="property">"semanticHighlighting"</span>: <span class="keyword">true</span>
}`

export const lineNumbers = (snippet: string): string =>
  snippet
    .split('\n')
    .map((_, index) => String(index + 1).padStart(2, '0'))
    .join('\n')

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
