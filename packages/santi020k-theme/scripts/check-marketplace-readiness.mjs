/* eslint-disable complexity -- The release validator aggregates every marketplace check and reports all failures. */

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { checkThemeContributions } from './check-theme-contributions.mjs'
import { extensionPackageDir, repoRoot, vscodeWebsiteDir } from './paths.mjs'

const requiredFiles = [
  'README.md',
  'CHANGELOG.md',
  'LICENSE',
  'icon.png',
  'assets/README.md',
  'assets/previews/preview-dark.png',
  'assets/previews/preview-hc-dark.png',
  'assets/previews/preview-hc-light.png',
  'assets/previews/preview-light.png',
  '.vscodeignore'
]

const requiredPackageFields = [
  'name',
  'displayName',
  'description',
  'version',
  'packageManager',
  'publisher',
  'homepage',
  'repository',
  'bugs',
  'license',
  'engines',
  'extensionKind',
  'capabilities',
  'categories',
  'keywords',
  'icon',
  'galleryBanner',
  'sponsor',
  'contributes'
]

export const requiredIgnorePatterns = [
  '.github/**',
  '.changeset/**',
  '.agents/**',
  '.agent/**',
  '.claude/**',
  '.cursor/**',
  '.windsurf/**',
  '.copilot/**',
  '.aider/**',
  'apps/**',
  'packages/**',
  '.turbo/**',
  '.npmrc',
  '.env*',
  'node_modules/**',
  'website/**',
  'scripts/**',
  'tests/**',
  'AGENTS.md',
  'pawl.config.json',
  'biome.json',
  '.pawl/**',
  'tilde.toml',
  'knip.json',
  'renovate.json',
  'turbo.json',
  '.nvmrc',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
  'llms.txt',
  'favicon.svg',
  'icon.svg',
  'assets/**/*.svg',
  '*.vsix'
]

const requiredAgentSkillFiles = [
  '.agents/skills/vscode-theme-maintainer/SKILL.md',
  '.agents/skills/marketplace-release-manager/SKILL.md',
  '.agents/skills/theme-accessibility-auditor/SKILL.md',
  '.agents/skills/repo-ci-triager/SKILL.md'
]

const getWebsiteSoftwareVersion = html => {
  const match = html.match(/(?:['"]softwareVersion['"]|softwareVersion)\s*:\s*(['"])([^'"]+)\1/)

  return match?.[2]
}

export const checkMarketplaceReadiness = (
  packageDir = extensionPackageDir,
  {
    repositoryDir = packageDir === extensionPackageDir ? repoRoot : packageDir,
    websiteRoot = packageDir === extensionPackageDir ? vscodeWebsiteDir : join(packageDir, 'website')
  } = {}
) => {
  const resolvePath = path => join(packageDir, path)
  const resolveRepoPath = path => join(repositoryDir, path)
  const resolveWebsitePath = path => join(websiteRoot, path)
  const readJson = path => JSON.parse(readFileSync(resolvePath(path), 'utf8'))

  for (const file of requiredFiles) {
    if (!existsSync(resolvePath(file))) {
      throw new Error(`Missing required marketplace file: ${file}`)
    }
  }

  for (const file of requiredAgentSkillFiles) {
    if (!existsSync(resolveRepoPath(file))) {
      throw new Error(`Missing repo-local agent skill: ${file}`)
    }
  }

  const pkg = readJson('package.json')
  const pnpmLock = readFileSync(resolveRepoPath('pnpm-lock.yaml'), 'utf8')
  const websiteIndex = readFileSync(resolveWebsitePath('src/pages/index.astro'), 'utf8')
  const packageFieldMap = new Map(Object.entries(pkg))

  for (const field of requiredPackageFields) {
    if (!packageFieldMap.get(field)) {
      throw new Error(`package.json is missing ${field}`)
    }
  }

  if (pkg.license !== 'MIT') {
    throw new Error('package.json license must be MIT')
  }

  if (!pkg.packageManager.startsWith('pnpm@')) {
    throw new Error('package.json packageManager must use pnpm')
  }

  if (!pkg.engines?.vscode) {
    throw new Error('package.json must declare engines.vscode')
  }

  const expectedExtensionKinds = ['ui', 'workspace']

  for (const extensionKind of expectedExtensionKinds) {
    if (!pkg.extensionKind.includes(extensionKind)) {
      throw new Error(`package.json extensionKind must include ${extensionKind}`)
    }
  }

  if (pkg.capabilities?.untrustedWorkspaces?.supported !== true) {
    throw new Error('package.json must declare support for untrusted workspaces')
  }

  if (pkg.capabilities?.virtualWorkspaces !== true) {
    throw new Error('package.json must declare support for virtual workspaces')
  }

  if (pkg.sponsor?.url !== 'https://github.com/sponsors/santi020k') {
    throw new Error('package.json must declare the GitHub Sponsors URL')
  }

  if (!pkg.galleryBanner.color || !pkg.galleryBanner.theme) {
    throw new Error('package.json must declare a complete galleryBanner')
  }

  if (!Array.isArray(pkg.keywords) || pkg.keywords.length < 10) {
    throw new Error('package.json must declare at least 10 marketplace keywords')
  }

  if (!pnpmLock.includes("lockfileVersion: '9.0'") || !pnpmLock.includes('importers:')) {
    throw new Error('pnpm-lock.yaml must be a pnpm v9 lockfile')
  }

  if (getWebsiteSoftwareVersion(websiteIndex) !== pkg.version) {
    throw new Error('website JSON-LD softwareVersion must match package.json version')
  }

  const packagedThemePaths = readdirSync(resolvePath('themes'))
    .filter(file => file.endsWith('.json'))
    .map(file => `./themes/${file}`)

  checkThemeContributions(pkg.contributes.themes, packagedThemePaths)

  const vscodeIgnore = readFileSync(resolvePath('.vscodeignore'), 'utf8')

  for (const pattern of requiredIgnorePatterns) {
    if (!vscodeIgnore.includes(pattern)) {
      throw new Error(`.vscodeignore should exclude ${pattern}`)
    }
  }

  const icon = readFileSync(resolvePath(pkg.icon))

  if (icon.readUInt32BE(0) !== 0x89504e47) {
    throw new Error(`${pkg.icon} must be a PNG file`)
  }

  const iconWidth = icon.readUInt32BE(16)
  const iconHeight = icon.readUInt32BE(20)

  if (iconWidth !== 128 || iconHeight !== 128) {
    throw new Error(`${pkg.icon} must be 128x128; found ${iconWidth}x${iconHeight}`)
  }

  return true
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  checkMarketplaceReadiness()

  console.log('Marketplace readiness checks passed')
}
