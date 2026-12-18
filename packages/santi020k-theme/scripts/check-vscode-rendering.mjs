import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

import { chromium } from 'playwright-core'
import sharp from 'sharp'

import { compositeHex, contrastRatio } from '../../../scripts/lib/color-contrast.mjs'

import { fromExtensionPackage } from './paths.mjs'
import { baseThemeVariants } from './variants.mjs'

const executable = process.env.VSCODE_EXECUTABLE

if (!executable) throw new Error('Set VSCODE_EXECUTABLE to the VS Code desktop executable (not the CLI wrapper).')

const output = fromExtensionPackage('dist/visual')

const settings = {
  'workbench.startupEditor': 'none',
  'workbench.tips.enabled': false,
  'workbench.secondarySideBar.defaultVisibility': 'hidden',
  'update.mode': 'none',
  'extensions.autoUpdate': false,
  'breadcrumbs.enabled': false,
  'editor.lightbulb.enabled': 'off',
  'editor.cursorBlinking': 'solid',
  'editor.fontSize': 19,
  'editor.lineHeight': 32,
  'editor.minimap.enabled': false,
  'editor.stickyScroll.enabled': false,
  'editor.guides.bracketPairs': true,
  'diffEditor.renderSideBySide': true,
  'diffEditor.useInlineViewWhenSpaceIsLimited': false
}

const sample = (label, color) => `// Show the ${label} color
type Theme = { name: string, active: boolean }

export function palette(theme: Theme) {
  const colors = {
    active: '${color}',
    idle: '#808080'
  }
  return theme.active ? colors.active : colors.idle
}
`

const setTheme = (profile, label) =>
  writeFile(
    join(profile, 'User/settings.json'),
    JSON.stringify({
      ...settings,
      'workbench.colorTheme': label
    })
  )

const prepare = async directory => {
  const profile = join(directory, 'profile')
  const extensions = join(directory, 'extensions')
  const target = join(extensions, 'santi020k.santi020k-theme')
  const original = join(directory, 'original.ts')
  const modified = join(directory, 'modified.ts')

  await mkdir(output, { recursive: true })

  await mkdir(join(profile, 'User'), { recursive: true })

  await mkdir(target, { recursive: true })

  await cp(fromExtensionPackage('package.json'), join(target, 'package.json'))

  await cp(fromExtensionPackage('themes'), join(target, 'themes'), { recursive: true })

  await setTheme(profile, baseThemeVariants[0].label)

  await writeFile(original, sample('current', '#6600cc'))

  await writeFile(modified, sample('selected', '#945df4'))

  return { profile, extensions, original, modified }
}

const connect = async (host, profile) => {
  const deadline = Date.now() + 60000

  while (Date.now() < deadline) {
    if (host.exitCode !== null) throw new Error('VS Code exited before opening the diff')

    const port = await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(error => {
      if (error.code !== 'ENOENT') throw error
    })

    if (port) return chromium.connectOverCDP('http://127.0.0.1:' + Number(port.split('\n')[0]))

    await delay(200)
  }

  throw new Error('Timed out opening the isolated VS Code window')
}

// A changed word has more solid fill than ink. Sample the most frequent
// pixel so font rasterization, cursor position and borders can vary by OS.
const renderedFill = async screenshot => {
  const pixels = await sharp(screenshot).removeAlpha().raw().toBuffer()
  const counts = new Map()

  for (let offset = 0; offset < pixels.length; offset += 3) {
    const rgb = pixels.toString('hex', offset, offset + 3)

    counts.set(rgb, (counts.get(rgb) ?? 0) + 1)
  }

  const [[fill]] = [...counts.entries()].sort(([, a], [, b]) => b - a)

  return '#' + fill
}

const checkWord = async (editor, colors, change, selected) => {
  const word = editor.locator(change === 'inserted' ? '.char-insert' : '.char-delete').first()
  const comment = editor.locator('.view-line').first().locator('span[class*="mtk"]').first()
  const rgb = await comment.evaluate(node => getComputedStyle(node).color)
  const ink =
    '#' +
    rgb
      .match(/\d+/g)
      .map(value => Number(value).toString(16).padStart(2, '0'))
      .join('')
  const actual = await renderedFill(await word.screenshot())
  const selection = selected ? 'editor.selectionBackground' : 'editor.inactiveSelectionBackground'
  const layers = [selection, 'diffEditor.' + change + 'LineBackground', 'diffEditor.' + change + 'TextBackground']
  const expected = layers.reduce((fill, name) => compositeHex(colors.get(name), fill), colors.get('editor.background'))
  const bytes = Buffer.from(actual.slice(1), 'hex')
  const reference = Buffer.from(expected.slice(1), 'hex')

  // Chromium quantizes translucent layers. Allow a few integer steps per channel.
  assert.ok(
    bytes.every((value, i) => Math.abs(value - reference.at(i)) <= 3),
    `${layers.join(' + ')} rendered ${actual}, expected ${expected}`
  )

  assert.ok(contrastRatio(ink, actual) >= 4.5, `${ink} on ${actual} in ${change} text`)
}

const capture = async (page, profile, { mode, label, path }) => {
  const raw = await readFile(fromExtensionPackage(path), 'utf8')
  const colors = new Map(Object.entries(JSON.parse(raw.replaceAll(/^\s*\/\/.*$/gm, '')).colors))

  await setTheme(profile, label)

  await page
    .locator('.monaco-workbench.santi020k-santi020k-theme-themes-santi020k-' + mode + '-color-theme-json')
    .waitFor()

  const original = page.locator('.original-in-monaco-diff-editor')
  const modified = page.locator('.modified-in-monaco-diff-editor')

  const selectAll = async editor => {
    await editor.locator('.view-lines').click({ position: { x: 30, y: 15 } })

    await page.keyboard.press('ControlOrMeta+a')

    await editor.locator('.selected-text').first().waitFor()
  }

  await selectAll(original)

  await selectAll(modified)

  await page.locator('.part.editor').screenshot({ path: join(output, mode + '.png'), animations: 'disabled' })

  await checkWord(modified, colors, 'inserted', true)

  await checkWord(original, colors, 'removed', false)

  await selectAll(original)

  await checkWord(original, colors, 'removed', true)

  await checkWord(modified, colors, 'inserted', false)

  console.log(`Verified ${mode} diff selections`)
}

const directory = await mkdtemp(join(tmpdir(), 'santi020k-render-'))
const { profile, extensions, original, modified } = await prepare(directory)

const host = spawn(
  executable,
  [
    '--user-data-dir=' + profile,
    '--extensions-dir=' + extensions,
    '--remote-debugging-port=0',
    '--force-color-profile=srgb',
    '--disable-telemetry',
    '--disable-updates',
    '--skip-welcome',
    '--skip-release-notes',
    '--new-window',
    '--diff',
    original,
    modified
  ],
  { stdio: 'ignore' }
)

try {
  await once(host, 'spawn')

  const browser = await connect(host, profile)
  const context = browser.contexts().at(0)
  const page = context.pages().at(0) ?? (await context.waitForEvent('page'))
  const session = await context.newCDPSession(page)

  await session.send('Emulation.setDeviceMetricsOverride', {
    width: 1520,
    height: 590,
    deviceScaleFactor: 1,
    mobile: false
  })

  await page.locator('.char-insert').first().waitFor()

  for (const variant of baseThemeVariants) await capture(page, profile, variant)

  await browser.close()

  console.log('Screenshots saved in ' + output)
} finally {
  if (host.pid && host.exitCode === null) {
    const closed = once(host, 'exit')

    host.kill()

    await closed
  }

  await rm(directory, { recursive: true, force: true, maxRetries: 3 })
}
