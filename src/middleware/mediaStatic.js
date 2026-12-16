/**
 * Serves project images and films from content/projects, but only those:
 * project.json and anything else in those folders stays private.
 */
const express = require('express')

const MEDIA_FILE = /\.(avif|gif|jpe?g|png|svg|webp|mp4|webm)$/i

function mediaStatic(directory, options = {}) {
  const serve = express.static(directory, {
    ...options,
    index: false,
    redirect: false,
    dotfiles: 'ignore',
  })

  return (req, res, next) => (MEDIA_FILE.test(req.path) ? serve(req, res, next) : next())
}

module.exports = mediaStatic
