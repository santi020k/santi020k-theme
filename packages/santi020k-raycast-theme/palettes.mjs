import { readBaseTheme } from '../../scripts/lib/port-palette.mjs'

// Raycast keeps the same text color on a selected result. These pairs keep
// labels readable while separating the fill from both launcher surfaces.
const launcherColors = (appearance, { text, selection, orange }) => {
  const { colors } = readBaseTheme(appearance)

  return {
    background: colors['editor.background'],
    backgroundSecondary: appearance === 'dark' ? colors['titleBar.activeBackground'] : colors['sideBar.background'],
    text,
    selection,
    loader: colors.focusBorder,
    red: colors['terminal.ansiRed'],
    orange,
    yellow: colors['terminal.ansiYellow'],
    green: colors['terminal.ansiGreen'],
    blue: colors['terminal.ansiBlue'],
    purple: colors['terminal.ansiMagenta'],
    magenta: colors['terminal.ansiBrightMagenta']
  }
}

export const raycastThemes = [
  {
    author: 'Santiago Molina',
    authorUsername: 'santi020k',
    version: '1',
    name: 'Santi020k Dark',
    appearance: 'dark',
    colors: launcherColors('dark', { text: '#e4e4e4', selection: '#7456aa', orange: '#d49a71' })
  },
  {
    author: 'Santiago Molina',
    authorUsername: 'santi020k',
    version: '1',
    name: 'Santi020k Light',
    appearance: 'light',
    colors: launcherColors('light', { text: '#242424', selection: '#997cce', orange: '#994d25' })
  }
]
