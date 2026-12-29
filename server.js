/**
 * Entry point: starts the HTTP server.
 * The Express app itself is configured in src/app.js.
 */
const app = require('./src/app')
const config = require('./src/config')
const { getProjects } = require('./src/services/projectService')
const imageService = require('./src/services/imageService')

const server = app.listen(config.port, () => {
  console.log(`Portfolio running at http://localhost:${config.port} (${config.env})`)
  if (config.isProduction) prepareImages()
})

// Make the resized project images now, in the background, instead of when the first visitors ask.
async function prepareImages() {
  try {
    const { total, made, removed } = await imageService.prepare(await getProjects())
    console.log(`Images ready: ${total} copies (${made} made${removed ? `, ${removed} unused removed` : ''})`)
  } catch (err) {
    console.error('Could not prepare images; they will be made on first request instead.', err)
  }
}

// Finish in-flight requests before exiting when the host stops or restarts the app.
function shutdown(signal) {
  console.log(`${signal} received, shutting down...`)
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(1), 10_000).unref()
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

console.log("mamma")