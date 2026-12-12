/**
 * Builds the Express app: security headers, static files, routes and error pages.
 */
const express = require('express')
const helmet = require('helmet')
const compression = require('compression')

const config = require('./config')
const routes = require('./routes')
const mediaStatic = require('./middleware/mediaStatic')
const notFound = require('./middleware/notFound')
const errorHandler = require('./middleware/errorHandler')

const app = express()

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        // Only force https once the site runs on a real domain.
        upgradeInsecureRequests: config.isProduction ? [] : null,
      },
    },
  }),
)
app.use(compression())

// CSS, browser JavaScript, favicon.
app.use(
  express.static(config.paths.public, {
    index: false,
    maxAge: config.isProduction ? '1h' : 0,
  }),
)

// Images that live next to each project's project.json.
app.use(
  '/media/projects',
  mediaStatic(config.paths.projects, { maxAge: config.isProduction ? '1d' : 0 }),
)

app.use(routes)

app.use(notFound)
app.use(errorHandler)

module.exports = app
