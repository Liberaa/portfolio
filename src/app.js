/**
 * Builds the Express app: security headers, static files, routes and error pages.
 */
const express = require('express')
const helmet = require('helmet')
const compression = require('compression')

const config = require('./config')
const routes = require('./routes')
const assets = require('./middleware/assets')
const mediaStatic = require('./middleware/mediaStatic')
const imageCopies = require('./middleware/imageCopies')
const notFound = require('./middleware/notFound')
const errorHandler = require('./middleware/errorHandler')

const app = express()

// Hosting providers put a proxy in front of the app: trust it for the visitor's
// protocol and host, so absolute links (share cards, sitemap) use https.
app.set('trust proxy', config.isProduction ? 1 : false)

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

// The pages link to CSS, JavaScript and fonts by fingerprinted URL, cached for a year.
app.use(assets)

// Anything requested by its plain name (e.g. /css/main.css while developing).
app.use(
  express.static(config.paths.public, {
    index: false,
    maxAge: config.isProduction ? '1h' : 0,
  }),
)

// Images that live next to each project's project.json: resized copies, and the files themselves.
app.use(
  '/media/projects',
  imageCopies,
  mediaStatic(config.paths.projects, { maxAge: config.isProduction ? '1d' : 0 }),
)

app.use(routes)

app.use(notFound)
app.use(errorHandler)

module.exports = app
