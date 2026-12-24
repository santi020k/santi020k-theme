import { expect, it as test } from 'vitest'

import { websiteLinkText } from '../lib/website-link-text.mjs'

test('preserves a download URL split across syntax-highlighting spans', () => {
  const html =
    '<pre>curl https://theme.santi020k.com/terminal/starship/santi020k<span class="token">-dark</span>.toml</pre>'

  expect(websiteLinkText(html)).toContain('https://theme.santi020k.com/terminal/starship/santi020k-dark.toml')
})

test('separates adjacent block and sitemap content', () => {
  expect(websiteLinkText('<loc>https://example.com/a/</loc><changefreq>monthly</changefreq>')).toBe(
    ' https://example.com/a/  monthly '
  )
})

test('does not build a new tag from the text around a removed one', () => {
  expect(websiteLinkText('a <<b>iframe> b')).toBe('a  iframe> b')
})
