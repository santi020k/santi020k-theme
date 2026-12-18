import { readBaseTheme } from '../../scripts/lib/port-palette.mjs'

const workspaceColors = (appearance, { activeItem, mention }) => {
  const { colors } = readBaseTheme(appearance)

  return {
    canvas: colors['editor.background'],
    sidebar: colors['sideBar.background'],
    sidebarHover: colors['list.hoverBackground'],
    activeItem,
    activeItemText: '#fafafa',
    primaryText: colors['editor.foreground'],
    secondaryText: colors.descriptionForeground,
    link: colors['textLink.foreground'],
    focus: colors.focusBorder,
    online: colors['terminal.ansiGreen'],
    mention
  }
}

export const slackThemes = [
  {
    appearance: 'dark',
    name: 'Santi020k Dark',
    roles: workspaceColors('dark', { activeItem: '#825fb8', mention: '#b94f54' })
  },
  {
    appearance: 'light',
    name: 'Santi020k Light',
    roles: workspaceColors('light', { activeItem: '#69479f', mention: '#a14140' })
  }
]
