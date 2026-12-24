const inlineTag = /^<\/?(?:span|b|i|em|strong|mark)\b/iu

/** Inline tags leave no gap, so a highlighted URL stays whole. Any other tag separates its neighbors.
 * @param {string} tag
 */
const gapFor = tag => (inlineTag.test(tag) ? '' : ' ')

/** Preserve URLs split by syntax highlighting while separating block content.
 * Text extraction for the Node link checker only; never use as HTML sanitization.
 * @param {string} html
 */
export const websiteLinkText = html =>
  html
    .split(/(<[^>]*>)/u)
    // The captured tags sit at the odd positions, between the text around them.
    .map((part, index) => (index % 2 === 0 ? part : gapFor(part)))
    .join('')
