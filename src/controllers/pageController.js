/**
 * Simple content pages. Add new ones here and in routes/index.js.
 */
const { renderPage } = require('../views/render')
const { getSite } = require('../services/siteService')
const contactList = require('../views/components/contactList')

function about(req, res) {
  const site = getSite()

  renderPage(res, 'about', {
    title: 'About',
    nav: 'about',
    data: {
      name: site.name,
      contact: contactList(site),
    },
  })
}

module.exports = { about }
