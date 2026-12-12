/**
 * Makes the share images: the picture LinkedIn, Teams, Slack, Messenger and
 * email apps show when someone pastes a link to the portfolio.
 *
 *   npm run share-images
 *
 * It starts the site on a free port, photographs /share-card and one card per
 * project with a cover image using your own browser (Chrome or Edge, run
 * headless), and saves the PNGs in public/images/share/. Projects without a
 * cover share the site's card. Run it again after changing your name, role or
 * projects, and commit the images.
 *
 * Uses Google Chrome or Microsoft Edge. For another Chromium-based browser,
 * set CHROME_PATH to its program file.
 */
process.env.NODE_ENV = 'development' // the share-card pages only exist while developing

const { execFile } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

const app = require('../src/app')
const config = require('../src/config')
const { getProjects } = require('../src/services/projectService')

const OUT_DIR = path.join(config.paths.public, 'images', 'share')
const WIDTH = 1200
const HEIGHT = 630

const BROWSERS = [
  process.env.CHROME_PATH,
  // Windows
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  path.join(process.env.LOCALAPPDATA || '', 'Google/Chrome/Application/chrome.exe'),
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  // macOS
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  // Linux
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/microsoft-edge',
]

const findBrowser = () => BROWSERS.find((file) => file && fs.existsSync(file))

function screenshot(browser, profile, url, file) {
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    `--window-size=${WIDTH},${HEIGHT}`,
    '--virtual-time-budget=4000', // let fonts and images finish loading
    `--user-data-dir=${profile}`, // never touch (or wait for) your own browser profile
    `--screenshot=${file}`,
    url,
  ]
  return new Promise((resolve, reject) => {
    execFile(browser, args, { timeout: 60_000 }, (err) => (err ? reject(err) : resolve()))
  })
}

async function main() {
  const browser = findBrowser()
  if (!browser) {
    console.error('Could not find Chrome or Edge. Set CHROME_PATH to your browser, for example:')
    console.error('  CHROME_PATH="/path/to/chrome" npm run share-images')
    process.exitCode = 1
    return
  }

  // A project without a cover image shares the site's card instead.
  const projects = (await getProjects()).filter((project) => project.cover)
  const cards = [{ name: 'site', path: '/share-card' }, ...projects.map((p) => ({ name: p.slug, path: `/share-card/${p.slug}` }))]

  fs.mkdirSync(OUT_DIR, { recursive: true })
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'share-images-'))
  const server = app.listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  const base = `http://127.0.0.1:${server.address().port}`

  try {
    for (const card of cards) {
      const file = path.join(OUT_DIR, `${card.name}.png`)
      await screenshot(browser, profile, base + card.path, file)
      console.log(`  ✓ ${path.relative(config.paths.root, file)}`)
    }

    // Remove cards of projects that no longer exist or lost their cover.
    const keep = new Set(cards.map((card) => `${card.name}.png`))
    for (const file of fs.readdirSync(OUT_DIR)) {
      if (file.endsWith('.png') && !keep.has(file)) {
        fs.rmSync(path.join(OUT_DIR, file))
        console.log(`  – removed ${file}`)
      }
    }
    console.log(`Done: ${cards.length} share images in public/images/share/`)
  } finally {
    server.close()
    fs.rmSync(profile, { recursive: true, force: true })
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
