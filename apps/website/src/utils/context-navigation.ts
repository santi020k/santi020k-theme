/** Native anchor scrolling uses the same boundary as the visible sticky header. */
export const bindHeaderScrollOffset = (): (() => void) => {
  const header = document.querySelector('.family-header-stack')
  const root = document.documentElement
  const previousHeight = root.style.getPropertyValue('--family-header-height')

  const measure = () => {
    if (header) root.style.setProperty('--family-header-height', `${header.getBoundingClientRect().height}px`)
  }

  const observer = new ResizeObserver(measure)

  if (header) observer.observe(header)

  measure()

  return () => {
    observer.disconnect()

    if (previousHeight) root.style.setProperty('--family-header-height', previousHeight)
    else root.style.removeProperty('--family-header-height')
  }
}

/** On narrow screens the section tabs scroll sideways, so keep the current one in view. */
const revealCurrent = (navigation: HTMLElement | null) => {
  if (!navigation || !(navigation.scrollWidth > navigation.clientWidth)) return

  const link = navigation.querySelector('[aria-current]')

  if (!link) return

  const tab = link.getBoundingClientRect()
  const row = navigation.getBoundingClientRect()

  navigation.scrollLeft += tab.left + tab.width / 2 - (row.left + row.width / 2)
}

/** Keep native section links current without changing URLs or scroll behavior. */
export const bindContextNavigation = (signal: AbortSignal): (() => void) => {
  const navigation = document.querySelector<HTMLElement>('.family-context-navigation nav')
  const header = document.querySelector('.family-header-stack')

  const entries = Array.from(navigation?.querySelectorAll<HTMLAnchorElement>('a[href]') ?? []).flatMap(link => {
    const url = new URL(link.href, window.location.href)
    const current = window.location

    if (url.origin !== current.origin || url.pathname !== current.pathname || url.search !== current.search) return []

    let section: HTMLElement | null = null

    if (url.hash) {
      try {
        section = document.getElementById(decodeURIComponent(url.hash.slice(1)))
      } catch {
        return []
      }

      if (!section) return []
    }

    return [{ link, hash: url.hash, section }]
  })

  const overview = entries.find(entry => !entry.hash)
  let selected: typeof overview
  let frame = 0

  const select = (active: typeof overview) => {
    if (!active || active === selected) return

    selected = active

    for (const entry of entries) {
      if (entry === active) entry.link.setAttribute('aria-current', entry.section ? 'location' : 'page')
      else entry.link.removeAttribute('aria-current')
    }

    revealCurrent(navigation)
  }

  const syncPosition = () => {
    frame = 0

    const padding = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
    const boundary = Math.max(header?.getBoundingClientRect().bottom ?? 0, padding)
    let active = overview
    let closestTop = Number.NEGATIVE_INFINITY

    for (const entry of entries) {
      if (!entry.section) continue

      const top = entry.section.getBoundingClientRect().top
      const margin = Number.parseFloat(getComputedStyle(entry.section).scrollMarginTop) || 0

      if (top <= boundary + margin + 1 && top > closestTop) {
        active = entry

        closestTop = top
      }
    }

    select(active)
  }

  const schedulePosition = () => {
    if (!frame) frame = window.requestAnimationFrame(syncPosition)
  }

  const syncHash = () => {
    const active = entries.find(entry => entry.hash === window.location.hash)

    if (active) select(active)
    else schedulePosition()
  }

  for (const entry of entries) {
    entry.link.addEventListener(
      'click',
      event => {
        const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey

        if (event.defaultPrevented || event.button !== 0 || modified) return

        select(entry)
      },
      { signal }
    )
  }

  window.addEventListener('scroll', schedulePosition, { passive: true, signal })

  window.addEventListener('resize', schedulePosition, { signal })

  window.addEventListener('load', schedulePosition, { signal })

  window.addEventListener('hashchange', syncHash, { signal })

  window.addEventListener('popstate', syncHash, { signal })

  revealCurrent(navigation)

  // The web font changes the width of the tabs, so measure them again once it is in.
  void document.fonts.ready.then(() => {
    if (!signal.aborted) revealCurrent(navigation)
  })

  syncHash()

  schedulePosition()

  return () => {
    window.cancelAnimationFrame(frame)
  }
}
