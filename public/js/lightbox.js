/**
 * Lightbox for project detail images.
 * Any link with [data-lightbox] opens its image full-screen in a <dialog>.
 * It listens on the whole document, so it also works for projects that are
 * loaded later by project-viewer.js.
 * Without JavaScript the links still work: they open the image directly.
 * Keys: Esc closes, ← / → move between images of the same project.
 */
(() => {
  if (typeof HTMLDialogElement !== 'function') return

  let dialog, image, caption, prevButton, nextButton
  let group = []
  let current = 0

  function build() {
    dialog = document.createElement('dialog')
    dialog.className = 'lightbox'
    dialog.setAttribute('aria-label', 'Image viewer')
    dialog.innerHTML = `
      <figure class="lightbox__figure">
        <img class="lightbox__image" alt="">
        <figcaption class="lightbox__caption"></figcaption>
      </figure>
      <button class="lightbox__button lightbox__close" type="button" aria-label="Close">✕</button>
      <button class="lightbox__button lightbox__prev" type="button" aria-label="Previous image">←</button>
      <button class="lightbox__button lightbox__next" type="button" aria-label="Next image">→</button>
    `
    document.body.append(dialog)

    image = dialog.querySelector('.lightbox__image')
    caption = dialog.querySelector('.lightbox__caption')
    prevButton = dialog.querySelector('.lightbox__prev')
    nextButton = dialog.querySelector('.lightbox__next')

    dialog.querySelector('.lightbox__close').addEventListener('click', () => dialog.close())
    prevButton.addEventListener('click', () => show(current - 1))
    nextButton.addEventListener('click', () => show(current + 1))

    // Clicking the dark area around the image closes the viewer.
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close()
    })

    dialog.addEventListener('keydown', (event) => {
      if (group.length < 2) return
      if (event.key === 'ArrowLeft') show(current - 1)
      if (event.key === 'ArrowRight') show(current + 1)
    })

    // Put keyboard focus back on the image that was opened.
    dialog.addEventListener('close', () => group[current]?.focus())
  }

  function show(index) {
    current = (index + group.length) % group.length
    const link = group[current]
    const thumbnail = link.querySelector('img')

    image.src = link.href
    image.alt = thumbnail ? thumbnail.alt : ''
    caption.textContent = link.dataset.caption || ''
    caption.hidden = !caption.textContent
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-lightbox]')
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()

    if (!dialog) build()
    const scope = link.closest('.detail-grid') || document
    group = Array.from(scope.querySelectorAll('a[data-lightbox]'))
    prevButton.hidden = nextButton.hidden = group.length < 2

    show(group.indexOf(link))
    dialog.showModal()
  })
})()
