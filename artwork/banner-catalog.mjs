import { appearances, exportProfiles } from './wallpaper-catalog.mjs'

// `directory` only locates each master under artwork/. Public downloads stay under
// /downloads/banners-v1/<slug>/ for every design so existing URLs never move.
export const bannerDesigns = /** @type {const} */ ([
  {
    slug: 'echo',
    name: 'Echo',
    directory: 'monochrome-v2',
    medium: 'procedural',
    tagline: 'The lake mirrors the sky.',
    description:
      'A violet sun reflected on a mountain lake. Download Echo as a wide profile banner or a square cover in light and dark.',
    story:
      'The wide banner sets the sun to the right and stretches the mountain ridges across the frame. The square brings the sun and its reflection onto the center line.',
    alt: 'Layers of mountain silhouettes around a violet sun and its reflection'
  },
  {
    slug: 'pleat',
    name: 'Pleat',
    directory: 'monochrome-v2',
    medium: 'procedural',
    tagline: 'A fan of paper, edge to edge.',
    description:
      'A curved fan of paper with a single violet fold. Download Pleat as a wide banner or square cover for light and dark profiles.',
    story:
      'The folds sweep toward the right of the banner, leaving the left side open for a profile picture. The square brings the fan closer and carries the violet seam across the frame.',
    alt: 'A curling fan of paper sheets illuminated along one violet fold'
  },
  {
    slug: 'crest',
    name: 'Crest',
    directory: 'monochrome-v1',
    medium: 'vector',
    tagline: 'Light, just over the horizon.',
    description:
      'A monochrome arc with a soft violet glow and the terminal prompt on its crest. Download Crest as a wide banner or square cover in light and dark.',
    story:
      'Crest is the Arc wallpaper reshaped for the spaces you share. The wide banner keeps the curve long and low; the square cover lifts it toward the center. Both are drawn as vector artwork and exported at their exact sizes.',
    alt: 'A neutral arc rising against a soft violet glow, with a small purple terminal prompt on its crest'
  },
  {
    slug: 'studio',
    name: 'Studio',
    directory: 'banners-v1',
    medium: 'imagegen',
    tagline: 'A small space for big ideas.',
    description:
      'Ceramic arches, violet glass, and a familiar terminal mark. Download Studio as a wide banner or square cover in light and dark.',
    story:
      'Studio brings the terminal mark into a quiet still life of ceramic, glass, and stone. The wide banner leaves open space beside the arrangement; the square cover brings the objects together into a separate, centered composition.',
    alt: 'A ceramic arch, violet glass panel, and purple terminal tile in a softly lit studio'
  },
  {
    slug: 'orbit',
    name: 'Orbit',
    directory: 'banners-v1',
    medium: 'imagegen',
    tagline: 'A little gravity. A lot of space.',
    description:
      'A floating violet glass sphere with delicate metal rings. Download Orbit as a wide banner or square cover in light and dark.',
    story:
      'Orbit suspends a violet glass sphere inside two fine rings. The wide banner gives the sculpture room to float; the square cover places it at the center. Paired light and dark editions retain the same composition and material character.',
    alt: 'A floating violet glass sphere encircled by two thin intersecting metal rings'
  }
])

export const bannerPackHref = '/downloads/santi020k-banners-and-covers-v1.zip'

export const bannerLayouts = [
  { id: 'wide', name: 'Wide banner', width: 2160, height: 720, label: 'Wide banner · 2160 × 720' },
  { id: 'square', name: 'Square cover', width: 1200, height: 1200, label: 'Square cover · 1200 × 1200' }
]

/** @param {string} slug */
export const bannerHref = slug => `/gallery/banners/${slug}/`

/** @param {string} slug @param {string} appearance @param {string} layoutId @param {string} profileId */
export const bannerDownloadHref = (slug, appearance, layoutId, profileId) => {
  const design = bannerDesigns.find(item => item.slug === slug)
  const layout = bannerLayouts.find(item => item.id === layoutId)
  const profile = exportProfiles.find(item => item.id === profileId)

  if (!design || !layout || !profile || !appearances.includes(appearance)) return undefined

  return `/downloads/banners-v1/${slug}/${slug}-${appearance}-${layout.id}-${layout.width}x${layout.height}-${profile.id}.${profile.extension}`
}

/** @param {string} slug @param {string} appearance @param {string} layout */
export const bannerPreviewHref = (slug, appearance = 'dark', layout = 'wide') => {
  if (!bannerDownloadHref(slug, appearance, layout, 'webp-high')) throw new Error(`Unknown banner preview: ${slug}`)

  return `/downloads/banners-v1/${slug}/${slug}-${appearance}-${layout}-preview.webp`
}

/** @param {string} slug */
export const bannerSocialHref = slug => `/downloads/banners-v1/${slug}/social.webp`
