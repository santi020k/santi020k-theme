const inlineTag = /^<\/?(?:span|b|i|em|strong|mark)\b/iu

/** Preserve URLs split by syntax highlighting while separating block content.
 * Each tag is read once, so removing one never joins its neighbors into another.
 * Text extraction for the Node link checker only; never use as HTML sanitization.
 * @param {string} html
 */
export const websiteLinkText = html => html.replaceAll(/<[^>]*>/gu, tag => (inlineTag.test(tag) ? '' : ' '))
