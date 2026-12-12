const { html } = require('../../utils/html')
const { linkAttrs, displayUrl } = require('../../utils/url')

/** Email and social links from site.json, as a label list. */
function contactList(site) {
  const items = []
  if (site.email) {
    items.push({ label: 'Email', text: site.email, url: `mailto:${site.email}` })
  }
  for (const link of site.social) {
    items.push({ label: link.label, text: link.handle || displayUrl(link.url), url: link.url })
  }

  if (!items.length) return html`<p>Contact details coming soon.</p>`

  return html`
  <dl class="label-list">
    ${items.map(
      (item) => html`<div><dt>${item.label}</dt><dd><a href="${item.url}"${linkAttrs(item.url)}>${item.text}</a></dd></div>`,
    )}
  </dl>`
}

module.exports = contactList
