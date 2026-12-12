const { html } = require('../../utils/html')

/**
 * Category buttons above the gallery, each with how many works it holds.
 * Rendered hidden and switched on by public/js/gallery-filter.js, so visitors
 * without JavaScript never see buttons that do nothing.
 */
function categoryFilter(categories, total) {
  if (categories.length < 2) return ''

  const button = (key, label, count, pressed) =>
    html`<button class="filters__button" type="button" data-filter="${key}" aria-pressed="${pressed}">${label}<span class="filters__count">${count}</span></button>`

  return html`
  <div class="filters" role="group" aria-label="Filtrera verk efter kategori" data-filter-bar hidden>
    ${button('all', 'Alla', total, 'true')}
    ${categories.map((category) => button(category.key, category.label, category.count, 'false'))}
  </div>`
}

module.exports = categoryFilter
