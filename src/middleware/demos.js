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
    if (err?.status === 404 || err?.statusCode === 404) return next()
    next(err)
  })
}

module.exports = demos
