import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

import { chromium } from 'playwright-core'

import { checkVsix } from './check-vsix.mjs'
import { themeVariants } from './variants.mjs'

const [cli, previousPath, candidatePath] = process.argv.slice(2)
const executable = process.env.VSCODE_EXECUTABLE

if (!cli || !previousPath || !candidatePath || !executable) {
  throw new Error('Set VSCODE_EXECUTABLE and run test:upgrade <editor-cli> <previous.vsix> <candidate.vsix>')
}

const savedThemeSettings = {
  'workbench.colorTheme': 'santi020k dark bold',
  'workbench.preferredDarkColorTheme': 'santi020k dark italic',
  'workbench.preferredLightColorTheme': 'santi020k light bold',
  'workbench.preferredHighContrastColorTheme': 'santi020k hc dark bold',
  'workbench.preferredHighContrastLightColorTheme': 'santi020k hc light italic'
}

const settings = {
  'workbench.startupEditor': 'none',
  'workbench.tips.enabled': false,
  'window.autoDetectColorScheme': false,
  'window.autoDetectHighContrast': false,
  'update.mode': 'none',
  'telemetry.telemetryLevel': 'off',
  'extensions.autoUpdate': false,
  'extensions.autoCheckUpdates': false,
  ...savedThemeSettings
}

const versionOf = (manifest, extensionId) => {
  assert.equal(`${manifest.publisher}.${manifest.name}`, extensionId)

  return manifest.version
}

const install = (args, file, extensionVersion) => {
  const run = command => execFileSync(cli, [...args, ...command], { encoding: 'utf8', timeout: 90000 })

  run(['--install-extension', file])

  const installed = run(['--list-extensions', '--show-versions']).split(/\r?\n/)

  assert.ok(
    installed.includes(extensionVersion),
    `Expected ${extensionVersion}, found ${installed.filter(Boolean).join(', ')}`
  )
}

const connect = async (host, profile) => {
  const hostPort = join(profile, 'DevToolsActivePort')
  const deadline = Date.now() + 45000

  while (Date.now() < deadline) {
    if (host.exitCode !== null || host.signalCode !== null) {
      throw new Error('The editor exited before opening the isolated workbench')
    }

    const value = await readFile(hostPort, 'utf8').catch(error => {
      if (error.code !== 'ENOENT') throw error
    })

    if (value) {
      return chromium.connectOverCDP('http://127.0.0.1:' + Number(value.split('\n')[0]), {
        noDefaults: true,
        timeout: 20000
      })
    }

    await delay(200)
  }

  throw new Error('Timed out opening the isolated workbench')
}

const waitForTheme = async (page, label) => {
  const variant = themeVariants.find(theme => theme.label === label)

  assert.ok(variant, `Unknown theme label: ${label}`)

  const themeClass = 'santi020k-santi020k-theme-' + variant.path.slice(2).replaceAll(/[/.]/g, '-')

  await page
    .waitForFunction(selector => document.querySelector(selector) !== null, `.monaco-workbench.${themeClass}`, {
      timeout: 20000
    })
    .catch(error => {
      throw new Error(`The workbench did not apply "${label}"`, { cause: error })
    })
}

const checkSettings = async (args, profile, settingsFile, expected) => {
  await rm(join(profile, 'DevToolsActivePort'), { force: true })

  const host = spawn(
    executable,
    [
      ...args,
      '--remote-debugging-port=0',
      '--skip-welcome',
      '--skip-release-notes',
      '--skip-add-to-recently-opened',
      '--new-window'
    ],
    { stdio: 'ignore' }
  )

  try {
    await once(host, 'spawn')

    const browser = await connect(host, profile)

    try {
      const context = browser.contexts().at(0)
      const page = context.pages().at(0) ?? (await context.waitForEvent('page', { timeout: 20000 }))

      await waitForTheme(page, expected['workbench.colorTheme'])

      const actual = JSON.parse(await readFile(settingsFile, 'utf8'))

      for (const [key, label] of Object.entries(expected)) {
        assert.equal(actual[key], label, `The editor changed ${key}`)
      }
    } finally {
      await browser.close()
    }
  } finally {
    if (host.pid && host.exitCode === null && host.signalCode === null) {
      const closed = once(host, 'exit')

      host.kill()

      await closed
    }
  }
}

const extensionId = 'santi020k.santi020k-theme'
const previous = resolve(previousPath)
const candidate = resolve(candidatePath)
const previousVersion = versionOf(checkVsix(previous), extensionId)
const candidateVersion = versionOf(checkVsix(candidate), extensionId)

assert.notEqual(previousVersion, candidateVersion, 'The test requires two different VSIX versions')

const directory = await mkdtemp(join(tmpdir(), 'santi020k-upgrade-'))

try {
  const profile = join(directory, 'profile')
  const args = ['--user-data-dir', profile, '--extensions-dir', join(directory, 'extensions')]
  const settingsFile = join(profile, 'User/settings.json')
  const editor = execFileSync(cli, [...args, '--version'], { encoding: 'utf8', timeout: 30000 })
    .trim()
    .split(/\r?\n/)[0]

  await mkdir(join(profile, 'User'), { recursive: true })

  install(args, previous, `${extensionId}@${previousVersion}`)

  await writeFile(settingsFile, JSON.stringify(settings))

  await checkSettings(args, profile, settingsFile, savedThemeSettings)

  install(args, candidate, `${extensionId}@${candidateVersion}`)

  await checkSettings(args, profile, settingsFile, savedThemeSettings)

  // Restart with each preferred label to check its installed theme without
  // relying on host-specific settings-file watcher behavior.
  for (const label of Object.values(savedThemeSettings).slice(1)) {
    const preferred = { ...savedThemeSettings, 'workbench.colorTheme': label }

    await writeFile(settingsFile, JSON.stringify({ ...settings, ...preferred }))

    await checkSettings(args, profile, settingsFile, preferred)
  }

  console.log(
    `Editor ${editor} preserved the active theme and four preferred themes on ${previousVersion} → ${candidateVersion}`
  )
} finally {
  await rm(directory, { recursive: true, force: true, maxRetries: 3 })
}
