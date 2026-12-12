const { html } = require('../../utils/html')
const { linkAttrs } = require('../../utils/url')

function siteFooter(site) {
  const links = [
    ...(site.email ? [{ label: 'Email', url: `mailto:${site.email}` }] : []),
    ...site.social,
  ]

  return html`
  <footer class="site-footer">
    <div class="container site-footer__inner">
      <p>© ${new Date().getFullYear()} ${site.name}</p>
      ${links.length
        ? html`<ul class="footer-links" role="list">
            ${links.map((link) => html`<li><a href="${link.url}"${linkAttrs(link.url)}>${link.label}</a></li>`)}
          </ul>`
        : ''}
    </div>
  </footer>`
}

module.exports = siteFooter
