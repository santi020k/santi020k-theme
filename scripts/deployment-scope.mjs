import { execFileSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

import { gitEnvironment } from './ci-scope.mjs'

export const legacyProjects = ['santi020k-vscode-theme', 'santi020k-chrome-theme', 'santi020k-terminal-theme', 'santi020k-zed-theme', 'santi020k-codex-theme']

const sharedTooling = new Set(['scripts/deploy-legacy-pages.sh', 'scripts/deployment-scope.mjs', '.github/workflows/deploy-websites.yml'])
const websiteInputs = /^(?:apps\/(?:website|vscode-website|chrome-website|codex-website|terminal-website|zed-website)\/|artwork\/|packages\/(?:theme|theme-core|santi020k-(?:chrome|codex|terminal|zed|raycast|slack|jetbrains|xcode|obsidian|neovim)-theme)\/|packages\/santi020k-theme\/(?:src\/tokens\/vscode\/base-themes\/|scripts\/validate-themes\.mjs$)|scripts\/(?:build-theme-downloads|generate-wallpaper-downloads|generate-banner-downloads|sync-consolidated-site-assets|deployment-scope)\.mjs$|scripts\/lib\/(?:port-palette|color-contrast)\.mjs$|docs\/iphone-setup\.md$|(?:package\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|turbo\.json|LICENSE)$|\.github\/workflows\/deploy-websites\.yml$)/u

export const classifyDeployment = (paths, { full = false } = {}) => {
  const refreshRedirects = full || paths.some(path => sharedTooling.has(path))
  const legacy = refreshRedirects ? [...legacyProjects] : legacyProjects.filter(project => paths.some(path => path.startsWith(`cloudflare/legacy-pages/${project}/`)))

  for (const path of paths.filter(value => value.startsWith('cloudflare/legacy-pages/'))) {
    if (!legacyProjects.some(project => path.startsWith(`cloudflare/legacy-pages/${project}/`))) throw new Error(`Unknown legacy Pages project: ${path}`)
  }

  // There is one website artifact and one Pages deployment. Product changes may
  // require rebuilding it, but never imply republishing unchanged legacy projects.
  const website = full || paths.some(path => websiteInputs.test(path))

  return { website, legacy }
}

export const planDeployment = ({ cwd = process.cwd(), base, head = 'HEAD', full = false, env = process.env } = {}) => {
  if (full) return classifyDeployment([], { full: true })

  const git = args => execFileSync('git', ['--no-pager', ...args], { cwd, env: gitEnvironment(env), encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })

  try {
    const before = git(['rev-parse', '--verify', '--end-of-options', `${base}^{commit}`]).trim()
    const after = git(['rev-parse', '--verify', '--end-of-options', `${head}^{commit}`]).trim()
    const paths = git(['diff', '--no-renames', '--name-only', '-z', before, after, '--']).split('\0').filter(Boolean)

    return classifyDeployment(paths)
  } catch (cause) {
    // Never silently skip a redirect change or refresh all redirects on an
    // ordinary push. Dispatch is the explicit full-refresh recovery path.
    throw new Error('Cannot determine deployment scope; retry with available history or use workflow_dispatch for a full refresh.', { cause })
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const plan = planDeployment({ base: process.env.DEPLOY_BASE_SHA, head: process.env.DEPLOY_HEAD_SHA || 'HEAD', full: process.env.GITHUB_EVENT_NAME === 'workflow_dispatch' })

  console.log(JSON.stringify(plan))

  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `website=${plan.website}\nlegacy=${JSON.stringify(plan.legacy)}\n`)
}
