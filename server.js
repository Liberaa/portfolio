/**
 * Entry point: starts the HTTP server.
 * The Express app itself is configured in src/app.js.
 */
const app = require('./src/app')
const config = require('./src/config')

const server = app.listen(config.port, () => {
  console.log(`Portfolio running at http://localhost:${config.port} (${config.env})`)
})

// Finish in-flight requests before exiting when the host stops or restarts the app.
function shutdown(signal) {
  console.log(`${signal} received, shutting down...`)
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(1), 10_000).unref()
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
