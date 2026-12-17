const { html } = require('../../utils/html')

const NAV_ITEMS = [
  { id: 'work', label: 'Verk', href: '/' },
  { id: 'about', label: 'Om mig', href: '/about' },
  { id: 'contact', label: 'Kontakt', href: '#contact' },
]

const SUN = html`<svg class="theme-toggle__icon theme-toggle__icon--sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>`
const MOON = html`<svg class="theme-toggle__icon theme-toggle__icon--moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 14.6A8.4 8.4 0 0 1 9.4 4a8.4 8.4 0 1 0 10.6 10.6Z"/></svg>`

/**
 * Light / dark switch. A real form, so it also works without JavaScript
 * (POST /theme); public/js/theme.js takes over when it loads.
 */
function themeToggle() {
  return html`
  <form class="theme-form" method="post" action="/theme" data-theme-form>
    <button class="theme-toggle" type="submit" aria-label="Växla mörkt läge" title="Tänd / släck">
      <span class="theme-toggle__track" aria-hidden="true">
        <span class="theme-toggle__thumb">${SUN}${MOON}</span>
      </span>
    </button>
  </form>`
}

/** The monogram next to the name: the initials, framed like a small work on the wall. */
function brandMark(site) {
  const initials = (site.fullName || site.name)
    .split(/[\s-]+/)
    .filter(Boolean)
  const first = initials[0]?.[0] || ''
  const last = initials.length > 1 ? initials[initials.length - 1][0] : ''
  return html`<span class="brand__mark" aria-hidden="true"><span class="brand__initial">${first}</span>${last ? html`<span class="brand__initial brand__initial--accent">${last}</span>` : ''}</span>`
}

/** Site header with the main navigation. `activeNav` marks the current section. */
function siteHeader(site, activeNav) {
  return html`
  <header class="site-header">
    <div class="container site-header__inner">
      <a class="brand" href="/">
        ${brandMark(site)}
        <span class="brand__name">${site.name}</span>
        <span class="brand__tag">Portfölj</span>
      </a>
      <div class="site-header__end">
        <nav class="site-nav" aria-label="Huvudmeny">
          <ul role="list">
            ${NAV_ITEMS.map(
              (item) =>
                html`<li><a href="${item.href}"${item.id === activeNav ? html` aria-current="page"` : ''}>${item.label}</a></li>`,
            )}
          </ul>
        </nav>
        ${themeToggle()}
      </div>
    </div>
  </header>`
}

module.exports = siteHeader
module.exports.brandMark = brandMark
