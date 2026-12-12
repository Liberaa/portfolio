/**
 * POST /theme: switches between light and dark.
 *
 * With JavaScript, public/js/theme.js switches instantly and never calls this.
 * Without JavaScript the toggle is a normal form button, so it still works:
 * the server stores the choice and sends the visitor back where they were.
 */
const config = require('../config')
const { THEMES, COOKIE_NAME, ONE_YEAR, getTheme } = require('../utils/theme')

/** Only redirect back to a page on this site. */
function backUrl(req) {
  try {
    const referer = new URL(req.get('Referer'))
    if (referer.host === req.get('host')) return referer.pathname + referer.search
  } catch {
    // Missing or invalid Referer: fall through.
  }
  return '/'
}

function set(req, res) {
  const requested = req.body?.theme
  const theme = THEMES.includes(requested) ? requested : getTheme(req) === 'dark' ? 'light' : 'dark'

  res.cookie(COOKIE_NAME, theme, {
    maxAge: ONE_YEAR,
    sameSite: 'lax',
    secure: config.isProduction,
  })
  res.redirect(303, backUrl(req))
}

module.exports = { set }
