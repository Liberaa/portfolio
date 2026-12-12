/**
 * Runs when no route matched: renders the 404 page.
 */
const { renderPage } = require('../views/render')

function notFound(req, res) {
  renderPage(res, 'error', {
    status: 404,
    title: 'Not found',
    data: {
      code: '404',
      heading: 'This room is empty',
      message: "Nothing is hanging here. The page may have moved, or the address may be mistyped.",
    },
  })
}

module.exports = notFound
