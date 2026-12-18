/**
 * Page changes move as one connected map, after santi020k.com: sections pan in header order,
 * pages nested under the current one rise over it, and going back reverses the move.
 */

type RouteMotion = 'next' | 'prev' | 'deeper' | 'up' | 'fade'

export interface RouteMove {
  /** The header's current-page dot glides from the old link to the new one. */
  glide: boolean
  motion: RouteMotion
}

interface RouteMoveInput {
  direction: 'forward' | 'back'
  from: string
  to: string
  /** Product slugs in menu order; every product page belongs to the Themes section. */
  products: readonly string[]
}

/** Header sections in menu order. `themes` stands for every product page. */
const SECTIONS = ['/', 'themes', '/gallery/', '/design/', '/terminal/docs/', '/support/'] as const

const normalize = (path: string): string => {
  const pathname = path.split(/[?#]/u)[0] ?? '/'

  return pathname.endsWith('/') ? pathname : `${pathname}/`
}

const productOf = (path: string, products: readonly string[]): string | undefined =>
  products.find(slug => path.startsWith(`/${slug}/`))

const sectionOf = (path: string, products: readonly string[]): number => {
  if (path === '/') return 0

  // Terminal docs have their own header link, so they win over the Terminal product page.
  if (path.startsWith('/terminal/docs/')) return SECTIONS.indexOf('/terminal/docs/')

  if (productOf(path, products)) return SECTIONS.indexOf('themes')

  return SECTIONS.findIndex(section => section !== '/' && section !== 'themes' && path.startsWith(section))
}

const reverse: Record<RouteMotion, RouteMotion> = {
  next: 'prev',
  prev: 'next',
  deeper: 'up',
  up: 'deeper',
  fade: 'fade'
}

const sectionMove = (from: string, to: string, products: readonly string[]): RouteMove | undefined => {
  const fromSection = sectionOf(from, products)
  const toSection = sectionOf(to, products)

  if (fromSection === -1 || toSection === -1 || fromSection === toSection) return undefined

  return { glide: true, motion: toSection > fromSection ? 'next' : 'prev' }
}

const productMove = (from: string, to: string, products: readonly string[]): RouteMove | undefined => {
  const fromProduct = productOf(from, products)
  const toProduct = productOf(to, products)

  if (!fromProduct || !toProduct || fromProduct === toProduct) return undefined

  return { glide: false, motion: products.indexOf(toProduct) > products.indexOf(fromProduct) ? 'next' : 'prev' }
}

const depthMove = (from: string, to: string): RouteMove => {
  if (from === to) return { glide: false, motion: 'fade' }

  if (to.startsWith(from)) return { glide: false, motion: 'deeper' }

  if (from.startsWith(to)) return { glide: false, motion: 'up' }

  return { glide: false, motion: 'fade' }
}

const forwardMove = (from: string, to: string, products: readonly string[]): RouteMove =>
  (from === to ? undefined : (sectionMove(from, to, products) ?? productMove(from, to, products))) ??
  depthMove(from, to)

/** A history step back replays the original forward move (to → from) in reverse. */
export const getRouteMove = ({ direction, from, to, products }: RouteMoveInput): RouteMove => {
  if (direction === 'forward') return forwardMove(normalize(from), normalize(to), products)

  const original = forwardMove(normalize(to), normalize(from), products)

  return { glide: original.glide, motion: reverse[original.motion] }
}
