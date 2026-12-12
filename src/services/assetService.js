/**
 * Fingerprinted asset URLs, so browsers can keep CSS, JavaScript and fonts for a year.
 *
 *   assetUrl('/js/theme.js')   → '/js/theme.5d41402abc.js'
 *   assetUrl(STYLESHEET)       → '/css/styles.7d793037a0.css'
 *
 * The fingerprint is a hash of the file's content: change the file and its URL
 * changes, so visitors get the new version straight away and never a stale one.
 *
 * STYLESHEET is not a file on disk: it is public/css/main.css with every
 * @import inlined and the comments stripped. The browser gets the whole design
 * in one request, instead of fetching main.css and only then 19 more files.
 *
 * In production everything is read once. In development each file is checked
 * for changes when it is used, so edits show up on reload.
 */
const crypto = require('crypto')
const fs = require('fs')
const path = require('path')

const config = require('../config')

const STYLESHEET = '/css/styles.css'
const STYLESHEET_ENTRY = path.join(config.paths.public, 'css', 'main.css')

const IMPORT = /@import\s+url\(\s*["']?([^"')]+?)["']?\s*\)\s*;/g
const COMMENT = /\/\*[\s\S]*?\*\//g
const LOCAL_URL = /url\(\s*(["']?)(\/(?!\/)[^"')?#]+)\1\s*\)/g
const FINGERPRINTED = /^(.+)\.([0-9a-f]{10})(\.[a-z0-9]+)$/

const hashOf = (content) => crypto.createHash('sha256').update(content).digest('hex').slice(0, 10)

const withHash = (urlPath, hash) => {
  const ext = path.extname(urlPath)
  return `${urlPath.slice(0, -ext.length)}.${hash}${ext}`
}

const modifiedAt = (file) => {
  try {
    return fs.statSync(file).mtimeMs
  } catch {
    return -1
  }
}

/** The file in public/ that a URL path points to, or null (never outside public/, never a dotfile). */
function publicFile(urlPath) {
  if (urlPath.split(/[\\/]/).some((part) => part.startsWith('.'))) return null
  const file = path.join(config.paths.public, urlPath)
  const relative = path.relative(config.paths.public, file)
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) return null
  try {
    return fs.statSync(file).isFile() ? file : null
  } catch {
    return null
  }
}

/* ---------- Plain files ---------- */

const files = new Map() // url path → { file, hash, mtimeMs }

function fileAsset(urlPath) {
  const cached = files.get(urlPath)
  if (cached && (config.isProduction || modifiedAt(cached.file) === cached.mtimeMs)) return cached

  const file = publicFile(urlPath)
  if (!file) return null
  const asset = { file, hash: hashOf(fs.readFileSync(file)), mtimeMs: modifiedAt(file) }
  files.set(urlPath, asset)
  return asset
}

/* ---------- The stylesheet bundle ---------- */

let stylesheet = null // { body, hash, sources: [{ file, mtimeMs }] }

function buildStylesheet() {
  const sources = new Set()

  function inline(file) {
    if (sources.has(file)) return ''
    sources.add(file)
    return fs
      .readFileSync(file, 'utf8')
      .replace(COMMENT, '')
      .replace(IMPORT, (match, target) =>
        inline(target.startsWith('/') ? path.join(config.paths.public, target) : path.resolve(path.dirname(file), target)),
      )
  }

  const body = inline(STYLESHEET_ENTRY)
    // Fonts and images used by the CSS get fingerprinted URLs too.
    .replace(LOCAL_URL, (match, quote, urlPath) => {
      const asset = fileAsset(urlPath)
      if (!asset) return match
      sources.add(asset.file)
      return `url(${quote}${withHash(urlPath, asset.hash)}${quote})`
    })
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n')

  return {
    body,
    hash: hashOf(body),
    sources: [...sources].map((file) => ({ file, mtimeMs: modifiedAt(file) })),
  }
}

function getStylesheet() {
  const stale =
    !stylesheet ||
    (!config.isProduction && stylesheet.sources.some(({ file, mtimeMs }) => modifiedAt(file) !== mtimeMs))
  if (stale) stylesheet = buildStylesheet()
  return stylesheet
}

/* ---------- Public API ---------- */

/** The cache-busting URL for a file in public/ (or for STYLESHEET). Unknown paths are returned as they are. */
function assetUrl(urlPath) {
  const asset = urlPath === STYLESHEET ? getStylesheet() : fileAsset(urlPath)
  return asset ? withHash(urlPath, asset.hash) : urlPath
}

/**
 * Looks up a fingerprinted request path such as /js/theme.5d41402abc.js.
 * Returns { hash, current, body | file }, or null if it is not an asset URL.
 * `current` is false for an old fingerprint (a page cached before a deploy):
 * the latest version is still served, just without the long cache lifetime.
 */
function findAsset(requestPath) {
  const match = FINGERPRINTED.exec(requestPath)
  if (!match) return null

  const [, base, hash, ext] = match
  const urlPath = base + ext
  if (urlPath === STYLESHEET) {
    const { body, hash: latest } = getStylesheet()
    return { body, current: hash === latest }
  }

  const asset = fileAsset(urlPath)
  return asset && { file: asset.file, current: hash === asset.hash }
}

module.exports = { STYLESHEET, assetUrl, findAsset }
