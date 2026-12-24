/** The header's site links in menu order, after Home and the theme menu. */
const SITE_LINKS = [
  { href: '/gallery/', label: 'Gallery', matches: (pathname: string) => pathname.startsWith('/gallery/') },
  { href: '/design/', label: 'Design', matches: (pathname: string) => pathname === '/design/' },
  {
    href: '/terminal/docs/',
    label: 'Terminal docs',
    matches: (pathname: string) => pathname.startsWith('/terminal/docs/')
  },
  { href: '/support/', label: 'Support', matches: (pathname: string) => pathname === '/support/' }
] as const

interface HeaderCurrent {
  home: boolean
  links: { href: string; label: string; current: boolean }[]
  /** The theme menu's dot is current only when no site link is. */
  product: boolean
}

/**
 * Mark the current header entries. A product page inside a site section (Terminal docs) keeps
 * the product name in the menu, but only one dot is current, so only one carries the
 * view-transition name that glides between pages.
 */
export const getHeaderCurrent = (pathname: string, hasProduct: boolean): HeaderCurrent => {
  const home = pathname === '/'
  const links = SITE_LINKS.map(link => ({ href: link.href, label: link.label, current: link.matches(pathname) }))

  return { home, links, product: hasProduct && !home && !links.some(link => link.current) }
}
