/**
 * Serves fingerprinted asset URLs (see services/assetService.js).
 *
 * The fingerprint changes whenever the content does, so these responses can be
 * cached for a year: a returning visitor downloads nothing but the page itself.
 * Anything else falls through to express.static.
 */
const { findAsset } = require('../services/assetService')

const ONE_YEAR = 'public, max-age=31536000, immutable'

function assets(req, res, next) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next()

  const asset = findAsset(req.path)
  if (!asset) return next()

  res.set('Cache-Control', asset.current ? ONE_YEAR : 'no-cache')

  if (asset.body !== undefined) {
    res.type('css').send(asset.body)
    return
  }
  res.sendFile(asset.file, { cacheControl: false }, (err) => {
    if (err && !res.headersSent) next(err)
  })
}

module.exports = assets
