import { mkdirSync, mkdtempSync, rmSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { afterEach, describe, expect, test as it } from 'vitest'

import { checkMarketplaceReadiness, requiredIgnorePatterns } from '../scripts/check-marketplace-readiness.mjs'
import { themeVariants } from '../scripts/variants.mjs'

const tempDirs = []

const packageJson = {
  name: 'santi020k-theme',
  displayName: 'Santi020k Theme',
  description: 'Fixture package',
  version: '1.2.0',
  packageManager: 'pnpm@10.32.1',
  publisher: 'santi020k',
  homepage: 'https://vscode.santi020k.com',
  repository: {
    type: 'git',
    url: 'https://github.com/santi020k/santi020k-theme'
  },
  bugs: {
    url: 'https://github.com/santi020k/santi020k-theme/issues'
  },
  sponsor: {
    url: 'https://github.com/sponsors/santi020k'
  },
  license: 'MIT',
  engines: {
    vscode: '^1.75.0'
  },
  extensionKind: ['ui', 'workspace'],
  capabilities: {
    untrustedWorkspaces: {
      supported: true
    },
    virtualWorkspaces: true
  },
  categories: ['Themes'],
  keywords: [
    'theme',
    'color-theme',
    'dark',
    'dark-theme',
    'light',
    'light-theme',
    'high-contrast',
    'purple',
    'indigo',
    'semantic'
  ],
  icon: 'icon.png',
  galleryBanner: {
    color: '#120c1e',
    theme: 'dark'
  },
  contributes: {
    themes: themeVariants.map(({ label, uiTheme, path }) => ({ label, uiTheme, path }))
  }
}

const writeFile = (root, path, content = '') => {
  const file = join(root, path)

  mkdirSync(dirname(file), { recursive: true })

  writeFileSync(file, content)
}

const pngHeader = (width = 128, height = 128) => {
  const buffer = Buffer.alloc(24)

  buffer.writeUInt32BE(0x89504e47, 0)

  buffer.writeUInt32BE(width, 16)

  buffer.writeUInt32BE(height, 20)

  return buffer
}

const createFixturePackage = ({
  ignorePatterns = requiredIgnorePatterns,
  icon = pngHeader(),
  pnpmLock = "lockfileVersion: '9.0'\n\nimporters:\n\n  .: {}\n",
  pkg = packageJson
} = {}) => {
  const root = mkdtempSync(join(tmpdir(), 'santi-marketplace-'))

  tempDirs.push(root)

  for (const file of [
    'README.md',
    'CHANGELOG.md',
    'LICENSE',
    'assets/README.md',
    'assets/previews/preview-dark.png',
    'assets/previews/preview-hc-dark.png',
    'assets/previews/preview-hc-light.png',
    'assets/previews/preview-light.png',
    ...themeVariants.map(theme => theme.path),
    '.agents/skills/vscode-theme-maintainer/SKILL.md',
    '.agents/skills/marketplace-release-manager/SKILL.md',
    '.agents/skills/theme-accessibility-auditor/SKILL.md',
    '.agents/skills/repo-ci-triager/SKILL.md'
  ]) {
    writeFile(root, file)
  }

  writeFile(
    root,
    'website/src/pages/index.astro',
    `<script>const metadata = { softwareVersion: '${pkg.version}' }</script>`
  )

  writeFile(root, '.vscodeignore', `${ignorePatterns.join('\n')}\n`)

  writeFile(root, 'package.json', JSON.stringify(pkg, null, 2))

  writeFile(root, 'pnpm-lock.yaml', pnpmLock)

  writeFile(root, 'icon.png', icon)

  return root
}

afterEach(() => {
  while (tempDirs.length > 0) {
    rmSync(tempDirs.pop(), {
      force: true,
      recursive: true
    })
  }
})

describe('marketplace readiness', () => {
  it('accepts the checked-in package metadata and release files', () => {
    expect(checkMarketplaceReadiness()).toBe(true)
  })

  it('accepts a complete fixture package', () => {
    expect(checkMarketplaceReadiness(createFixturePackage())).toBe(true)
  })

  it('rejects missing VSIX ignore coverage', () => {
    const ignorePatterns = requiredIgnorePatterns.filter(pattern => pattern !== 'tests/**')

    expect(() => checkMarketplaceReadiness(createFixturePackage({ ignorePatterns }))).toThrow(
      /.vscodeignore should exclude tests\/\*\*/
    )
  })

  it('rejects malformed pnpm locks', () => {
    expect(() => checkMarketplaceReadiness(createFixturePackage({ pnpmLock: 'lockfileVersion: 5.4\n' }))).toThrow(
      /pnpm-lock\.yaml must be a pnpm v9 lockfile/
    )
  })

  it('rejects missing high contrast theme contribution', () => {
    const pkg = {
      ...packageJson,
      contributes: {
        themes: packageJson.contributes.themes.filter(theme => theme.uiTheme !== 'hc-black')
      }
    }

    expect(() => checkMarketplaceReadiness(createFixturePackage({ pkg }))).toThrow(
      /package\.json is missing theme labels: santi020k hc dark/
    )
  })

  it.each([
    ['label', 'renamed dark', /unknown or duplicate theme label: renamed dark/],
    ['uiTheme', 'vs', /santi020k dark must use uiTheme "vs-dark"/],
    [
      'path',
      './themes/santi020k-light-color-theme.json',
      /santi020k dark must contribute .*santi020k-dark-color-theme\.json/
    ]
  ])('rejects a changed theme %s (%s)', (field, value, message) => {
    const pkg = structuredClone(packageJson)

    pkg.contributes.themes[0][field] = value

    expect(() => checkMarketplaceReadiness(createFixturePackage({ pkg }))).toThrow(message)
  })

  it('rejects a repeated theme label', () => {
    const pkg = structuredClone(packageJson)

    pkg.contributes.themes.push(pkg.contributes.themes[0])

    expect(() => checkMarketplaceReadiness(createFixturePackage({ pkg }))).toThrow(
      /duplicate theme label: santi020k dark/
    )
  })

  it('rejects a missing contributed theme file', () => {
    const root = createFixturePackage()

    unlinkSync(join(root, 'themes/santi020k-dark-bold-color-theme.json'))

    expect(() => checkMarketplaceReadiness(root)).toThrow(
      /Missing contributed theme files: .*santi020k-dark-bold-color-theme\.json/
    )
  })

  it('rejects packaged theme files that are not contributed', () => {
    const root = createFixturePackage()

    writeFile(root, 'themes/extra-theme.json')

    expect(() => checkMarketplaceReadiness(root)).toThrow(
      /package\.json must contribute packaged theme \.\/themes\/extra-theme\.json/
    )
  })

  it('rejects mismatched website structured-data version', () => {
    const root = createFixturePackage()

    writeFile(
      root,
      'website/src/pages/index.astro',
      '<script type="application/ld+json">{ "softwareVersion": "0.0.0" }</script>'
    )

    expect(() => checkMarketplaceReadiness(root)).toThrow(
      /website JSON-LD softwareVersion must match package\.json version/
    )
  })

  it('rejects non-128px marketplace icons', () => {
    expect(() => checkMarketplaceReadiness(createFixturePackage({ icon: pngHeader(512, 512) }))).toThrow(
      /icon\.png must be 128x128; found 512x512/
    )
  })

  it('rejects unsupported virtual workspace metadata', () => {
    const pkg = {
      ...packageJson,
      capabilities: {
        ...packageJson.capabilities,
        virtualWorkspaces: false
      }
    }

    expect(() => checkMarketplaceReadiness(createFixturePackage({ pkg }))).toThrow(
      /must declare support for virtual workspaces/
    )
  })
})
