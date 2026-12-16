/**
 * Loads projects from content/projects.
 *
 * Every folder in content/projects whose name is a valid slug (lowercase
 * letters, numbers and dashes, e.g. "my-game") is one project. The folder holds
 * a project.json file plus the project's images. Folders starting with "_"
 * (like _template) are ignored.
 *
 * Projects marked "featured": true hang framed on the wall (the exhibition).
 * The rest are listed in the archive below it, where a cover image is
 * optional. If no project is featured, every project with a cover hangs.
 *
 * A project with broken JSON or missing fields is skipped with a warning
 * instead of taking the whole site down.
 */
const fs = require('fs/promises')
const path = require('path')
const config = require('../config')
const { isSafeUrl, linkLabel } = require('../utils/url')
const imageService = require('./imageService')

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const FRAMES = ['black', 'oak', 'white']

let cached = null

// In development projects are reloaded on every request: say each problem once.
const warned = new Set()
function warn(message) {
  if (warned.has(message)) return
  warned.add(message)
  console.warn(`[projects] ${message}`)
}

/* ---------- Public API ---------- */

/** All published projects: the wall first, then the archive. */
function getProjects() {
  if (!config.isProduction) return loadProjects()
  cached ??= loadProjects().catch((err) => {
    cached = null
    throw err
  })
  return cached
}

/** One project plus its neighbours in the gallery, or null if it does not exist. */
async function getProject(slug) {
  const projects = await getProjects()
  const index = projects.findIndex((project) => project.slug === slug)
  if (index === -1) return null

  return {
    project: projects[index],
    previous: projects[index - 1] || null,
    following: projects[index + 1] || null,
    total: projects.length,
  }
}

/** Unique categories across projects, alphabetical: [{ key, label, count }]. */
function getCategories(projects) {
  const byKey = new Map()
  for (const project of projects) {
    const category = byKey.get(project.categoryKey)
    if (category) category.count += 1
    else byKey.set(project.categoryKey, { key: project.categoryKey, label: project.category, count: 1 })
  }
  return [...byKey.values()].sort((a, b) => a.label.localeCompare(b.label))
}

/** Earliest and latest year across projects, e.g. { from: 2023, to: 2026 }, or null. */
function getYearRange(projects) {
  const years = projects.flatMap((project) => (project.year.match(/\d{4}/g) || []).map(Number))
  if (!years.length) return null
  return { from: Math.min(...years), to: Math.max(...years) }
}

/* ---------- Loading ---------- */

async function loadProjects() {
  let entries
  try {
    entries = await fs.readdir(config.paths.projects, { withFileTypes: true })
  } catch (err) {
    if (err.code === 'ENOENT') return []
    throw err
  }

  const slugs = entries
    .filter((entry) => entry.isDirectory() && SLUG_PATTERN.test(entry.name))
    .map((entry) => entry.name)

  const loaded = await Promise.all(slugs.map(readProject))
  const published = loaded.filter((project) => project && !project.draft)

  // Nothing marked as featured yet: hang everything that has a picture.
  const anyFeatured = published.some((project) => project.featured)
  const onWall = (project) => Boolean(project.cover) && (project.featured || !anyFeatured)

  for (const project of published) {
    if (project.featured && !project.cover) {
      warn(`"${project.slug}" is featured but has no cover image, so it is listed in the archive`)
    }
  }

  const wall = published.filter(onWall).sort(compareProjects)
  const archive = published.filter((project) => !onWall(project)).sort(compareProjects)

  return [
    ...wall.map((project, index) => ({
      ...project,
      featured: true,
      frame: project.frame || FRAMES[index % FRAMES.length],
    })),
    ...archive.map((project) => ({ ...project, featured: false })),
  ].map((project, index) => ({ ...project, number: String(index + 1).padStart(2, '0') }))
}

async function readProject(slug) {
  const file = path.join(config.paths.projects, slug, 'project.json')
  try {
    const data = JSON.parse(await fs.readFile(file, 'utf8'))
    return await withMedia(await withImages(normalizeProject(slug, data)))
  } catch (err) {
    const reason = err.code === 'ENOENT' ? 'no project.json found' : err.message
    warn(`Skipping "${slug}": ${reason}`)
    return null
  }
}

/* ---------- Validation & clean-up ---------- */

function normalizeProject(slug, data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('project.json must contain an object { ... }')
  }

  const title = text(data.title)
  if (!title) throw new Error('"title" is required')

  const coverSrc = data.cover && text(data.cover.src)

  const category = text(data.category) || 'Övrigt'

  return {
    slug,
    url: `/projects/${slug}`,
    title,
    year: text(data.year),
    category,
    categoryKey: slugify(category),
    summary: text(data.summary),
    role: text(data.role),
    team: text(data.team),
    duration: text(data.duration),
    tools: textList(data.tools),
    description: paragraphs(data.description),
    // The case study: what the problem was, what you did, and what came of it.
    challenge: paragraphs(data.challenge),
    contributions: textList(data.contributions),
    outcome: paragraphs(data.outcome),
    metrics: list(data.metrics)
      .filter((metric) => metric && text(metric.value) && text(metric.label))
      .map((metric) => ({ value: text(metric.value), label: text(metric.label) })),
    // File names for now; withImages() swaps in what the page needs (sizes, srcset).
    cover: coverSrc ? { file: coverSrc, alt: text(data.cover.alt) } : null,
    images: list(data.images)
      .filter((image) => image && text(image.src))
      .map((image) => ({
        file: text(image.src),
        alt: text(image.alt),
        caption: text(image.caption),
        // A diagram or overview that needs room: spans the whole row.
        wide: image.wide === true,
      })),
    links: list(data.links)
      .filter((link) => link && isSafeUrl(link.url))
      .map((link) => ({ label: text(link.label) || linkLabel(link.url), url: link.url })),
    // The working project, playable in its frame: a site that runs somewhere
    // ("live"), or a built copy in the project folder ("demo"). Checked in withMedia().
    live: webAddress(data.live),
    demo: text(data.demo) ? { folder: text(data.demo) } : null,
    // A short silent film that loops in the frame instead of the still cover.
    video: text(data.video) ? { file: text(data.video) } : null,
    frame: FRAMES.includes(data.frame) ? data.frame : null,
    order: Number.isFinite(data.order) ? data.order : Infinity,
    featured: data.featured === true,
    draft: data.draft === true,
  }
}

/** Looks up the cover and detail images; a missing file is left out with a warning. */
async function withImages(project) {
  const find = async ({ file, alt, ...rest }, what) => {
    const image = await imageService.describe(project.slug, file, alt)
    if (!image) warn(`"${project.slug}": ${what} "${file}" not found, showing the project without it`)
    return image && { ...image, ...rest }
  }

  const [cover, ...images] = await Promise.all([
    project.cover && find(project.cover, 'cover image'),
    ...project.images.map((image) => find(image, 'image')),
  ])
  return { ...project, cover: cover || null, images: images.filter(Boolean) }
}

/**
 * Checks the demo folder and the film, and settles what the frame can run
 * ("stage"): the demo in the project folder if there is one, else the live site.
 */
async function withMedia(project) {
  const folder = path.join(config.paths.projects, project.slug)
  let { demo, video } = project

  if (demo) {
    const dir = path.resolve(folder, demo.folder)
    const inside = dir.startsWith(folder + path.sep) && !path.relative(folder, dir).split(path.sep).some((part) => part.startsWith('.'))
    if (inside && (await isFile(path.join(dir, 'index.html')))) {
      demo = { dir, url: `/demos/${project.slug}/` }
    } else {
      warn(`"${project.slug}": demo folder "${demo.folder}" has no index.html, so there is nothing to start`)
      demo = null
    }
  }

  if (video) {
    const type = VIDEO_TYPES[path.extname(video.file).toLowerCase()]
    const file = path.resolve(folder, video.file)
    if (type && file.startsWith(folder + path.sep) && (await isFile(file))) {
      video = { src: `/media/projects/${project.slug}/${video.file.split('/').map(encodeURIComponent).join('/')}`, type }
    } else {
      warn(`"${project.slug}": video "${video.file}" not found (use an .mp4 or .webm file), showing the cover instead`)
      video = null
    }
  }

  const stage = demo
    ? { url: demo.url, kind: 'demo' }
    : project.live
      ? { url: project.live, kind: 'live' }
      : null

  return { ...project, demo, video, stage }
}

const VIDEO_TYPES = { '.mp4': 'video/mp4', '.webm': 'video/webm' }

const isFile = (file) => fs.stat(file).then((stat) => stat.isFile(), () => false)

/** An http(s) address, or '' for anything else. */
function webAddress(value) {
  const url = text(value)
  return /^https?:\/\//i.test(url) && isSafeUrl(url) ? url : ''
}

/** Every site a live project runs on, e.g. ["https://direkthem.onrender.com"]: the pages may frame them. */
async function getLiveOrigins() {
  const projects = await getProjects()
  return [...new Set(projects.filter((project) => project.live).map((project) => new URL(project.live).origin))]
}

/** Lowest "order" first; then newest year; then title A–Z. */
function compareProjects(a, b) {
  if (a.order !== b.order) return a.order < b.order ? -1 : 1
  if (a.year !== b.year) return b.year.localeCompare(a.year)
  return a.title.localeCompare(b.title)
}

function text(value) {
  if (typeof value === 'number') return String(value)
  return typeof value === 'string' ? value.trim() : ''
}

function list(value) {
  return Array.isArray(value) ? value : []
}

function textList(value) {
  return list(value).map(text).filter(Boolean)
}

/** Accepts an array of paragraphs, or one string with blank lines between paragraphs. */
function paragraphs(value) {
  if (typeof value === 'string') return value.split(/\n\s*\n/).map(text).filter(Boolean)
  return textList(value)
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

module.exports = { getProjects, getProject, getCategories, getYearRange, getLiveOrigins, slugify }
