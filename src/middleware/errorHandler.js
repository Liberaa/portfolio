/**
 * Catches errors thrown anywhere in a request (Express 5 also forwards
 * rejected promises from async controllers) and renders the error page.
 */
const config = require('../config')
const { renderPage } = require('../views/render')

// Express requires all four arguments to recognise this as an error handler.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const requested = err.status || err.statusCode
  const status = requested >= 400 && requested < 600 ? requested : 500
  const isServerError = status >= 500

  if (isServerError) console.error(err)
  if (res.headersSent) return next(err)

  let message = isServerError
    ? 'Something went wrong on our side. Please try again in a moment.'
    : 'That request could not be completed.'
  if (!config.isProduction) message += ` (${err.message})`

  try {
    renderPage(res, 'error', {
      status,
      title: isServerError ? 'Error' : 'Bad request',
      data: {
        code: String(status),
        heading: isServerError ? 'The lights went out' : 'That did not work',
        message,
      },
    })
  } catch (renderError) {
    // The error page itself failed (for example a broken site.json): fall back to plain text.
    console.error(renderError)
    res.status(status).type('text').send(message)
  }
}

module.exports = errorHandler
