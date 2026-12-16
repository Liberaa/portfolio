/**
 * Serves the resized copies of project images:
 *   /media/projects/<slug>/<image file>/<width>.<hash>.webp
 * Each copy is made the first time it is asked for (see imageService).
 */
const config = require('../config')
const imageService = require('../services/imageService')

const COPY_PATH = /^\/([a-z0-9]+(?:-[a-z0-9]+)*)\/(.+)\/(\d{2,4})\.([0-9a-f]{10})\.webp$/

async function imageCopies(req, res, next) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next()
  const match = COPY_PATH.exec(req.path)
  if (!match) return next()

  const [, slug, encodedFile, width, hash] = match
  let file
  try {
    file = decodeURIComponent(encodedFile)
  } catch {
    return next()
  }

  try {
    const copy = await imageService.copy(slug, file, Number(width))
    if (!copy) return next()

    // The URL changes whenever the image does, so browsers may keep it for good.
    // An old URL (the image has been replaced since) gets the new picture, re-checked every time.
    const lasting = config.isProduction && copy.hash === hash
    res.set('Cache-Control', lasting ? 'public, max-age=31536000, immutable' : 'no-cache')
    res.sendFile(copy.file, { cacheControl: false, dotfiles: 'allow' }, (err) => {
      if (err && !res.headersSent) next(err)
    })
  } catch (err) {
    next(err)
  }
}

module.exports = imageCopies
