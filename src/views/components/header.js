const { html } = require('../../utils/html')

const NAV_ITEMS = [
  { id: 'work', label: 'Work', href: '/' },
  { id: 'about', label: 'About', href: '/about' },
  { id: 'contact', label: 'Contact', href: '/about#contact' },
]

/** Site header with the main navigation. `activeNav` marks the current section. */
function siteHeader(site, activeNav) {
  return html`
  <header class="site-header">
    <div class="container site-header__inner">
      <a class="brand" href="/">
        <span class="brand__name">${site.name}</span>
        <span class="brand__tag">Portfolio</span>
      </a>
      <nav class="site-nav" aria-label="Main">
        <ul role="list">
          ${NAV_ITEMS.map(
            (item) =>
              html`<li><a href="${item.href}"${item.id === activeNav ? html` aria-current="page"` : ''}>${item.label}</a></li>`,
          )}
        </ul>
      </nav>
    </div>
  </header>`
}

module.exports = siteHeader
