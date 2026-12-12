/**
 * Runs when no route matched: renders the 404 page.
 */
const { renderPage } = require('../views/render')

function notFound(req, res) {
  renderPage(res, 'error', {
    status: 404,
    title: 'Sidan finns inte',
    data: {
      code: '404',
      heading: 'Det här rummet är tomt',
      message: 'Här hänger ingenting. Sidan kan ha flyttat, eller så är adressen felstavad.',
    },
  })
}

module.exports = notFound
