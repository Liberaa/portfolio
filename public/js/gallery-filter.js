/**
 * Category filter for the gallery wall.
 * The buttons are rendered hidden by the server; this script reveals them
 * and shows/hides artworks by their data-category.
 */
(() => {
  const bar = document.querySelector('[data-filter-bar]')
  const artworks = document.querySelectorAll('.artwork[data-category]')
  const status = document.querySelector('[data-filter-status]')
  if (!bar || !artworks.length) return

  const buttons = bar.querySelectorAll('button[data-filter]')
  bar.hidden = false

  function applyFilter(filter) {
    let visible = 0
    artworks.forEach((artwork) => {
      const show = filter === 'all' || artwork.dataset.category === filter
      artwork.hidden = !show
      if (show) visible += 1
    })

    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.filter === filter))
    })

    if (status) status.textContent = `${visible} ${visible === 1 ? 'work' : 'works'}`
  }

  bar.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-filter]')
    if (button) applyFilter(button.dataset.filter)
  })
})()
