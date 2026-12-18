import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { JSDOM } from 'jsdom'

import { contrastRatio } from '../../../scripts/lib/color-contrast.mjs'
import pkg from '../package.json' with { type: 'json' }

const root = resolve(import.meta.dirname, '..')
const resources = resolve(root, 'src', 'main', 'resources')
const pluginXml = readFileSync(resolve(resources, 'META-INF', 'plugin.xml'), 'utf8')
const bundledJar = '/Applications/Android Studio.app/Contents/jbr/Contents/Home/bin/jar'

const jarExecutable = process.platform === 'darwin' && existsSync(bundledJar) ? bundledJar : 'jar'

if (!pluginXml.includes('<id>com.santi020k.theme</id>')) throw new Error('JetBrains plugin ID is missing.')

if (!pluginXml.includes(`<version>${pkg.version}</version>`))
  throw new Error('JetBrains plugin version must match package.json.')

for (const appearance of ['dark', 'light']) {
  const suffix = appearance === 'dark' ? 'Dark' : 'Light'
  const theme = JSON.parse(readFileSync(resolve(resources, 'themes', `santi020k-${appearance}.theme.json`), 'utf8'))
  const scheme = readFileSync(resolve(resources, 'themes', `Santi020k${suffix}.xml`), 'utf8')

  if (theme.dark !== (appearance === 'dark') || theme.name !== `Santi020k ${suffix}`) {
    throw new Error(`JetBrains ${appearance} theme metadata is invalid.`)
  }

  const { colors, ui } = theme

  for (const role of [
    'canvas',
    'surface',
    'border',
    'text',
    'brand',
    'selection',
    'selectionText',
    'error',
    'warning',
    'success'
  ]) {
    if (!/^#[\dA-F]{6}$/i.test(theme.colors[role])) throw new Error(`Invalid JetBrains ${appearance} role: ${role}`)
  }

  const check = (role, foreground, background, minimum = 4.5) => {
    const ratio = contrastRatio(foreground, background)

    if (ratio < minimum) {
      throw new Error(
        `${theme.name} ${role} (${foreground} on ${background}) is ${ratio.toFixed(2)}:1, expected ${minimum}:1.`
      )
    }
  }

  const resolveColor = value => colors[value] ?? value
  const uiColor = key => resolveColor(ui[key])

  for (const component of ['TextField', 'ComboBox', 'Tree', 'List', 'Table', 'Menu', 'MenuItem']) {
    const selection = uiColor(`${component}.selectionBackground`)

    check(`${component} selection`, selection, uiColor(`${component}.background`), 3)

    check(`${component} selected text`, uiColor(`${component}.selectionForeground`), selection)
  }

  const defaults = ui['*']

  check('selected text', resolveColor(defaults.selectionForeground), resolveColor(defaults.selectionBackground))

  check(
    'inactive selection',
    resolveColor(defaults.selectionInactiveForeground),
    resolveColor(defaults.selectionInactiveBackground)
  )

  check(
    'selected tab',
    uiColor('ToolWindow.HeaderTab.selectedForeground'),
    uiColor('ToolWindow.HeaderTab.selectedBackground')
  )

  check('button', uiColor('Button.foreground'), uiColor('Button.startBackground'))

  check('focus', uiColor('Component.focusColor'), colors.surface, 3)

  check('status bar', uiColor('StatusBar.foreground'), uiColor('StatusBar.background'))

  check('link', uiColor('Link.activeForeground'), colors.surface)

  check('editor tab', uiColor('EditorTabs.selectedForeground'), uiColor('EditorTabs.underlinedTabBackground'))

  check('tab underline', uiColor('EditorTabs.underlineColor'), uiColor('EditorTabs.underlinedTabBackground'), 3)

  for (const role of ['error', 'warning', 'success', 'info']) {
    check(role, colors[role], colors.surface)
  }

  for (const role of ['error', 'warning']) {
    check(`${role} notification`, colors[role], uiColor(`Notification.${role}Background`))
  }

  const { document } = new JSDOM(scheme, { contentType: 'text/xml' }).window

  if (document.querySelector('scheme')?.getAttribute('name') !== theme.name) {
    throw new Error(`JetBrains ${appearance} editor scheme is invalid.`)
  }

  for (const attribute of [
    'DEFAULT_TEXT',
    'DEFAULT_KEYWORD',
    'DEFAULT_STRING',
    'DEFAULT_LINE_COMMENT',
    'ERRORS_ATTRIBUTES'
  ]) {
    if (!document.querySelector(`attributes > option[name="${attribute}"]`))
      throw new Error(`Missing ${attribute} from JetBrains ${appearance} scheme.`)
  }

  const option = selector => `#${document.querySelector(selector)?.getAttribute('value')}`
  const editorColor = key => option(`colors > option[name="${key}"]`)
  const canvas = option('option[name="DEFAULT_TEXT"] option[name="BACKGROUND"]')
  const line = editorColor('CARET_ROW_COLOR')
  const selection = editorColor('SELECTION_BACKGROUND')
  const inactive = editorColor('SELECTION_BACKGROUND_INACTIVE')
  const gutter = editorColor('GUTTER_BACKGROUND')

  if (canvas !== colors.canvas || option('option[name="DEFAULT_TEXT"] option[name="FOREGROUND"]') !== colors.text) {
    throw new Error(`${theme.name} editor and interface must share the same canvas and text.`)
  }

  check('editor text', colors.text, colors.canvas)

  check('selection', selection, canvas, 3)

  check('selection on current line', selection, line, 3)

  check('selected text', editorColor('SELECTION_FOREGROUND'), selection)

  check('inactive selected text', editorColor('SELECTION_FOREGROUND'), inactive)

  check('inactive selection on current line', inactive, line, 2)

  check('active and inactive selections', selection, inactive, 1.2)

  check('indent guide on current line', editorColor('INDENT_GUIDE'), line, 1.5)

  for (const key of [
    'LINE_NUMBERS_COLOR',
    'LINE_NUMBER_ON_CARET_ROW_COLOR',
    'DIFF_LINE_NUMBERS_COLOR',
    'ADDED_LINES_COLOR',
    'MODIFIED_LINES_COLOR',
    'DELETED_LINES_COLOR'
  ]) {
    check(key, editorColor(key), gutter, 3)
  }

  const highlights = [
    'SEARCH_RESULT_ATTRIBUTES',
    'TEXT_SEARCH_RESULT_ATTRIBUTES',
    'WRITE_SEARCH_RESULT_ATTRIBUTES'
  ].map(key => option(`option[name="${key}"] option[name="BACKGROUND"]`))

  for (const highlight of highlights) {
    check('selection over search match', selection, highlight, 1.5)
  }

  // Diagnostics, the caret and active guides keep their ink when the editor
  // replaces syntax foregrounds for a selection or a search match.
  for (const background of [canvas, line, selection, inactive, ...highlights]) {
    for (const key of ['CARET_COLOR', 'SELECTED_INDENT_GUIDE', 'MATCHED_BRACES_INDENT_GUIDE_COLOR', 'WHITESPACES']) {
      check(key, editorColor(key), background, 3)
    }

    for (const key of ['ERRORS_ATTRIBUTES', 'WARNINGS_ATTRIBUTES', 'HYPERLINK_ATTRIBUTES']) {
      check(key, option(`option[name="${key}"] option[name="EFFECT_COLOR"]`), background, 3)
    }
  }

  for (const attribute of document.querySelectorAll('attributes > option')) {
    const name = attribute.getAttribute('name')
    const foreground = attribute.querySelector('option[name="FOREGROUND"]')?.getAttribute('value')
    const background = attribute.querySelector('option[name="BACKGROUND"]')?.getAttribute('value')

    if (!foreground) continue

    check(name, `#${foreground}`, background ? `#${background}` : canvas)

    if (!background || name === 'DEFAULT_TEXT') check(name, `#${foreground}`, line)
  }
}

const artifact = resolve(root, 'dist', `santi020k-jetbrains-theme-${pkg.version}.jar`)
const listResult = spawnSync(jarExecutable, ['--list', '--file', artifact], { encoding: 'utf8' })

if (listResult.status !== 0) throw new Error(listResult.stderr || 'Unable to inspect the JetBrains plugin artifact.')

for (const entry of [
  'META-INF/plugin.xml',
  'themes/santi020k-dark.theme.json',
  'themes/santi020k-light.theme.json',
  'themes/Santi020kDark.xml',
  'themes/Santi020kLight.xml'
]) {
  if (!listResult.stdout.split('\n').includes(entry)) throw new Error(`JetBrains plugin artifact is missing ${entry}.`)
}

console.log('✓ JetBrains and Android Studio dark and light themes validated.')
