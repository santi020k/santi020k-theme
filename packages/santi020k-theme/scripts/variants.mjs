const modes = [
  { mode: 'dark', uiTheme: 'vs-dark' },
  { mode: 'light', uiTheme: 'vs' },
  { mode: 'hc-dark', uiTheme: 'hc-black' },
  { mode: 'hc-light', uiTheme: 'hc-light' }
]

export const themeVariants = ['', 'bold', 'italic'].flatMap(style =>
  modes.map(({ mode, uiTheme }) => {
    const id = style ? `${mode}-${style}` : mode

    return {
      mode,
      style,
      label: `santi020k ${id.replaceAll('-', ' ')}`,
      uiTheme,
      path: `./themes/santi020k-${id}-color-theme.json`
    }
  })
)

export const baseThemeVariants = themeVariants.filter(({ style }) => !style)
export const sourceThemeVariants = baseThemeVariants.filter(({ mode }) => mode !== 'hc-light')
