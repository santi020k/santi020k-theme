import { readFileSync } from 'node:fs'

import { chromeThemeVariantManifests } from '@santi020k/theme'

// Use the shipped manifest for the preview, including the active tab's toolbar fill.
export const storeColors = variant => {
  const { manifest } = chromeThemeVariantManifests[variant]
  const { theme } = JSON.parse(readFileSync(new URL('../' + manifest, import.meta.url), 'utf8'))

  return Object.entries(theme.colors)
    .map(([role, rgb]) => '--' + role.replaceAll('_', '-') + ': rgb(' + rgb.join(' ') + ');')
    .join('\n      ')
}
