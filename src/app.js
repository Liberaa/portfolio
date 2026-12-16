/**
 * Builds the Express app: security headers, static files, routes and error pages.
 */
const path = require('path')
const express = require('express')
const helmet = require('helmet')
const compression = require('compression')

const config = require('./config')
const routes = require('./routes')
const assets = require('./middleware/assets')
const mediaStatic = require('./middleware/mediaStatic')
const imageCopies = require('./middleware/imageCopies')
const demos = require('./middleware/demos')
const { getLiveOrigins } = require('./services/projectService')
const notFound = require('./middleware/notFound')
const errorHandler = require('./middleware/errorHandler')

const app = express()

// Hosting providers put a proxy in front of the app: trust it for the visitor's
// protocol and host, so absolute links (share cards, sitemap) use https.
app.set('trust proxy', config.isProduction ? 1 : false)

app.use(compression())

// Built demos run by their own rules (see middleware/demos.js), so they come before the portfolio's.
app.use('/demos', demos)

// Pages may show the live version of a project in a frame: allow those sites, and nothing else.
app.use(async (req, res, next) => {
  res.locals.liveOrigins = path.extname(req.path) ? [] : await getLiveOrigins()
  next()
})
const liveOrigins = (req, res) => res.locals.liveOrigins.join(' ')

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        frameSrc: ["'self'", liveOrigins],
        // Lets a page wake a sleeping live site up before the visitor presses Start.
        connectSrc: ["'self'", liveOrigins],
        // Only force https once the site runs on a real domain.
        upgradeInsecureRequests: config.isProduction ? [] : null,
      },
    },
  }),
)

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
