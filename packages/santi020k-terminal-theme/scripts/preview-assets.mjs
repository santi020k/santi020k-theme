import { promptSegments } from '../prompt-presets.mjs'

const escapeXml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

export const renderPreviewSvg = palette => {
  const dark = palette.slug === 'dark'
  const colors = new Map(Object.entries(palette.prompt))
  const widths = [76, 210, 140, 142, 104]
  let x = 38

  const segments = promptSegments
    .map((segment, index) => {
      const width = widths.at(index)
      const fill = colors.get(segment.key)
      const foreground =
        ['git', 'runtime'].includes(segment.key) || (!dark && segment.key === 'time')
          ? palette.prompt.darkText
          : palette.prompt.lightText
      const node = `<rect x="${x}" y="72" width="${width}" height="46" fill="${fill}"/><text x="${x + 18}" y="101" fill="${foreground}">${escapeXml(segment.preview)}</text>`

      x += width

      return node
    })
    .join('')

  return `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="190" viewBox="0 0 760 190"><rect width="760" height="190" rx="18" fill="${palette.background}"/><g font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="16" font-weight="600">${segments}<text x="38" y="154" fill="${palette.foreground}"><tspan fill="${palette.cursor}">❯</tspan> pnpm run focus</text></g></svg>\n`
}
