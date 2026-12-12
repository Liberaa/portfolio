const { html } = require('../../utils/html')

/**
 * Category buttons above the gallery. Rendered hidden and switched on by
 * public/js/gallery-filter.js, so visitors without JavaScript never see
 * buttons that do nothing.
 */
function categoryFilter(categories) {
  if (categories.length < 2) return ''

  return html`
  <div class="filters" role="group" aria-label="Filter works by category" data-filter-bar hidden>
    <button class="filters__button" type="button" data-filter="all" aria-pressed="true">All</button>
    ${categories.map(
      (category) =>
        html`<button class="filters__button" type="button" data-filter="${category.key}" aria-pressed="false">${category.label}</button>`,
    )}
  </div>`
}

module.exports = categoryFilter
