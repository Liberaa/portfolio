/**
 * Opens projects in place, on top of the gallery, instead of leaving the page.
 *
 * Clicking a framed work fetches its page (/projects/<slug>), takes the
 * <article class="project"> out of it and shows it in a <dialog>. The address
 * bar changes to the project's URL so it can be shared or bookmarked, and the
 * browser's back button closes the viewer again.
 *
 * Without JavaScript (or if loading fails) the links simply open the
 * standalone project page, so nothing breaks.
 */
(() => {
  const gallery = document.querySelector('.gallery__grid')
  if (!gallery || typeof HTMLDialogElement !== 'function' || !('fetch' in window)) return

  const viewer = document.createElement('dialog')
  viewer.className = 'viewer'
  viewer.setAttribute('aria-label', 'Project')
  viewer.innerHTML = `
    <div class="viewer__bar">
      <div class="container viewer__bar-inner">
        <span class="viewer__label">The collection</span>
        <button class="viewer__close" type="button">Close <span aria-hidden="true">✕</span></button>
      </div>
    </div>
    <div class="viewer__content"></div>
  `
  document.body.append(viewer)

  const content = viewer.querySelector('.viewer__content')
  const galleryTitle = document.title
  let request = null

  function isPlainClick(event) {
    return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
  }

  async function showProject(url, historyMode) {
    request?.abort()
    request = new AbortController()
    viewer.classList.add('is-loading')
    if (!viewer.open) {
      content.replaceChildren()
      viewer.showModal()
    }

    try {
      const response = await fetch(url, { signal: request.signal })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      const page = new DOMParser().parseFromString(await response.text(), 'text/html')
      const article = page.querySelector('.project')
      if (!article) throw new Error('No project on that page')

      content.replaceChildren(document.adoptNode(article))
      document.title = page.title
      if (historyMode === 'push') history.pushState({ project: url }, '', url)
      if (historyMode === 'replace') history.replaceState({ project: url }, '', url)

      viewer.scrollTo(0, 0)
      const heading = content.querySelector('h1')
      if (heading) {
        heading.tabIndex = -1
        heading.focus({ preventScroll: true })
      }
    } catch (error) {
      if (error.name === 'AbortError') return
      window.location.href = url // Fall back to the normal project page.
    } finally {
      viewer.classList.remove('is-loading')
    }
  }

  // Open a work from the gallery wall.
  gallery.addEventListener('click', (event) => {
    const link = event.target.closest('a.artwork__link')
    if (!link || !isPlainClick(event)) return
    event.preventDefault()
    showProject(link.href, 'push')
  })

  // Links inside the viewer: "back" closes it, previous/next swap the project in place.
  content.addEventListener('click', (event) => {
    const link = event.target.closest('a')
    if (!link || !isPlainClick(event)) return

    if (link.matches('.back-link')) {
      event.preventDefault()
      viewer.close()
    } else if (link.matches('.adjacent__link')) {
      event.preventDefault()
      showProject(link.href, 'replace')
    }
  })

  viewer.querySelector('.viewer__close').addEventListener('click', () => viewer.close())

  // Clicking the dimmed gallery around the panel closes it.
  viewer.addEventListener('click', (event) => {
    if (event.target !== viewer) return
    const box = viewer.getBoundingClientRect()
    const inside =
      event.clientX >= box.left && event.clientX <= box.right &&
      event.clientY >= box.top && event.clientY <= box.bottom
    if (!inside) viewer.close()
  })

  // Closed by button, Esc or backdrop: step the address bar back to the gallery.
  viewer.addEventListener('close', () => {
    request?.abort()
    document.title = galleryTitle
    if (history.state?.project) history.back()
  })

  // Browser back / forward buttons.
  window.addEventListener('popstate', (event) => {
    const project = event.state?.project
    if (project) showProject(project, null)
    else if (viewer.open) viewer.close()
  })
})()
