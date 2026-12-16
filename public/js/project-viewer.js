/**
 * Opens projects in place, on top of the gallery, instead of leaving the page.
 *
 * Clicking a work (a frame on the wall or a row in the archive) fetches its
 * page (/projects/<slug>), takes the <article class="project"> out of it and
 * shows it in a <dialog>. The address
 * bar changes to the project's URL so it can be shared, and the browser's back
 * button closes the viewer again.
 *
 * With View Transitions, a clicked frame flies off the wall into the viewer,
 * and back to its spot when the viewer closes. Archive rows simply fade.
 *
 * Without JavaScript (or if loading fails) the links simply open the
 * standalone project page, so nothing breaks.
 */
(() => {
  const main = document.querySelector('main')
  if (!main?.querySelector('[data-project-link]')) return
  if (typeof HTMLDialogElement !== 'function' || !('fetch' in window)) return

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const canAnimate = () => Boolean(document.startViewTransition) && !reduceMotion.matches

  const viewer = document.createElement('dialog')
  viewer.className = 'viewer'
  viewer.setAttribute('aria-label', 'Projekt')
  viewer.innerHTML = `
    <div class="viewer__bar">
      <div class="container viewer__bar-inner">
        <span class="viewer__position">Samlingen</span>
        <button class="viewer__close" type="button">Stäng <span aria-hidden="true">✕</span></button>
      </div>
    </div>
    <div class="viewer__content"></div>
  `
  document.body.append(viewer)

  const content = viewer.querySelector('.viewer__content')
  const position = viewer.querySelector('.viewer__position')
  const galleryTitle = document.title
  const pages = new Map()
  let busy = false

  /* ---------- Loading ---------- */

  function fetchPage(url) {
    if (!pages.has(url)) {
      const request = fetch(url).then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.text()
      })
      request.catch(() => pages.delete(url))
      pages.set(url, request)
    }
    return pages.get(url)
  }

  async function loadProject(url) {
    const page = new DOMParser().parseFromString(await fetchPage(url), 'text/html')
    const article = page.querySelector('.project')
    if (!article) throw new Error('No project on that page')
    return { article: document.adoptNode(article), title: page.title }
  }

  /* ---------- Helpers ---------- */

  const isPlainClick = (event) =>
    event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

  const slugFromUrl = (url) => new URL(url, location.href).pathname.split('/').filter(Boolean).pop()

  // The work on the page (wall frame or archive row) a project was opened from.
  const cardFor = (slug) =>
    slug ? main.querySelector(`li[data-slug="${CSS.escape(slug)}"]:not([hidden])`) : null

  const exhibitFrame = () => content.querySelector('.exhibit .frame')

  function inView(element) {
    if (!element) return false
    const box = element.getBoundingClientRect()
    return box.width > 0 && box.bottom > 0 && box.top < innerHeight
  }

  function nameFor(element, name) {
    if (element) element.style.viewTransitionName = name
  }

  /** Drop the hover tilt instantly, so the frame takes off from a calm position. */
  function settle(frame) {
    frame.style.transition = 'none'
    frame.style.removeProperty('--rx')
    frame.style.removeProperty('--ry')
    frame.getBoundingClientRect()
    frame.style.transition = ''
  }

  /** Wait (briefly: the page is frozen meanwhile) for an image, so the transition never shows an empty frame. */
  async function decoded(image) {
    if (!image) return
    await Promise.race([image.decode().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 600))])
  }

  function show({ article, title }) {
    content.replaceChildren(article)
    document.title = title
    position.textContent = article.dataset.position || 'Samlingen'
    viewer.scrollTop = 0
  }

  function focusTitle() {
    const heading = content.querySelector('h1')
    if (!heading) return
    heading.tabIndex = -1
    heading.focus({ preventScroll: true })
  }

  function updateHistory(url, mode) {
    if (mode === 'push') history.pushState({ project: url }, '', url)
    else if (mode === 'replace') history.replaceState({ project: url }, '', url)
  }

  /* ---------- Open & close ---------- */

  async function open(url, { card = null, mode = 'push' } = {}) {
    if (busy) return
    busy = true

    try {
      let project
      try {
        project = await loadProject(url)
      } catch {
        window.location.href = url // Fall back to the normal project page.
        return
      }

      const opening = !viewer.open
      const update = () => {
        show(project)
        if (opening) viewer.showModal()
        updateHistory(url, mode)
      }

      if (!canAnimate()) {
        if (opening) viewer.classList.add('is-entering')
        update()
        focusTitle()
        return
      }

      const frame = card?.querySelector('.frame')
      const morph = opening && inView(frame)
      if (morph) {
        settle(frame)
        nameFor(frame, 'artwork')
      }
      if (opening) nameFor(viewer, 'viewer')

      const transition = document.startViewTransition(async () => {
        update()
        if (morph) {
          nameFor(frame, '')
          const target = exhibitFrame()
          nameFor(target, 'artwork')
          await decoded(target?.querySelector('img'))
        }
      })

      await transition.finished.catch(() => {})
      nameFor(frame, '')
      nameFor(exhibitFrame(), '')
      nameFor(viewer, '')
      focusTitle()
    } finally {
      busy = false
    }
  }

  async function close() {
    if (!viewer.open || busy) return
    busy = true

    // Return keyboard focus to the work that was on view (it may differ from the one clicked).
    const card = cardFor(content.querySelector('.project')?.dataset.slug)
    const returnFocus = () => card?.querySelector('[data-project-link]')?.focus({ preventScroll: true })

    try {
      if (!canAnimate()) {
        viewer.close()
        returnFocus()
        return
      }

      const frame = card?.querySelector('.frame')
      const exhibit = exhibitFrame()
      const morph = Boolean(frame) && inView(exhibit)

      if (morph) nameFor(exhibit, 'artwork')
      nameFor(viewer, 'viewer')

      const transition = document.startViewTransition(() => {
        viewer.close()
        nameFor(exhibit, '')
        nameFor(viewer, '')
        if (morph) {
          // Bring the work's spot on the wall into view, so it can fly home.
          if (!inView(frame)) frame.scrollIntoView({ block: 'center', behavior: 'instant' })
          nameFor(frame, 'artwork')
        }
      })

      await transition.finished.catch(() => {})
      nameFor(frame, '')
      returnFocus()
    } finally {
      busy = false
    }
  }

  /* ---------- Events ---------- */

  main.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-project-link]')
    if (!link || !isPlainClick(event)) return
    event.preventDefault()
    open(link.href, { card: link.closest('li[data-slug]'), mode: 'push' })
  })

  /** Have the browser fetch a project's large cover (or its film's poster), so its frame can fly in without waiting. */
  function preloadExhibit(markup) {
    const source = new DOMParser().parseFromString(markup, 'text/html').querySelector('.exhibit img, .exhibit video')
    if (!source) return
    const image = new Image()
    if (source.matches('video')) {
      if (source.poster) image.src = source.getAttribute('poster')
      return
    }
    image.sizes = source.sizes
    image.srcset = source.srcset
    image.src = source.getAttribute('src')
  }

  // Start loading a project (and its cover) as soon as the pointer or keyboard focus reaches it.
  const warmed = new Set()
  const prefetch = (event) => {
    const link = event.target.closest?.('li[data-slug]')?.querySelector('[data-project-link]')
    if (!link || warmed.has(link.href)) return
    warmed.add(link.href)
    fetchPage(link.href)
      .then(preloadExhibit)
      .catch(() => warmed.delete(link.href))
  }
  main.addEventListener('pointerover', prefetch)
  main.addEventListener('focusin', prefetch)

  // Links inside the viewer: "back" closes it, previous/next swap the project in place.
  content.addEventListener('click', (event) => {
    const link = event.target.closest('a')
    if (!link || !isPlainClick(event)) return

    if (link.matches('.back-link')) {
      event.preventDefault()
      close()
    } else if (link.matches('.adjacent__link')) {
      event.preventDefault()
      open(link.href, { mode: 'replace' })
    }
  })

  viewer.querySelector('.viewer__close').addEventListener('click', close)

  // Esc: close with the animation instead of instantly.
  viewer.addEventListener('cancel', (event) => {
    event.preventDefault()
    close()
  })

  // Clicking the dimmed gallery around the panel closes it.
  viewer.addEventListener('click', (event) => {
    if (event.target !== viewer) return
    const box = viewer.getBoundingClientRect()
    const inside =
      event.clientX >= box.left && event.clientX <= box.right &&
      event.clientY >= box.top && event.clientY <= box.bottom
    if (!inside) close()
  })

  viewer.addEventListener('animationend', () => viewer.classList.remove('is-entering'))

  // However it was closed, step the address bar back to the gallery.
  viewer.addEventListener('close', () => {
    document.title = galleryTitle
    if (history.state?.project) history.back()
  })

  // Browser back / forward buttons.
  window.addEventListener('popstate', (event) => {
    const url = event.state?.project
    if (url) {
      open(url, { card: viewer.open ? null : cardFor(slugFromUrl(url)), mode: null })
    } else if (viewer.open) {
      if (busy) viewer.close()
      else close()
    }
  })
})()
