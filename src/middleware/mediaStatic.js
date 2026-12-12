/**
 * Serves project images from content/projects, but only image files:
 * project.json and anything else in those folders stays private.
 */
const express = require('express')

const IMAGE_FILE = /\.(avif|gif|jpe?g|png|svg|webp)$/i

function mediaStatic(directory, options = {}) {
  const serve = express.static(directory, {
    ...options,
    index: false,
    redirect: false,
    dotfiles: 'ignore',
  })

  return (req, res, next) => (IMAGE_FILE.test(req.path) ? serve(req, res, next) : next())
}

module.exports = mediaStatic
