// Renders the Community listing images from the real plugin UI:
//
//   1. builds the plugin in dev mode (its UI calls http://localhost:9001),
//   2. serves it with server.mjs, a mock API with a made-up workspace,
//   3. renders the demo designs (frames.html) and drives the UI through each
//      scene in harness.html, screenshotting the plugin at 2x,
//   4. lays the screenshots out as 1920x1080 slides (slides.html) and writes
//      ../thumbnail.png and ../carousel/*.png.
//
//   npm install && npm run render         # from docs/community/artwork
//
// Run `npm ci` at the repository root first: step 1 needs the plugin's own
// dependencies. Needs Google Chrome (CHROME_PATH overrides where to find it) and network
// access for Google Fonts and the getogen.com waves photo.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer-core'
import { startServer } from './server.mjs'

const here = (p) => fileURLToPath(new URL(p, import.meta.url))
const BASE = 'http://localhost:9001'
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const WAVES = 'https://getogen.com/_astro/waves/ogenwaves-7cc92534-1920.webp'

// Plugin scenes: name → what to do in the UI before the screenshot.
const SCENES = {
  connect: async () => {},
  'send-bank': async () => {},
  'send-campaign': async (ui) => {
    await click(ui, 'Campaigns')
    await ui.waitForSelector('.post-row')
  },
  result: async (ui) => {
    await click(ui, 'Send 3 frames')
    await ui.waitForFunction(() => document.body.innerText.includes('Send more'), { timeout: 30000 })
  },
  video: async (ui) => {
    await ui.waitForSelector('.post-row')
    await click(ui, 'Behind the scenes')
    await ui.waitForSelector('.post-selected')
  },
  boards: async (ui) => {
    await ui.waitForSelector('.board-row')
    await click(ui, 'Create board')
    await ui.waitForSelector('.preview')
  },
}

async function click(ui, text) {
  const find = (t) => [...document.querySelectorAll('button')].find((b) => b.innerText.includes(t) && !b.disabled)
  await ui.waitForFunction(find, { timeout: 10000 }, text)
  await ui.evaluate((t) => [...document.querySelectorAll('button')].find((b) => b.innerText.includes(t) && !b.disabled).click(), text)
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

if (!existsSync(here('../../../node_modules/esbuild'))) {
  throw new Error('The plugin build needs its dependencies: run `npm ci` at the repository root first.')
}
execFileSync(process.execPath, ['scripts/build.mjs', '--mode', 'dev'], { cwd: here('../../../'), stdio: 'inherit' })
for (const dir of ['out/frames', 'out/panels', '../carousel']) await mkdir(here(dir), { recursive: true })
if (!existsSync(here('out/waves.webp'))) {
  const res = await fetch(WAVES)
  if (!res.ok) throw new Error(`waves photo: HTTP ${res.status}`)
  await writeFile(here('out/waves.webp'), Buffer.from(await res.arrayBuffer()))
}

const server = await startServer()
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--hide-scrollbars'] })
try {
  // Demo designs, at half their Figma size.
  const page = await browser.newPage()
  await page.setViewport({ width: 1600, height: 1920, deviceScaleFactor: 0.5 })
  await page.goto(`${BASE}/frames.html`, { waitUntil: 'networkidle0' })
  await page.evaluate(() => document.fonts.ready)
  for (const id of ['ig', 'li', 'x', 'reel']) {
    await page.evaluate((id) => document.querySelectorAll('.f').forEach((f) => f.classList.toggle('on', f.id === id)), id)
    await (await page.$(`#${id}`)).screenshot({ path: here(`out/frames/${id}.png`) })
  }
  await page.close()

  for (const [name, act] of Object.entries(SCENES)) {
    const p = await browser.newPage()
    await p.setViewport({ width: 360, height: 800, deviceScaleFactor: 2 })
    await p.goto(`${BASE}/harness.html?scene=${name}`, { waitUntil: 'networkidle0' })
    const frame = await p.$('#ui')
    const ui = await frame.contentFrame()
    await ui.waitForFunction(() => !document.body.innerText.includes('Loading…'), { timeout: 10000 })
    await sleep(400)
    await act(ui)
    await sleep(700)
    await frame.screenshot({ path: here(`out/panels/${name}.png`) })
    console.log('[render] panel', name)
    await p.close()
  }

  const slides = await browser.newPage()
  await slides.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 })
  await slides.goto(`${BASE}/slides.html`, { waitUntil: 'networkidle0' })
  await slides.waitForSelector('body[data-ready]')
  for (const name of await slides.evaluate(() => window.SLIDE_NAMES)) {
    await slides.goto(`${BASE}/slides.html?slide=${name}`, { waitUntil: 'networkidle0' })
    await slides.waitForSelector('body[data-ready]')
    const path = name === 'thumbnail' ? '../thumbnail.png' : `../carousel/${name}.png`
    await slides.screenshot({ path: here(path) })
    console.log('[render] slide', path)
  }
} finally {
  await browser.close()
  server.close()
}
