const { html } = require('../../utils/html')
const { linkAttrs } = require('../../utils/url')

/** Footer with a large "let's talk" invitation, shown on every page. */
function siteFooter(site) {
  const links = [
    ...(site.email ? [{ label: 'Email', url: `mailto:${site.email}` }] : []),
    ...site.social,
  ]
  const contactUrl = site.email ? `mailto:${site.email}` : '/about'

  return html`
  <footer class="site-footer">
    <div class="container">
      <section class="cta" id="contact" aria-labelledby="cta-heading">
        <p class="eyebrow">Have a project in mind?</p>
        <h2 id="cta-heading" class="cta__title">
          <a class="cta__link" href="${contactUrl}">Let’s talk<span class="cta__arrow" aria-hidden="true">→</span></a>
        </h2>
        ${site.email ? html`<p class="cta__email">${site.email}</p>` : ''}
      </section>

      <div class="site-footer__bottom">
        <p>© ${new Date().getFullYear()} ${site.name}</p>
        ${links.length
          ? html`<ul class="footer-links" role="list">
              ${links.map((link) => html`<li><a href="${link.url}"${linkAttrs(link.url)}>${link.label}</a></li>`)}
            </ul>`
          : ''}
        <a class="back-to-top" href="#main">Back to top <span aria-hidden="true">↑</span></a>
      </div>
    </div>
  </footer>`
}

module.exports = siteFooter
