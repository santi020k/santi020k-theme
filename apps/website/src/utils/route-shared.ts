/**
 * The parts two pages share during a page change: a tool's color field, its name, and a wallpaper.
 * A part is named only while it is on screen, so nothing flies in from outside the window.
 */
import { showTool } from './tool-directory'

/** `lead` is the row beside an open preview. It carries the name while the field grows. */
export const sharedPartNames = ['field', 'lead', 'title', 'art'] as const

type SharedPart = (typeof sharedPartNames)[number]

type SharedParts = Partial<Record<SharedPart, HTMLElement>>

interface SharedInput {
  /** The page whose elements are read. */
  path: string
  /** The page on the other side of the change. */
  other: string
  products: readonly string[]
}

const slugOf = (path: string, products: readonly string[]): string | undefined =>
  products.find(slug => path.startsWith(`/${slug}/`))

const onScreen = (element: HTMLElement | null | undefined): element is HTMLElement => {
  if (!element) return false

  const { bottom, height, top, width } = element.getBoundingClientRect()
  const header = document.querySelector('.family-header-stack')?.getBoundingClientRect().bottom ?? 0

  return width > 0 && height > 0 && bottom > header && top < window.innerHeight
}

const candidates = ({ other, path, products }: SharedInput): Partial<Record<SharedPart, HTMLElement | null>> => {
  const slug = slugOf(path, products)
  const otherSlug = slugOf(other, products)

  if (slug && (otherSlug || other === '/')) {
    return {
      field: document.querySelector<HTMLElement>('.mono-stage[data-role]'),
      lead: otherSlug ? null : document.querySelector<HTMLElement>('.mono-stage[data-role] .mono-stage-grid'),
      title: document.querySelector<HTMLElement>('.mono-stage[data-role] h1')
    }
  }

  if (path === '/' && otherSlug) {
    const panel = document.querySelector<HTMLElement>(`[data-tool-panel="${otherSlug}"]`)
    const row = document.querySelector<HTMLElement>(`[data-tool-row="${otherSlug}"]`)

    // Narrow screens have no preview beside the list, so the row itself opens.
    const paired = onScreen(panel) && onScreen(row)

    return {
      field: paired ? panel : row,
      lead: paired ? row : null,
      title: row?.querySelector<HTMLElement>('h3') ?? null
    }
  }

  if (path.startsWith('/gallery/') && path !== '/gallery/' && (other === '/' || other === '/gallery/')) {
    return { art: document.querySelector<HTMLElement>('.wallpaper-stage img:not([hidden])') }
  }

  if ((path === '/' || path === '/gallery/') && other.startsWith('/gallery/') && other !== path) {
    return { art: document.querySelector<HTMLElement>(`main a[href="${other}"] img`) }
  }

  return {}
}

/** Read the shared parts of the page that is showing now. */
export const findSharedParts = (input: SharedInput): SharedParts => {
  if (input.path === '/') {
    const slug = slugOf(input.other, input.products)
    const directory = document.querySelector('[data-tool-directory]')

    if (slug && directory) {
      showTool(directory, slug)

      directory.querySelector('[data-leaving]')?.removeAttribute('data-leaving')
    }
  }

  const { art, field, lead, title } = candidates(input)

  return {
    ...(onScreen(field) ? { field } : {}),
    ...(onScreen(field) && onScreen(lead) ? { lead } : {}),
    // A name moves only together with its field.
    ...(onScreen(field) && onScreen(title) ? { title } : {}),
    ...(onScreen(art) ? { art } : {})
  }
}

export const nameSharedParts = (parts: SharedParts): (() => void) => {
  const named = Object.entries(parts)

  for (const [part, element] of named) element.style.viewTransitionName = `route-${part}`

  return () => {
    for (const [, element] of named) element.style.viewTransitionName = ''
  }
}

/** Longest wait for a wallpaper before the page changes without it. */
const ART_WAIT = 400

/** Have the next page's wallpaper ready, so it moves instead of appearing late. */
export const loadSharedArt = async (next: Document): Promise<void> => {
  const source = next.querySelector('.wallpaper-stage img:not([hidden])')?.getAttribute('src')

  if (!source) return

  const image = new Image()

  image.src = source

  await Promise.race([
    image.decode().catch(() => undefined),
    new Promise(resolve => {
      setTimeout(resolve, ART_WAIT)
    })
  ])
}
