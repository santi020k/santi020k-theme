/** A display title split for the studio type: the last word stays with its violet period. */
export interface TitleParts {
  head: string
  last: string
  stop: boolean
}

export const titleParts = (title: string): TitleParts => {
  const trimmed = title.trim()
  const stop = trimmed.endsWith('.')
  const body = stop ? trimmed.slice(0, -1) : trimmed
  const index = body.lastIndexOf(' ')

  return index === -1 ?
    { head: '', last: body, stop } :
    { head: body.slice(0, index + 1), last: body.slice(index + 1), stop }
}
