/**
 * Category filter for the archive ("Ur magasinet").
 * The buttons are rendered hidden by the server; this script reveals them
 * and shows/hides the works in the same section by their data-category.
 * With View Transitions, the remaining works glide into their new places.
 */
(() => {
  const bar = document.querySelector('[data-filter-bar]')
  const section = bar?.closest('section')
  if (!section) return
  const artworks = Array.from(section.querySelectorAll('li[data-category]'))
  const status = section.querySelector('[data-filter-status]')
  if (!artworks.length) return

  const buttons = bar.querySelectorAll('button[data-filter]')
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const root = document.documentElement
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

    if (status) status.textContent = `${visible} verk`
  }

  function filterWithTransition(filter) {
    if (!document.startViewTransition || reduceMotion.matches) {
      applyFilter(filter)
      return
    }

    // A unique name per work lets the browser animate each one to its new place.
    artworks.forEach((artwork, i) => {
      artwork.style.viewTransitionName = `work-${i}`
    })
    root.classList.add('is-filtering')

    const transition = document.startViewTransition(() => applyFilter(filter))
    transition.finished.finally(() => {
      artworks.forEach((artwork) => {
        artwork.style.viewTransitionName = ''
      })
      root.classList.remove('is-filtering')
    })
  }

  bar.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-filter]')
    if (button && button.getAttribute('aria-pressed') !== 'true') {
      filterWithTransition(button.dataset.filter)
    }
  })
})()
