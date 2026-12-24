/** The one next step for each tool: the button in the section bar, on every page of that tool. */
import type { products } from './products.js'

type ProductSlug = (typeof products)[number]['slug']

export interface ProductAction {
  label: string
  href: string
  newTab?: boolean
}

export const marketplaceUrl = 'https://marketplace.visualstudio.com/items?itemName=Santi020k.santi020k-theme'

const actions: Partial<Record<ProductSlug, ProductAction>> = {
  vscode: { label: 'Install', href: marketplaceUrl, newTab: true },
  terminal: { label: 'Install', href: '/terminal/docs/#install' },
  codex: { label: 'Copy a preset', href: '/codex/#presets' },
  iphone: { label: 'Set up', href: '/iphone/#install' }
}

export const productAction = (slug: ProductSlug): ProductAction =>
  actions[slug] ?? { label: 'Install', href: `/${slug}/#install` }
