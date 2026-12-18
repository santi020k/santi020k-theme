import { bindPageLifecycle } from '../utils/page-lifecycle'

/** Preserve normal new-tab gestures and the native link fallback. */
const shouldOpenPreviewDialog = (event: MouseEvent): boolean =>
  !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

interface Preview {
  dialog: HTMLDialogElement
  kind: string
  slug: string
}

// Restore the device first so the resolution always belongs to the visible list.
const selectionKeys = ['appearance', 'layout', 'device', 'resolution', 'profile']

const selectionControls = function* (dialog: HTMLDialogElement) {
  const device = dialog.querySelector<HTMLSelectElement>('select[name="device"]')

  for (const key of selectionKeys) {
    const resolution = device?.value === 'mobile' ? 'mobile-resolution' : 'desktop-resolution'
    const name = key === 'resolution' ? resolution : key
    const select = dialog.querySelector<HTMLSelectElement>(`select[name="${name}"]`)

    if (!select) continue

    const options = [...select.options].filter(option => !option.disabled)
    const fallback = options.find(option => option.defaultSelected) ?? options.at(0)

    if (fallback) yield { key, select, options, fallback }
  }
}

const galleryUrl = () => {
  const url = new URL(window.location.href)

  for (const key of ['wallpaper', 'banner', ...selectionKeys]) url.searchParams.delete(key)

  return url
}

const sharePreview = ({ dialog, kind, slug }: Preview) => {
  const url = galleryUrl()
  const share = dialog.querySelector<HTMLElement>('[data-wallpaper-share], [data-banner-share]')

  url.searchParams.set(kind, slug)

  for (const { key, select, fallback } of selectionControls(dialog)) {
    if (select.value !== fallback.value) url.searchParams.set(key, select.value)
  }

  if (share) share.dataset.copyValue = url.href

  return url
}

const restoreSelection = (dialog: HTMLDialogElement, params: URLSearchParams) => {
  for (const { key, select, options, fallback } of selectionControls(dialog)) {
    const value = options.find(option => option.value === params.get(key)) ?? fallback

    if (select.value === value.value) continue

    select.value = value.value

    // Sync each Lumen control, then refresh the download once without rewriting history.
    select.dispatchEvent(new Event('change'))
  }

  dialog.querySelector('form')?.dispatchEvent(new Event('change'))
}

bindPageLifecycle('hub', signal => {
  const pathname = window.location.pathname
  const previews = new Map<string, Preview>()

  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-wallpaper-dialog], [data-banner-dialog]')) {
    const kind = link.dataset.bannerDialog ? 'banner' : 'wallpaper'
    const id = link.dataset[`${kind}Dialog`]
    const slug = link.dataset[`${kind}Slug`]
    const dialog = id ? document.getElementById(id) : null

    if (!slug || !(dialog instanceof HTMLDialogElement)) continue

    const preview = { dialog, kind, slug }

    previews.set(`${kind}:${slug}`, preview)

    const syncAddress = () => {
      if (!dialog.open || window.location.pathname !== pathname) return

      // Keep Astro's scroll and navigation state. A preview is part of this page.
      window.history.replaceState(window.history.state, '', sharePreview(preview))
    }

    dialog.addEventListener('change', syncAddress, { signal })

    link.setAttribute('aria-haspopup', 'dialog')

    link.addEventListener(
      'click',
      event => {
        if (!shouldOpenPreviewDialog(event) || dialog.open) return

        event.preventDefault()

        dialog.dispatchEvent(new Event('artwork:preview'))

        dialog.showModal()

        syncAddress()
      },
      { signal }
    )

    dialog.addEventListener(
      'close',
      () => {
        // Native close events are queued: ignore one if this preview already reopened.
        if (dialog.open || window.location.pathname !== pathname) return

        if (new URL(window.location.href).searchParams.get(kind) === slug) {
          window.history.replaceState(window.history.state, '', galleryUrl())
        }

        const anotherPreviewOpen = [...previews.values()].some(preview => preview.dialog.open)

        if (!anotherPreviewOpen && link.isConnected && link.getClientRects().length) {
          link.focus({ preventScroll: true })
        }
      },
      { signal }
    )
  }

  if (!previews.size) return

  const restorePreview = () => {
    if (window.location.pathname !== pathname) return

    const params = new URL(window.location.href).searchParams
    const selected = [...previews.values()].find(preview => params.get(preview.kind) === preview.slug)

    for (const preview of previews.values()) {
      if (preview !== selected && preview.dialog.open) preview.dialog.close()
    }

    if (!selected) return

    restoreSelection(selected.dialog, params)

    sharePreview(selected)

    if (!selected.dialog.open) selected.dialog.showModal()
  }

  window.addEventListener('popstate', restorePreview, { signal })

  restorePreview()

  return () => {
    for (const { dialog } of previews.values()) {
      if (dialog.open) dialog.close()
    }
  }
})
