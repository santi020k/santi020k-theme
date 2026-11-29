/**
 * The v4 Monochrome motion engine, after santi020k.com's mono-motion, without extra motion libraries:
 * the Web Animations API, IntersectionObserver, and one passive scroll loop.
 *
 * - `[data-mono-split]` titles rise letter by letter inside word masks; the stage title plays on
 *   load, section titles when they enter. The heading keeps its plain accessible name.
 * - `[data-mono-rise]` stage parts fade up in turn after the title.
 * - `[data-mono-reveal]` blocks rise as they enter; `data-mono-reveal="stagger"` staggers children.
 * - `[data-mono-curtain-frame]` frames lift a curtain in the surrounding color while the image
 *   settles from 1.15x.
 * - `.mono-sheet` arcs and the footer's `--footer-rise` flatten as they climb the viewport.
 * - `[data-mono-expand]` frames widen from an inset card to the full measure as they climb.
 * - The header's bar turns solid after scrolling.
 *
 * Everything is progressive: content is fully visible without JavaScript, with reduced motion,
 * in print, and in forced colors. Only elements below the fold are hidden before they reveal,
 * and only by this script, right before it observes them.
 */

const MOTION_QUERY = '(prefers-reduced-motion: no-preference) and (forced-colors: none)'
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const EASE_IN_OUT = 'cubic-bezier(0.785, 0.135, 0.15, 0.86)'
const motionAllowed = (): boolean => window.matchMedia(MOTION_QUERY).matches && typeof Element.prototype.animate === 'function'

// Older browsers without Intl.Segmenter split by code point instead of failing the whole engine.
const splitGraphemes = (text: string): string[] => (
  typeof Intl.Segmenter === 'function' ?
    Array.from(new Intl.Segmenter('und', { granularity: 'grapheme' }).segment(text), ({ segment }) => segment) :
    Array.from(text)
)

/** Name the heading from its visible words, leaving out decorative counts. */
const nameHeading = (heading: HTMLElement): void => {
  const copy = heading.cloneNode(true)

  if (!(copy instanceof HTMLElement)) return

  for (const hidden of copy.querySelectorAll('[aria-hidden="true"]')) hidden.remove()

  const name = copy.textContent.replace(/\s+/gu, ' ').trim()

  if (name) heading.setAttribute('aria-label', name)
}

const readableTextNodes = (heading: HTMLElement): Text[] => {
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT, {
    acceptNode: node => (node.parentElement?.closest('[aria-hidden="true"]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
  })

  const nodes: Text[] = []

  while (walker.nextNode()) {
    if (walker.currentNode instanceof Text) nodes.push(walker.currentNode)
  }

  return nodes
}

/** One word mask with a span per letter; the letters are collected in reading order. */
const wordMask = (text: string, letters: HTMLElement[]): HTMLElement => {
  const word = document.createElement('span')

  word.className = 'mono-word'

  word.setAttribute('aria-hidden', 'true')

  for (const segment of splitGraphemes(text)) {
    const letter = document.createElement('span')

    letter.className = 'mono-letter'

    letter.textContent = segment

    word.append(letter)

    letters.push(letter)
  }

  return word
}

/** Split a heading's words into masks of letters and return the letters in reading order. */
const splitHeading = (heading: HTMLElement): HTMLElement[] => {
  if (heading.dataset.monoSplitDone === 'true') return Array.from(heading.querySelectorAll<HTMLElement>('.mono-letter'))

  nameHeading(heading)

  const letters: HTMLElement[] = []

  for (const node of readableTextNodes(heading)) {
    const fragment = document.createDocumentFragment()
    const parts = node.data.split(/(\s+)/u).filter(part => part !== '')

    for (const part of parts) {
      fragment.append(/^\s+$/u.test(part) ? document.createTextNode(part) : wordMask(part, letters))
    }

    node.replaceWith(fragment)
  }

  heading.dataset.monoSplitDone = 'true'

  return letters
}

/** Animations that belong to an entrance; keyboard focus finishes them so focus is never hidden. */
const entrances = new Set<Animation>()

const track = (animation: Animation): Animation => {
  entrances.add(animation)

  const release = () => {
    entrances.delete(animation)
  }

  void animation.finished.then(release, release)

  return animation
}

// Long titles keep the whole word in under half a second of stagger, as on santi020k.com.
const riseLetters = (letters: HTMLElement[], delay = 0): Animation[] => {
  const stagger = Math.min(20, 500 / Math.max(letters.length, 1))

  return letters.map((letter, index) => track(letter.animate(
    [{ transform: 'translateY(115%)' }, { transform: 'translateY(0)' }],
    { duration: 900, delay: delay + index * stagger, easing: EASE, fill: 'backwards' }
  )))
}

const fadeUp = (element: Element, delay = 0, distance = 24): Animation => track(element.animate(
  [{ opacity: 0, transform: `translateY(${distance}px)` }, { opacity: 1, transform: 'translateY(0)' }],
  { duration: 760, delay, easing: EASE, fill: 'backwards' }
))

const liftCurtain = (frame: HTMLElement, delay = 0): void => {
  if (frame.querySelector(':scope > [data-mono-curtain]')) return

  const curtain = document.createElement('span')

  curtain.setAttribute('data-mono-curtain', '')

  curtain.setAttribute('aria-hidden', 'true')

  frame.append(curtain)

  const lift = track(curtain.animate(
    [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }],
    { duration: 1000, delay, easing: EASE_IN_OUT, fill: 'both' }
  ))

  // The image sharpens from a soft blur while it settles, after santi020k.com's work frames.
  // Frames that scrub their own scale on scroll only sharpen, so the settle never snaps.
  const settle = frame.hasAttribute('data-mono-expand') ?
    [{ filter: 'blur(12px)' }, { filter: 'blur(0)' }] :
    [{ scale: '1.15', filter: 'blur(12px)' }, { scale: '1', filter: 'blur(0)' }]

  for (const media of frame.querySelectorAll(':scope img, :scope picture, :scope [data-mono-curtain-media]')) {
    track(media.animate(settle, { duration: 1400, delay: delay + 100, easing: EASE, fill: 'backwards' }))
  }

  const remove = () => {
    curtain.remove()
  }

  void lift.finished.then(remove, remove)
}

const isBelowFold = (element: Element): boolean => element.getBoundingClientRect().top > window.innerHeight * 0.96

type Reveal = (target: HTMLElement) => void

/** Hide below-the-fold targets and play them once they enter. */
const observeReveals = (signal: AbortSignal): void => {
  const pending = new Map<Element, Reveal>()

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) continue

      observer.unobserve(entry.target)

      const reveal = pending.get(entry.target)

      pending.delete(entry.target)

      entry.target.removeAttribute('data-mono-armed')

      reveal?.(entry.target)
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 })

  const arm = (target: HTMLElement, reveal: Reveal) => {
    target.setAttribute('data-mono-armed', '')

    pending.set(target, reveal)

    observer.observe(target)
  }

  for (const heading of document.querySelectorAll<HTMLElement>('[data-mono-split]:not([data-mono-opening])')) {
    if (!isBelowFold(heading)) continue

    const letters = splitHeading(heading)

    arm(heading, () => riseLetters(letters))
  }

  for (const block of document.querySelectorAll<HTMLElement>('[data-mono-reveal]')) {
    if (!isBelowFold(block)) continue

    if (block.dataset.monoReveal === 'stagger') {
      Array.from(block.children).forEach((child, index) => {
        if (child instanceof HTMLElement && isBelowFold(child)) arm(child, target => fadeUp(target, (index % 6) * 80))
      })
    } else {
      arm(block, target => fadeUp(target))
    }
  }

  for (const frame of document.querySelectorAll<HTMLElement>('[data-mono-curtain-frame]')) {
    if (isBelowFold(frame)) arm(frame, target => {
      liftCurtain(target)
    })
    else liftCurtain(frame, 320)
  }

  // Printing or a closed observer never leaves a block hidden.
  const releaseAll = () => {
    for (const target of pending.keys()) target.removeAttribute('data-mono-armed')

    pending.clear()

    observer.disconnect()
  }

  window.addEventListener('beforeprint', releaseAll, { signal })

  signal.addEventListener('abort', releaseAll)
}

/** Play the stage opening: the title letters, then the stage parts in turn. */
const playOpening = (clientNavigation: boolean): void => {
  const stage = document.querySelector<HTMLElement>('main [data-mono-stage]')
  const title = stage?.querySelector<HTMLElement>('[data-mono-split]')

  if (!stage) return

  if (title) {
    title.dataset.monoOpening = 'true'

    const letters = splitHeading(title)

    if (!clientNavigation) riseLetters(letters, 80)
  }

  const parts = Array.from(stage.querySelectorAll('[data-mono-rise]'))

  parts.forEach((part, index) => fadeUp(part, (clientNavigation ? 60 : 180) + index * 70, clientNavigation ? 12 : 18))
}

/** Scrub each sheet's arc and the footer rise as they climb the viewport. */
const bindScroll = (signal: AbortSignal, scrub: boolean): void => {
  const header = document.querySelector<HTMLElement>('.family-header-stack')
  const sheets = scrub ? Array.from(document.querySelectorAll<HTMLElement>('.mono-sheet')) : []
  const footer = scrub ? document.querySelector<HTMLElement>('[data-site-footer]') : null
  const expanders = scrub ? Array.from(document.querySelectorAll<HTMLElement>('[data-mono-expand]')) : []
  let frame = 0

  const progressFor = (element: HTMLElement, settleAt: number): number => {
    const viewport = window.innerHeight
    const { top } = element.getBoundingClientRect()
    const settle = viewport * settleAt
    const span = viewport - settle

    return span > 0 ? Math.min(Math.max((top - settle) / span, 0), 1) : 0
  }

  const render = () => {
    frame = 0

    if (header) header.dataset.scrolled = String(window.scrollY > 8)

    for (const sheet of sheets) sheet.style.setProperty('--mono-arc-progress', progressFor(sheet, 0.15).toFixed(3))

    for (const frame of expanders) frame.style.setProperty('--mono-expand', (1 - progressFor(frame, 0.2)).toFixed(3))

    if (footer) {
      const viewport = window.innerHeight
      const remaining = Math.max(document.documentElement.scrollHeight - viewport - window.scrollY, 0)
      const { top } = footer.getBoundingClientRect()
      const settle = Math.max(top - remaining, viewport * 0.2)
      const span = viewport - settle
      // A footer already on screen when the page opens (a short page) never enters: it stays settled.
      const entersOnScroll = top + window.scrollY > viewport
      const rise = entersOnScroll && span > 0 ? Math.min(Math.max((top - settle) / span, 0), 1) : 0

      footer.style.setProperty('--footer-rise', rise.toFixed(3))
    }
  }

  const schedule = () => {
    if (!frame) frame = window.requestAnimationFrame(render)
  }

  const resize = new ResizeObserver(schedule)

  resize.observe(document.body)

  window.addEventListener('scroll', schedule, { passive: true, signal })

  window.addEventListener('resize', schedule, { signal })

  render()

  signal.addEventListener('abort', () => {
    window.cancelAnimationFrame(frame)

    resize.disconnect()

    for (const sheet of sheets) sheet.style.removeProperty('--mono-arc-progress')

    for (const frame of expanders) frame.style.removeProperty('--mono-expand')

    footer?.style.removeProperty('--footer-rise')
  })
}

const waitForFonts = (): Promise<void> => {
  const timeout = new Promise<void>(resolve => {
    window.setTimeout(resolve, 700)
  })

  const ready = document.fonts.ready.then(() => undefined, () => undefined)

  return Promise.race([ready, timeout])
}

/** Run the engine for the current document; returns when the opening is placed. */
export const startMonoMotion = async (signal: AbortSignal): Promise<void> => {
  const root = document.documentElement
  const clientNavigation = root.hasAttribute('data-client-navigation')

  if (!motionAllowed()) {
    root.dataset.motion = 'off'

    bindScroll(signal, false)

    return
  }

  await waitForFonts()

  if (signal.aborted) return

  // The failsafe already revealed the page; replaying the opening would hide shown content.
  if (root.dataset.motion === 'off') {
    bindScroll(signal, false)

    return
  }

  playOpening(clientNavigation)

  // The opening owns the first frame now; the failsafe in PageTransitions.astro stands down.
  root.dataset.motion = 'ready'

  observeReveals(signal)

  bindScroll(signal, true)

  // Keyboard focus finishes any entrance still running; pointer clicks leave the motion alone.
  document.addEventListener('focusin', event => {
    if (!(event.target instanceof Element) || !event.target.matches(':focus-visible')) return

    for (const animation of entrances) animation.finish()
  }, { signal })

  signal.addEventListener('abort', () => {
    entrances.clear()
  })
}
