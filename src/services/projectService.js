/**
 * Loads projects from content/projects.
 *
 * Every folder in content/projects whose name is a valid slug (lowercase
 * letters, numbers and dashes, e.g. "my-game") is one project. The folder holds
 * a project.json file plus the project's images. Folders starting with "_"
 * (like _template) are ignored.
 *
 * A project with broken JSON or missing fields is skipped with a warning
 * instead of taking the whole site down.
 */
const fs = require('fs/promises')
const path = require('path')
const config = require('../config')
const { isSafeUrl } = require('../utils/url')

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const FRAMES = ['black', 'oak', 'white']

let cached = null

/* ---------- Public API ---------- */

/** All published projects, in gallery order. */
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

  return loaded
    .filter((project) => project && !project.draft)
    .sort(compareProjects)
    .map((project, index) => ({
      ...project,
      number: String(index + 1).padStart(2, '0'),
      frame: project.frame || FRAMES[index % FRAMES.length],
    }))
}

async function readProject(slug) {
  const file = path.join(config.paths.projects, slug, 'project.json')
  try {
    const data = JSON.parse(await fs.readFile(file, 'utf8'))
    return normalizeProject(slug, data)
  } catch (err) {
    const reason = err.code === 'ENOENT' ? 'no project.json found' : err.message
    console.warn(`[projects] Skipping "${slug}": ${reason}`)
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
  if (!coverSrc) throw new Error('"cover.src" is required (an image file in the project folder)')

  const media = (file) => `/media/projects/${slug}/${encodeURI(file)}`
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
    cover: { src: media(coverSrc), alt: text(data.cover.alt) },
    images: list(data.images)
      .filter((image) => image && text(image.src))
      .map((image) => ({
        src: media(text(image.src)),
        alt: text(image.alt),
        caption: text(image.caption),
      })),
    links: list(data.links)
      .filter((link) => link && isSafeUrl(link.url))
      .map((link) => ({ label: text(link.label) || 'Besök', url: link.url })),
    frame: FRAMES.includes(data.frame) ? data.frame : null,
    order: Number.isFinite(data.order) ? data.order : Infinity,
    draft: data.draft === true,
  }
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

module.exports = { getProjects, getProject, getCategories, getYearRange }
