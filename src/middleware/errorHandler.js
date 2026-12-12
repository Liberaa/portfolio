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
    ? 'Något gick fel hos oss. Försök igen om en liten stund.'
    : 'Det gick inte att slutföra begäran.'
  if (!config.isProduction) message += ` (${err.message})`

  try {
    renderPage(res, 'error', {
      status,
      title: isServerError ? 'Fel' : 'Felaktig begäran',
      data: {
        code: String(status),
        heading: isServerError ? 'Ljuset gick ut' : 'Det där gick inte',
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
