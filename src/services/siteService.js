/**
 * Reads the site-wide content:
 *   content/site.json   your name, intro, availability, CV and contact links
 *   content/about.json  the About page: bio, experience, education, skills, quotes
 *
 * In development the files are re-read on every request so edits show on refresh.
 */
const fs = require('fs')
const path = require('path')
const config = require('../config')
const { isSafeUrl, isExternal } = require('../utils/url')

const SITE_DEFAULTS = {
  name: 'Portfölj',
  fullName: '',
  areas: '',
  education: '',
  studying: '',
  stack: [],
  highlights: [],
  role: '',
  intro: '',
  description: '',
  url: '',
  location: '',
  availability: '',
  cv: '',
  email: '',
  social: [],
  portrait: null,
}

const cache = new Map()
const warned = new Set()

function warnOnce(message) {
  if (warned.has(message)) return
  warned.add(message)
  console.warn(message)
}

/** Reads and cleans a JSON file; cached in production. */
function load(file, clean) {
  if (config.isProduction && cache.has(file)) return cache.get(file)
  let data = {}
  try {
    data = JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (err) {
    // site.json is required; about.json is optional.
    if (err.code !== 'ENOENT' || file === config.paths.siteFile) throw err
  }
  const value = clean(data && typeof data === 'object' ? data : {})
  cache.set(file, value)
  return value
}

/* ---------- Small cleaners ---------- */

const text = (value) => (typeof value === 'number' ? String(value) : typeof value === 'string' ? value.trim() : '')
const list = (value) => (Array.isArray(value) ? value : [])
const textList = (value) => list(value).map(text).filter(Boolean)
const paragraphs = (value) =>
  typeof value === 'string' ? value.split(/\n\s*\n/).map(text).filter(Boolean) : textList(value)

/** "https://lukas.se/" → "https://lukas.se"; anything that is not http(s) → "" */
function siteUrl(value) {
  const url = text(value).replace(/\/+$/, '')
  return /^https?:\/\/[^/]+/i.test(url) ? url : ''
}

/** The CV link: a file in public/ (e.g. "/files/cv.pdf") or a link to another site. */
function cvLink(value) {
  const cv = text(value)
  if (!cv) return ''
  if (isExternal(cv)) return isSafeUrl(cv) ? cv : ''
  if (cv.startsWith('/') && !cv.startsWith('//')) {
    if (fs.existsSync(path.join(config.paths.public, cv))) return cv
    warnOnce(`[site] "cv" in site.json points to ${cv}, but public${cv} does not exist. The CV button is hidden.`)
  }
  return ''
}

/* ---------- Public API ---------- */

function getSite() {
  return load(config.paths.siteFile, (data) => ({
    ...SITE_DEFAULTS,
    ...data,
    url: siteUrl(data.url),
    // The short name is the brand; the full name goes in the footer and search results
    fullName: text(data.fullName) || text(data.name) || SITE_DEFAULTS.name,
    areas: text(data.areas),
    education: text(data.education),
    studying: text(data.studying),
    // The tools you build with, in groups: [{ label, items }]
    stack: list(data.stack)
      .filter((group) => group && text(group.label) && textList(group.items).length)
      .map((group) => ({ label: text(group.label), items: textList(group.items) })),
    // Skills shown with the work that proves them: [{ project, title, text, tools }]
    highlights: list(data.highlights)
      .filter((item) => item && text(item.project) && text(item.title))
      .map((item) => ({
        project: text(item.project),
        title: text(item.title),
        text: text(item.text),
        tools: textList(item.tools),
      })),
    location: text(data.location),
    availability: text(data.availability),
    cv: cvLink(data.cv),
    social: list(data.social).filter((link) => link && link.label && isSafeUrl(link.url)),
  }))
}

/** Timeline entries: { period, title, place, text, tools, project } */
const entries = (value) =>
  list(value)
    .filter((entry) => entry && text(entry.title))
    .map((entry) => ({
      period: text(entry.period),
      title: text(entry.title),
      place: text(entry.place),
      text: text(entry.text),
      tools: textList(entry.tools),
      project: text(entry.project),
    }))

function getAbout() {
  return load(config.paths.aboutFile, (data) => ({
    bio: paragraphs(data.bio),
    // Short facts beside the bio: [{ label, value }]
    glance: list(data.glance)
      .filter((item) => item && text(item.label) && text(item.value))
      .map((item) => ({ label: text(item.label), value: text(item.value) })),
    // How you work, each habit backed by the projects that show it: [{ title, text, projects }]
    approach: list(data.approach)
      .filter((item) => item && text(item.title))
      .map((item) => ({ title: text(item.title), text: text(item.text), projects: textList(item.projects) })),
    experience: entries(data.experience),
    education: entries(data.education),
    skills: list(data.skills)
      .filter((group) => group && textList(group.items).length)
      .map((group) => ({ group: text(group.group), items: textList(group.items) })),
    testimonials: list(data.testimonials)
      .filter((quote) => quote && text(quote.quote))
      .map((quote) => ({ quote: text(quote.quote), name: text(quote.name), role: text(quote.role) })),
  }))
}

module.exports = { getSite, getAbout }
