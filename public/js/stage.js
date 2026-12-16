/**
 * Interactive works: "Starta" runs the project itself inside its frame.
 *
 * The exhibit (<figure data-stage="url">) holds the cover and a Start link.
 * Clicking it puts the project in an <iframe> in the frame, which grows from
 * picture to screen. Fullscreen and Close appear under it. Works on the
 * project page and inside the project viewer (everything is delegated).
 *
 * A live site on a free server falls asleep when nobody uses it, and takes
 * half a minute to wake. So the page knocks on its door as soon as a visitor
 * shows interest: hovering the work, focusing it or opening its page.
 *
 * Without JavaScript the Start link opens the project in a new tab.
 */
(() => {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const woken = new Set()

  const isPlainClick = (event) =>
    event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

  function wake(url) {
    if (!url || woken.has(url)) return
    woken.add(url)
    fetch(url, { mode: 'no-cors', cache: 'no-store', credentials: 'omit' }).catch(() => {})
  }

  /** The frame changes from picture to screen (and back) with a View Transition where there is one. */
  function morph(exhibit, update) {
    const frame = exhibit.querySelector('.frame')
    if (!document.startViewTransition || reduceMotion.matches || !frame) {
      update()
      return Promise.resolve()
    }
    frame.style.viewTransitionName = 'stage'
    const transition = document.startViewTransition(update)
    return transition.finished.catch(() => {}).then(() => {
      frame.style.viewTransitionName = ''
    })
  }

  function showTools(exhibit, running) {
    exhibit.querySelector('[data-stage-stop]').hidden = !running
    exhibit.querySelector('[data-stage-fullscreen]').hidden = !running || !document.fullscreenEnabled
  }

  function start(exhibit) {
    if (exhibit.classList.contains('is-running')) return
    const stage = exhibit.querySelector('.stage')
    const live = exhibit.dataset.stageKind === 'live'
    if (live) wake(exhibit.dataset.stage)

    const screen = document.createElement('iframe')
    screen.className = 'stage__screen'
    screen.title = `${exhibit.dataset.stageTitle}, körs här`
    // No sandbox: the project needs its own cookies and storage (a login, a saved game), and
    // a sandbox that allows those can be undone from inside anyway. A live site runs on its
    // own origin, which keeps it apart from this page; a demo is the owner's own code.
    screen.allow = 'fullscreen; autoplay; clipboard-write'
    screen.referrerPolicy = 'strict-origin-when-cross-origin'
    screen.src = exhibit.dataset.stage

    const loading = document.createElement('p')
    loading.className = 'stage__loading'
    loading.setAttribute('role', 'status')
    const spinner = document.createElement('span')
    spinner.className = 'stage__spinner'
    spinner.setAttribute('aria-hidden', 'true')
    const message = document.createElement('span')
    message.textContent = live ? 'Startar … en gratisserver kan behöva en halv minut för att vakna.' : 'Startar …'
    loading.append(spinner, message)

    screen.addEventListener('load', () => {
      loading.remove()
      exhibit.classList.add('is-loaded')
    }, { once: true })

    exhibit.querySelectorAll('video').forEach((video) => video.pause())
    morph(exhibit, () => {
      exhibit.classList.add('is-running')
      stage.append(screen, loading)
      showTools(exhibit, true)
    }).then(() => {
      // The screen is larger than the picture was: bring all of it into view.
      exhibit.querySelector('.frame').scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'instant' : 'smooth' })
      screen.focus({ preventScroll: true })
    })
  }

  function stop(exhibit) {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    morph(exhibit, () => {
      exhibit.querySelector('.stage__screen')?.remove()
      exhibit.querySelector('.stage__loading')?.remove()
      exhibit.classList.remove('is-running', 'is-loaded')
      showTools(exhibit, false)
    }).then(() => exhibit.querySelector('.stage__start')?.focus())
  }

  document.addEventListener('click', (event) => {
    const exhibit = event.target.closest('[data-stage]')
    if (!exhibit || !isPlainClick(event)) return

    if (event.target.closest('.stage__start')) {
      event.preventDefault()
      start(exhibit)
    } else if (event.target.closest('[data-stage-stop]')) {
      stop(exhibit)
    } else if (event.target.closest('[data-stage-fullscreen]')) {
      exhibit.querySelector('.stage').requestFullscreen?.().catch(() => {})
    }
  })

  // Interest in a live work: wake its server up.
  const interest = (event) => wake(event.target.closest?.('[data-wake]')?.dataset.wake)
  document.addEventListener('pointerover', interest)
  document.addEventListener('focusin', interest)

  // Opened straight on its own page: wake it now.
  document.querySelectorAll('[data-stage-kind="live"]').forEach((exhibit) => wake(exhibit.dataset.stage))
})()
