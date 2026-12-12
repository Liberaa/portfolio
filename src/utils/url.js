/**
 * Helpers for links that come from content files.
 */
const { html } = require('./html')

const ALLOWED_PROTOCOLS = ['http:', 'https:', 'mailto:']

/** True for site paths ("/about") and http(s)/mailto URLs. Blocks javascript: and similar. */
function isSafeUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false
  if (value.startsWith('/') && !value.startsWith('//')) return true
  try {
    return ALLOWED_PROTOCOLS.includes(new URL(value).protocol)
  } catch {
    return false
  }
}

function isExternal(url) {
  return /^https?:\/\//i.test(url)
}

/** Extra attributes so links to other sites open in a new tab safely. */
function linkAttrs(url) {
  return isExternal(url) ? html` target="_blank" rel="noopener noreferrer"` : ''
}

/** Marker shown after links that open in a new tab. */
function newTabMark(url) {
  return isExternal(url)
    ? html`<span aria-hidden="true">↗</span><span class="visually-hidden"> (öppnas i en ny flik)</span>`
    : ''
}

// Where a link goes decides its label when project.json gives none.
const KNOWN_HOSTS = [
  [/(^|\.)github\.com$/, 'GitHub'],
  [/(^|\.)gitlab\.com$|^gitlab\./, 'GitLab'],
  [/(^|\.)bitbucket\.org$/, 'Bitbucket'],
  [/(^|\.)itch\.io$/, 'itch.io'],
  [/(^|\.)codepen\.io$/, 'CodePen'],
  [/(^|\.)figma\.com$/, 'Figma'],
  [/(^|\.)behance\.net$/, 'Behance'],
  [/(^|\.)dribbble\.com$/, 'Dribbble'],
  [/(^|\.)youtube\.com$|^youtu\.be$/, 'YouTube'],
  [/(^|\.)vimeo\.com$/, 'Vimeo'],
  [/(^|\.)npmjs\.com$/, 'npm'],
  [/(^|\.)pypi\.org$/, 'PyPI'],
  [/^play\.google\.com$/, 'Google Play'],
  [/^apps\.apple\.com$/, 'App Store'],
  [/(^|\.)huggingface\.co$/, 'Hugging Face'],
  [/(^|\.)kaggle\.com$/, 'Kaggle'],
]

/** "https://gitlab.com/me/app" → "GitLab"; any other website → "Se live". */
function linkLabel(url) {
  try {
    const host = new URL(url).hostname.toLowerCase()
    const known = KNOWN_HOSTS.find(([pattern]) => pattern.test(host))
    return known ? known[1] : 'Se live'
  } catch {
    return 'Besök'
  }
}

/** "https://www.github.com/name/" → "github.com/name" */
function displayUrl(url) {
  return url.replace(/^https?:\/\/(www\.)?/i, '').replace(/^mailto:/i, '').replace(/\/$/, '')
}

module.exports = { isSafeUrl, isExternal, linkAttrs, newTabMark, displayUrl, linkLabel }
