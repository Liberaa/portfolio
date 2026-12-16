/**
 * Responsive project images.
 *
 * Photos and screenshots in a project folder (.jpg, .png, .webp, .avif, .tiff)
 * are never sent as they are. The server makes WebP copies at a few widths,
 * keeps them in .cache/images, and the pages list them in srcset, so a phone
 * downloads a small file and a large screen a sharp one. Drop in full-size
 * originals: nothing wider than 2400 px is ever sent.
 *
 * SVG and GIF are sent unchanged (SVG is already sharp at any size, and
 * resizing would stop a GIF from moving).
 *
 * A copy's URL holds the image's content hash, so browsers keep it for a year
 * and fetch the new one as soon as the image is replaced.
 */
const crypto = require('crypto')
const fs = require('fs/promises')
const path = require('path')
const sharp = require('sharp')
const config = require('../config')

const WIDTHS = [480, 800, 1200, 1600, 2400]
const MAX_WIDTH = WIDTHS.at(-1)
// The size used where srcset is not read: share cards and old browsers.
const DEFAULT_WIDTH = 1200
const RESIZABLE = /\.(jpe?g|png|webp|avif|tiff?)$/i
const QUALITY = 80
// Images are made two at a time, so a burst of visitors can't use up the memory.
const CONCURRENT_JOBS = 2

const cacheDir = config.paths.imageCache

// Copies live on disk; libvips' own memory cache would only hold on to memory.
sharp.cache(false)

/* ---------- Facts about a source image ---------- */

const facts = new Map() // absolute path → { stamp, info }

/**
 * Size and content hash of an image file, or null if there is no such file.
 * Read once per version of the file (in production: once).
 */
async function inspect(file) {
  const known = facts.get(file)
  if (known && config.isProduction) return known.info

  let stat
  try {
    stat = await fs.stat(file)
  } catch {
    return null
  }
  if (!stat.isFile()) return null

  const stamp = `${stat.mtimeMs}:${stat.size}`
  if (known?.stamp === stamp) return known.info

  const buffer = await fs.readFile(file)
  const info = {
    hash: crypto.createHash('sha1').update(buffer).digest('hex').slice(0, 10),
    width: 0,
    height: 0,
    resizable: RESIZABLE.test(file),
  }
  try {
    const meta = await sharp(buffer).metadata()
    // A phone photo may be stored sideways with a note to turn it: use its upright size.
    const upright = meta.autoOrient || meta
    info.width = upright.width || 0
    info.height = upright.height || 0
  } catch {
    info.resizable = false // Not something sharp can read: send it as it is.
  }
  if (!info.width) info.resizable = false

  facts.set(file, { stamp, info })
  return info
}

/** The widths made of an image: the standard ones below its own width, then its own (at most 2400). */
function widthsFor(width) {
  const largest = Math.min(width, MAX_WIDTH)
  return [...WIDTHS.filter((w) => w < largest), largest]
}

/** content/projects/<slug>/<file>, or null if the name tries to leave the folder or is hidden. */
function sourcePath(slug, file) {
  const folder = path.join(config.paths.projects, slug)
  const target = path.resolve(folder, file)
  const relative = path.relative(folder, target)
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) return null
  if (relative.split(path.sep).some((part) => part.startsWith('.'))) return null
  return target
}

const encodePath = (file) => file.split('/').map(encodeURIComponent).join('/')
const originalUrl = (slug, file) => `/media/projects/${slug}/${encodePath(file)}`
const copyUrl = (slug, file, width, hash) => `${originalUrl(slug, file)}/${width}.${hash}.webp`
// Named by content, so a renamed or duplicated image reuses its copies.
const copyName = (hash, width) => `${hash}-${width}.webp`

const isFile = (file) => fs.stat(file).then((stat) => stat.isFile(), () => false)

/* ---------- For the pages ---------- */

/**
 * Everything a page needs to show an image from a project folder, or null if
 * the file does not exist:
 *   src     the 1200 px copy (or the file itself for SVG and GIF)
 *   srcset  every copy with its width, for the browser to choose from
 *   full    the largest copy, for the lightbox
 *   width, height  the image's own size, so the page keeps its space while it loads
 *   file    its name in the project folder
 */
async function describe(slug, file, alt = '') {
  const source = sourcePath(slug, file)
  const info = source && (await inspect(source))
  if (!info) return null

  const image = { file, alt, width: info.width, height: info.height }
  if (!info.resizable) {
    const src = originalUrl(slug, file)
    return { ...image, src, srcset: '', full: src }
  }

  const widths = widthsFor(info.width)
  const url = (width) => copyUrl(slug, file, width, info.hash)
  return {
    ...image,
    src: url(widths.findLast((width) => width <= DEFAULT_WIDTH) ?? widths[0]),
    srcset: widths.map((width) => `${url(width)} ${width}w`).join(', '),
    full: url(widths.at(-1)),
  }
}

/* ---------- Making the copies ---------- */

const inFlight = new Map() // output file → promise, so two visitors never make the same copy twice
const waiting = []
let running = 0

function runQueued(job) {
  return new Promise((resolve, reject) => {
    waiting.push(() =>
      job()
        .then(resolve, reject)
        .finally(() => {
          running -= 1
          startNext()
        }),
    )
    startNext()
  })
}

function startNext() {
  while (running < CONCURRENT_JOBS && waiting.length) {
    running += 1
    waiting.shift()()
  }
}

async function render(source, output, width) {
  await fs.mkdir(path.dirname(output), { recursive: true })
  // Write to a temporary name first, so nobody is ever sent half a file.
  const temporary = `${output}.${process.pid}.${crypto.randomUUID()}.tmp`
  try {
    await sharp(source, { failOn: 'none' })
      .autoOrient()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 4 })
      .toFile(temporary)
    await fs.rename(temporary, output)
  } catch (err) {
    await fs.rm(temporary, { force: true })
    throw err
  }
}

/**
 * The file of one copy, made now if needed: { file, hash }.
 * Null when there is no such image or that width is not one we make.
 */
async function copy(slug, file, width) {
  const source = sourcePath(slug, file)
  const info = source && (await inspect(source))
  if (!info?.resizable || !widthsFor(info.width).includes(width)) return null

  const output = path.join(cacheDir, copyName(info.hash, width))
  if (!(await isFile(output))) {
    if (!inFlight.has(output)) {
      const job = runQueued(() => render(source, output, width)).finally(() => inFlight.delete(output))
      inFlight.set(output, job)
    }
    await inFlight.get(output)
  }
  return { file: output, hash: info.hash }
}

/**
 * Makes every copy the projects use, ahead of the first visitor, and removes
 * copies of images that are gone. Run when the server starts in production.
 */
async function prepare(projects) {
  const wanted = new Set()
  let made = 0

  for (const project of projects) {
    for (const image of [project.cover, ...project.images]) {
      if (!image?.srcset) continue
      const source = sourcePath(project.slug, image.file)
      const info = source && (await inspect(source))
      if (!info?.resizable) continue
      for (const width of widthsFor(info.width)) {
        const name = copyName(info.hash, width)
        wanted.add(name)
        if (await isFile(path.join(cacheDir, name))) continue
        await copy(project.slug, image.file, width)
        made += 1
      }
    }
  }

  let removed = 0
  for (const name of await fs.readdir(cacheDir).catch(() => [])) {
    // Half-written files belong to a copy being made right now, unless nothing is running.
    const unused = name.endsWith('.tmp') ? inFlight.size === 0 : !wanted.has(name)
    if (!unused) continue
    await fs.rm(path.join(cacheDir, name), { force: true })
    removed += 1
  }

  return { total: wanted.size, made, removed }
}

module.exports = { describe, copy, prepare, WIDTHS }
