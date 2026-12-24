import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

import { checkVsix } from './check-vsix.mjs'
import { repoRoot } from './paths.mjs'

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const extensionId = `${pkg.publisher}.${pkg.name}`
const vsixPath = `${pkg.name}-${pkg.version}.vsix`
const isCI = process.env.CI === 'true' || process.env.GITHUB_ACTIONS === 'true'

const hasGitHubOidc =
  process.env.GITHUB_ACTIONS === 'true' &&
  Boolean(process.env.ACTIONS_ID_TOKEN_REQUEST_URL && process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN)

const checkAccess = process.argv.includes('--check-access')
// The root release script validates the workspace immediately before this step.
const validated = process.argv.includes('--validated')

const run = (command, args, options = {}) => {
  execFileSync(command, args, {
    stdio: 'inherit',
    ...options
  })
}

const readJsonUrl = async url => {
  const response = await fetch(url)

  if (response.status === 404) {
    return null
  }

  if (!response.ok) {
    throw new Error(`Request failed for ${url}: ${response.status} ${response.statusText}`)
  }

  return response.json()
}

const getMarketplaceVersions = () => {
  try {
    const output = execFileSync('pnpm', ['exec', 'vsce', 'show', extensionId, '--json'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    })

    const extension = JSON.parse(output)

    return new Set(extension.versions?.map(version => version.version) ?? [])
  } catch (error) {
    if (checkAccess) throw error

    return new Set()
  }
}

const getOpenVsxVersions = async () => {
  try {
    const extension = await readJsonUrl(`https://open-vsx.org/api/${pkg.publisher}/${pkg.name}`)

    return new Set(extension?.allVersions ? Object.keys(extension.allVersions) : [])
  } catch (error) {
    if (checkAccess) throw error

    console.warn(`Unable to check Open VSX versions: ${error.message}`)

    return new Set()
  }
}

// Keep token request URLs and response bodies out of CI logs.
const requestCredential = async (issuer, url, options, field) => {
  const response = await fetch(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(30_000) }).catch(
    () => null
  )

  if (!response?.ok)
    throw new Error(
      `${issuer} OIDC request failed (${response?.status ?? 'network error'}). Check the release workflow and publisher policy.`
    )

  const data = await response.json().catch(() => null)
  const credential = data?.[field]

  if (typeof credential !== 'string' || !credential) throw new Error(`${issuer} returned no OIDC credential.`)

  return credential
}

const verifyMarketplaceAccess = async () => {
  if (!hasGitHubOidc)
    throw new Error('Marketplace Trusted Publishing requires GitHub Actions OIDC with id-token: write.')

  // CI runs this check before installing dependencies. Follow VSCE's documented
  // exchange and discard the credential. The upload gets a fresh one.
  // https://github.com/microsoft/vscode-vsce#trusted-publishing
  const url = URL.parse(process.env.ACTIONS_ID_TOKEN_REQUEST_URL)

  if (url?.protocol !== 'https:') throw new Error('Invalid GitHub Actions OIDC request URL.')

  url.searchParams.set('audience', 'marketplace.visualstudio.com')

  const identity = await requestCredential(
    'GitHub',
    url,
    {
      headers: { Authorization: `Bearer ${process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}` }
    },
    'value'
  )

  await requestCredential(
    'Marketplace',
    'https://marketplace.visualstudio.com/_apis/gallery/token?api-version=7.2-preview.1',
    {
      method: 'POST',
      headers: { Authorization: `FederatedToken ${identity}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ publisherName: pkg.publisher })
    },
    'credential'
  )
}

const publishMarketplace = () => {
  if (!hasGitHubOidc) {
    const message = 'GitHub Actions OIDC is unavailable. Skipping Visual Studio Marketplace publish.'

    if (isCI) {
      throw new Error(message)
    }

    console.log(message)

    return
  }

  run('pnpm', ['exec', 'vsce', 'publish', '--oidc', '--packagePath', vsixPath, '--skip-duplicate'])
}

const publishOpenVsx = () => {
  if (!process.env.OVSX_PAT) {
    const message = 'OVSX_PAT is not set. Skipping Open VSX publish.'

    if (isCI) {
      throw new Error(message)
    }

    console.log(message)

    return
  }

  run('pnpm', ['exec', 'ovsx', 'publish', vsixPath, '--skip-duplicate'])
}

const verifyOpenVsxAccess = () => {
  if (!process.env.OVSX_PAT) throw new Error(`OVSX_PAT is required to publish ${extensionId}@${pkg.version}.`)

  run('pnpm', ['exec', 'ovsx', 'verify-pat', pkg.publisher])
}

// Marketplace policies cover the publisher's other extensions too.
if (extensionId !== 'santi020k.santi020k-theme') throw new Error('Unexpected VS Code extension identity.')

if (
  hasGitHubOidc &&
  process.env.VSCE_MARKETPLACE_URL &&
  process.env.VSCE_MARKETPLACE_URL !== 'https://marketplace.visualstudio.com'
) {
  throw new Error('Marketplace OIDC requires the official Visual Studio Marketplace endpoint.')
}

const marketplaceVersions = getMarketplaceVersions()
const openVsxVersions = await getOpenVsxVersions()
const shouldPublishMarketplace = !marketplaceVersions.has(pkg.version)
const shouldPublishOpenVsx = !openVsxVersions.has(pkg.version)

if (!shouldPublishMarketplace && !shouldPublishOpenVsx) {
  console.log(`${extensionId}@${pkg.version} is already published to both registries.`)
} else if (checkAccess) {
  if (shouldPublishMarketplace) await verifyMarketplaceAccess()

  if (shouldPublishOpenVsx) verifyOpenVsxAccess()
} else {
  if (validated) {
    console.log('Workspace validation already ran in this release; publishing its packaged VSIX.')
  } else {
    run('pnpm', ['--workspace-root', 'run', 'validate'], { cwd: repoRoot })
  }

  if (!existsSync(vsixPath)) {
    throw new Error(`Expected packaged VSIX at ${vsixPath}`)
  }

  const packaged = checkVsix(vsixPath)

  if (`${packaged.publisher}.${packaged.name}@${packaged.version}` !== `${extensionId}@${pkg.version}`) {
    throw new Error(`Unexpected extension identity or version in ${vsixPath}`)
  }

  if (shouldPublishMarketplace) {
    publishMarketplace()
  } else {
    console.log(`${extensionId}@${pkg.version} is already published to Visual Studio Marketplace.`)
  }

  if (shouldPublishOpenVsx) {
    publishOpenVsx()
  } else {
    console.log(`${extensionId}@${pkg.version} is already published to Open VSX.`)
  }
}
