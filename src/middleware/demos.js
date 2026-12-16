/**
 * Serves the built demos that live in project folders:
 *   /demos/<slug>/...  →  content/projects/<slug>/<"demo" folder>/...
 *
 * A demo is a whole little site of its own (its own scripts, styles, maybe
 * a game engine), so it gets its own rules instead of the portfolio's
 * strict ones. It may only be framed by the portfolio itself.
 */
const express = require('express')
const config = require('../config')
const projectService = require('../services/projectService')

const SLUG = /^\/([a-z0-9]+(?:-[a-z0-9]+)*)(\/.*)?$/
const servers = new Map() // demo folder → express.static for it

function serverFor(dir) {
  if (!servers.has(dir)) {
    servers.set(dir, express.static(dir, {
      dotfiles: 'deny',
      fallthrough: false,
      maxAge: config.isProduction ? '1h' : 0,
    }))
  }
  return servers.get(dir)
}

async function demos(req, res, next) {
  const match = SLUG.exec(req.path)
  if (!match) return next()

  const entry = await projectService.getProject(match[1])
  const demo = entry?.project.demo
  if (!demo) return next()

  // "/demos/game" → "/demos/game/", so the demo's relative links work.
  if (!match[2]) return res.redirect(301, `${req.baseUrl}/${match[1]}/`)

  res.set({
    'Content-Security-Policy': "frame-ancestors 'self'",
    'X-Frame-Options': 'SAMEORIGIN',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  })

  const original = req.url
  req.url = match[2] + (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '')
  serverFor(demo.dir)(req, res, (err) => {
    req.url = original
    const missing = err?.status === 404 || err?.statusCode === 404
    if (missing && isAppRoute(req, match[2])) return sendIndex(demo.dir, res, next)
    if (missing) return next()
    next(err)
  })
}

/**
 * A single-page app (React Router and the like) has its own addresses, such
 * as /demos/walkon/dashboard. When a page like that is reloaded there is no
 * file for it, so the demo's index.html answers and the app takes over.
 * Paths that look like files (with a dot) still get a real 404.
 */
function isAppRoute(req, path) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return false
  if (path.split('/').pop().includes('.')) return false
  return req.accepts(['html', 'json']) === 'html'
}

function sendIndex(dir, res, next) {
  res.set('Cache-Control', 'no-cache')
  res.sendFile('index.html', { root: dir, dotfiles: 'deny' }, (err) => {
    if (err) next(err.status === 404 ? undefined : err)
  })
}

module.exports = demos
