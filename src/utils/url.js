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

/** "https://www.github.com/name/" → "github.com/name" */
function displayUrl(url) {
  return url.replace(/^https?:\/\/(www\.)?/i, '').replace(/^mailto:/i, '').replace(/\/$/, '')
}

module.exports = { isSafeUrl, isExternal, linkAttrs, newTabMark, displayUrl }
