/**
 * Light / dark theme preference, stored in a cookie so the server can render
 * the right theme straight away (no white flash before JavaScript runs).
 * No cookie means "follow the visitor's system setting".
 */
const THEMES = ['light', 'dark']
const COOKIE_NAME = 'theme'
const ONE_YEAR = 365 * 24 * 60 * 60 * 1000

function readCookie(req, name) {
  const header = req.headers.cookie || ''
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key !== name) continue
    try {
      return decodeURIComponent(rest.join('='))
    } catch {
      return null
    }
  }
  return null
}

/** "light", "dark", or "" when the visitor has not chosen. */
function getTheme(req) {
  const value = readCookie(req, COOKIE_NAME)
  return THEMES.includes(value) ? value : ''
}

module.exports = { THEMES, COOKIE_NAME, ONE_YEAR, getTheme }
