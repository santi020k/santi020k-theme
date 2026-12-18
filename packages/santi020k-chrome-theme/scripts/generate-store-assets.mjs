/**
 * Generates Chrome Web Store assets for the dark theme (default) variant.
 *
 * The unsuffixed files in store/assets are the dark listing assets.
 * This script writes them from the same HTML-rendered approach used by
 * generate-store-assets-light.mjs so both variants stay in sync.
 */

import { spawnSync } from 'child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'fs'
import { tmpdir } from 'os'
import { dirname, join } from 'path'
import { fileURLToPath, pathToFileURL } from 'url'

import { storeColors } from './store-colors.mjs'

const themePackageRoot = dirname(fileURLToPath(import.meta.resolve('@santi020k/theme/package.json')))
const mark = readFileSync(join(themePackageRoot, 'assets', 'logos', 'logo-square.svg'), 'utf8')
const outDir = join(themePackageRoot, 'assets', 'chrome', 'store')
const tmpDir = join(tmpdir(), 'santi020k-dark-store-assets')
const chromeBin = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

const html = ({ width, height, body }) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=${width},height=${height},initial-scale=1">
  <style>
    :root {
      ${storeColors('dark')}
      color: var(--ntp-text);
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    * { box-sizing: border-box; }
    html, body { width: ${width}px; height: ${height}px; margin: 0; overflow: hidden; background: var(--ntp-background); }
    body { letter-spacing: 0; }
    .asset { width: ${width}px; height: ${height}px; position: relative; overflow: hidden; background: linear-gradient(135deg, var(--ntp-background), var(--ntp-section)); }
    .subtle-grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(color-mix(in srgb, var(--ntp-link) 5%, transparent) 1px, transparent 1px),
        linear-gradient(90deg, color-mix(in srgb, var(--ntp-link) 5%, transparent) 1px, transparent 1px);
      background-size: 48px 48px;
      mask-image: linear-gradient(135deg, transparent 0%, #000 18%, #000 72%, transparent 100%);
    }
    .brand { font-weight: 760; line-height: .94; letter-spacing: 0; }
    .kicker { color: var(--ntp-link); font-weight: 720; letter-spacing: 0; text-transform: uppercase; }
    .copy { color: var(--ntp-section-text); font-weight: 540; line-height: 1.35; }
    .swatches { display: flex; gap: 10px; }
    .swatch { width: 38px; height: 38px; border-radius: 8px; border: 1px solid rgba(223, 221, 227, .12); }
    .chrome { position: absolute; overflow: hidden; border: 1px solid rgba(223, 221, 227, .10); box-shadow: 0 28px 90px rgba(0, 0, 0, .5); background: var(--ntp-background); }
    .chrome-bar { height: 88px; background: var(--toolbar); }
    .tabs { height: 38px; display: flex; align-items: end; gap: 4px; padding: 8px 14px 0; background: var(--frame); }
    .tab { width: 184px; height: 30px; border-radius: 9px 9px 0 0; padding: 8px 14px; font-size: 12px; color: var(--tab-background-text); background: var(--background-tab); }
    .tab.active { color: var(--tab-text); background: var(--toolbar); }
    .toolbar { height: 50px; display: flex; align-items: center; gap: 12px; padding: 9px 16px; color: var(--toolbar-button-icon); }
    .toolbar svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.75; }
    .omnibox { flex: 1; height: 32px; display: flex; align-items: center; padding: 0 16px; border-radius: 999px; background: var(--omnibox-background); color: var(--omnibox-text); font-size: 13px; }
    .bookmark-row { height: 30px; display: flex; align-items: center; gap: 18px; padding: 0 20px; font-size: 12px; background: var(--toolbar); color: var(--bookmark-text); border-bottom: 1px solid var(--tab-background-separator); }
    .bookmark:before { content: ""; display: inline-block; width: 8px; height: 8px; border-radius: 2px; background: var(--ntp-section-link); margin-right: 7px; }
    .page { position: absolute; left: 0; right: 0; top: 118px; bottom: 0; overflow: hidden; background: var(--ntp-background); }
    .search { width: 560px; height: 48px; margin: 82px auto 34px; border-radius: 999px; border: 1px solid var(--tab-background-separator); background: var(--ntp-section); box-shadow: 0 10px 28px rgba(0, 0, 0, .3); color: var(--ntp-section-text); display: flex; align-items: center; padding: 0 22px; font-size: 15px; }
    .ntp-mark { position: absolute; right: 132px; top: 176px; width: 360px; height: 360px; display: grid; place-items: center; }
    .ntp-mark svg { width: 62%; height: auto; }
    .tiles { display: grid; grid-template-columns: repeat(4, 104px); gap: 18px; justify-content: center; }
    .tile { height: 92px; border: 1px solid var(--tab-background-separator); background: var(--ntp-section); border-radius: 8px; padding: 14px; box-shadow: 0 10px 22px rgba(0, 0, 0, .3); }
    .tile-icon { width: 28px; height: 28px; border-radius: 7px; background: var(--control-background); margin-bottom: 14px; }
    .tile-line { height: 8px; border-radius: 4px; background: var(--tab-background-separator); }
    .side-panel { position: absolute; left: 72px; top: 176px; width: 310px; }
    .side-title { font-size: 42px; line-height: 1; margin: 0 0 14px; color: var(--ntp-text); font-weight: 780; }
    .side-copy { margin: 0; color: var(--ntp-section-text); font-size: 16px; line-height: 1.45; }
    .incognito .tabs { background: var(--frame-incognito); }
    .incognito .tab:not(.active) { background: var(--background-tab-incognito); color: var(--tab-background-text-incognito); }
  </style>
</head>
<body>${body}</body>
</html>`

const swatches = (colors, size = 38) =>
  colors
    .map(color => `<span class="swatch" style="width:${size}px;height:${size}px;background:${color}"></span>`)
    .join('')

const tile = index => {
  const colors = ['var(--tab-line)', 'var(--ntp-link)', 'var(--ntp-section-link)']

  return `<div class="tile"><div class="tile-icon" style="background:${colors[index % colors.length]}"></div><div class="tile-line"></div></div>`
}

const chromeTop = (isIncognito = false) => `<div class="chrome-bar">
    <div class="tabs">
      <div class="tab active">${isIncognito ? 'New Incognito Tab' : 'Santi020k Theme'}</div>
      <div class="tab">VS Code Marketplace</div>
      <div class="tab">GitHub</div>
    </div>
    <div class="toolbar">
      <svg viewBox="0 0 24 24"><path d="M20 12H4m8-8-8 8 8 8"/></svg>
      <svg viewBox="0 0 24 24"><path d="M4 12h16m-8-8 8 8-8 8"/></svg>
      <svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2-5l2 2m0-6v6h-6"/></svg>
      <div class="omnibox">theme.santi020k.com/chrome/</div>
      <svg viewBox="0 0 24 24"><path d="m12 3 3 6 6.5 1-4.8 4.6 1.2 6.4-5.9-3.1L6.1 21l1.2-6.4L2.5 10 9 9Z"/></svg>
    </div>
  </div>`

const promoTile = () => `<main class="asset">
  <div class="subtle-grid"></div>
  <section style="position:absolute;left:34px;top:34px;width:250px">
    <div class="kicker" style="font-size:12px;margin-bottom:18px">Dark Chrome Theme</div>
    <div class="brand" style="font-size:46px;color:var(--ntp-text)">Santi020k</div>
    <p class="copy" style="font-size:15px;margin:16px 0 24px">Charcoal tabs with a soft violet accent.</p>
    <div class="swatches">
      ${swatches(['var(--ntp-background)', 'var(--frame)', 'var(--toolbar)', 'var(--tab-text)', 'var(--ntp-text)'])}
    </div>
  </section>
  <div class="ntp-mark" style="right:24px;top:58px;width:112px;height:112px">${mark}</div>
</main>`

const marqueeBanner = () => `<main class="asset">
  <div class="subtle-grid"></div>
  <section style="position:absolute;left:82px;top:82px;width:470px">
    <div class="kicker" style="font-size:16px;margin-bottom:24px">Dark Chrome Theme</div>
    <div class="brand" style="font-size:94px;color:var(--ntp-text)">Santi020k</div>
    <p class="copy" style="font-size:24px;margin:28px 0 38px">A deep browser frame tuned to the Santi020k palette.</p>
    <div class="swatches" style="gap:14px">
      ${swatches(['var(--ntp-background)', 'var(--frame)', 'var(--toolbar)', 'var(--tab-line)', 'var(--tab-text)', 'var(--ntp-text)'], 54)}
    </div>
  </section>
  <div class="chrome" style="right:72px;top:92px;width:650px;height:376px;border-radius:10px">
    ${chromeTop()}
    <div class="page">
      <div class="side-panel" style="left:48px;top:62px;width:220px">
        <h1 class="side-title" style="font-size:31px">Charcoal tabs</h1>
        <p class="side-copy" style="font-size:14px">A violet title marks the active tab.</p>
      </div>
      <div class="ntp-mark" style="right:56px;top:56px;width:190px;height:190px">${mark}</div>
    </div>
  </div>
</main>`

const browserScreenshot = ({ mode }) => {
  const isIncognito = mode === 'incognito'

  return `<main class="asset ${isIncognito ? 'incognito' : ''}">
  <div class="chrome" style="inset:0;border:0;box-shadow:none;border-radius:0">
    ${chromeTop(isIncognito)}
    ${mode === 'ntp' ? '' : '<div class="bookmark-row"><span class="bookmark">Docs</span><span class="bookmark">Marketplace</span><span class="bookmark">Santi020k</span><span class="bookmark">Design</span></div>'}
    <div class="page" style="top:${mode === 'ntp' ? '88px' : '118px'}">
      <div class="subtle-grid"></div>
      <div class="side-panel">
        <h1 class="side-title">${isIncognito ? 'Private, polished.' : 'Santi020k Dark'}</h1>
        <p class="side-copy">${isIncognito ? 'Incognito deepens the frame while keeping text crisp and readable.' : 'A charcoal frame with a violet title on the active tab.'}</p>
      </div>
      <div class="search">theme.santi020k.com/chrome/</div>
      <div class="ntp-mark">${mark}</div>
      <div class="tiles" style="grid-template-columns:repeat(3, 104px);margin-top:320px;transform:translateX(-72px)">${Array.from({ length: 3 }, (_, i) => tile(i)).join('')}</div>
    </div>
  </div>
</main>`
}

const pages = [
  { name: 'promo-tile.png', width: 440, height: 280, body: promoTile() },
  { name: 'marquee-banner.png', width: 1400, height: 560, body: marqueeBanner() },
  { name: 'screenshot-main.png', width: 1280, height: 800, body: browserScreenshot({ mode: 'main' }) },
  { name: 'screenshot-ntp.png', width: 1280, height: 800, body: browserScreenshot({ mode: 'ntp' }) },
  { name: 'screenshot-incognito.png', width: 1280, height: 800, body: browserScreenshot({ mode: 'incognito' }) }
]

mkdirSync(outDir, { recursive: true })

rmSync(tmpDir, { recursive: true, force: true })

mkdirSync(tmpDir, { recursive: true })

for (const page of pages) {
  const htmlPath = join(tmpDir, `${page.name}.html`)
  const outPath = join(outDir, page.name)

  writeFileSync(htmlPath, html(page), 'utf8')

  const result = spawnSync(
    chromeBin,
    [
      '--headless=new',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--hide-scrollbars',
      '--disable-background-networking',
      '--no-first-run',
      `--window-size=${page.width},${page.height}`,
      `--screenshot=${outPath}`,
      pathToFileURL(htmlPath).href
    ],
    { stdio: 'inherit' }
  )

  if (result.status !== 0) {
    if (result.error) throw result.error

    throw new Error(`Failed to render ${page.name}`)
  }

  console.log(`Generated store/assets/${page.name}`)
}
