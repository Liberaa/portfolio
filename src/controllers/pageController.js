/**
 * Simple content pages. Add new ones here and in routes/index.js.
 */
const { html } = require('../utils/html')
const { renderPage } = require('../views/render')
const { getSite } = require('../services/siteService')
const contactList = require('../views/components/contactList')

/** Optional framed portrait: set "portrait": { "src": "/images/me.jpg", "alt": "…" } in site.json. */
function portrait(site) {
  if (!site.portrait?.src) return ''
  return html`
  <figure class="portrait">
    <div class="frame frame--oak">
      <div class="frame__mat">
        <img class="frame__image portrait__image" src="${site.portrait.src}" alt="${site.portrait.alt || ''}">
      </div>
    </div>
  </figure>`
}

function about(req, res) {
  const site = getSite()

  renderPage(res, 'about', {
    title: 'About',
    nav: 'about',
    data: {
      name: site.name,
      portrait: portrait(site),
      contact: contactList(site),
    },
  })
}

module.exports = { about }
