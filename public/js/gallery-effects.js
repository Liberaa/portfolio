/**
 * Pointer effects for the gallery wall (mouse / trackpad only):
 *  - each frame tilts towards the pointer, with a glass glare that follows it
 *  - a round "Visa" (view) label follows the pointer over works
 * Skipped on touch screens and for visitors who prefer reduced motion.
 *
 * Performance: the event listeners only note where the pointer is. The real
 * work runs at most once per frame in update(), which first measures and then
 * writes styles, so the browser never has to redo layout halfway through.
 */
(() => {
  const grid = document.querySelector('.gallery__grid')
  const canHover = matchMedia('(hover: hover) and (pointer: fine)')
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  if (!grid || !canHover.matches || reduceMotion.matches) return

  const MAX_TILT = 7 // degrees
  const FOLLOW = 0.22 // share of the remaining distance the label covers each frame
  const clamp = (value) => Math.min(1, Math.max(0, value))

  const label = document.createElement('div')
  label.className = 'cursor-label'
  label.setAttribute('aria-hidden', 'true')
  label.textContent = 'Visa'
  document.body.append(label)
  document.documentElement.classList.add('has-cursor-label')

  const pointer = { x: 0, y: 0 }
  const labelAt = { x: 0, y: 0 }
  let hovered = null // the artwork under the pointer
  let tilted = null // the frame that currently has a tilt
  let showLabel = false
  let labelShown = false
  let moved = false // the pointer moved since the last update
  let scrolled = false // the page moved under the pointer since the last update
  let request = 0

  const artworkAt = (element) => element?.closest?.('.artwork') ?? null
  const schedule = () => {
    request ||= requestAnimationFrame(update)
  }

  /** The frame's box on screen, without its tilt (so the tilt never feeds back into itself). */
  function frameBox(artwork, frame) {
    const box = artwork.getBoundingClientRect()
    return {
      left: box.left + frame.offsetLeft,
      top: box.top + frame.offsetTop,
      width: frame.offsetWidth,
      height: frame.offsetHeight,
    }
  }

  function update() {
    request = 0

    // 1. Measure.
    if (scrolled) {
      scrolled = false
      const under = artworkAt(document.elementFromPoint(pointer.x, pointer.y))
      hovered = under && grid.contains(under) ? under : null
      showLabel &&= Boolean(hovered)
      moved = true
    }
    const frame = hovered?.querySelector('.frame') ?? null
    const box = frame && moved ? frameBox(hovered, frame) : null
    moved = false

    // 2. Write.
    if (tilted && tilted !== frame) {
      tilted.style.removeProperty('--rx')
      tilted.style.removeProperty('--ry')
      tilted = null
    }
    if (box) {
      const x = clamp((pointer.x - box.left) / box.width)
      const y = clamp((pointer.y - box.top) / box.height)
      frame.style.setProperty('--ry', `${((x - 0.5) * MAX_TILT * 2).toFixed(2)}deg`)
      frame.style.setProperty('--rx', `${((0.5 - y) * MAX_TILT * 1.6).toFixed(2)}deg`)
      frame.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`)
      frame.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`)
      tilted = frame
    }

    if (showLabel !== labelShown) {
      if (showLabel) {
        // Appear right under the pointer instead of flying in from the last spot.
        labelAt.x = pointer.x
        labelAt.y = pointer.y
      }
      labelShown = showLabel
      label.classList.toggle('is-active', showLabel)
    }

    // The hidden label stays put; it jumps to the pointer when it next appears.
    const distance = Math.abs(pointer.x - labelAt.x) + Math.abs(pointer.y - labelAt.y)
    if (labelShown && distance > 0.3) {
      labelAt.x += (pointer.x - labelAt.x) * FOLLOW
      labelAt.y += (pointer.y - labelAt.y) * FOLLOW
      label.style.translate = `${labelAt.x}px ${labelAt.y}px`
      schedule()
    }
  }

  document.addEventListener(
    'pointermove',
    (event) => {
      pointer.x = event.clientX
      pointer.y = event.clientY
      const artwork = artworkAt(event.target)
      hovered = artwork && grid.contains(artwork) ? artwork : null
      showLabel = Boolean(hovered)
      moved = true
      schedule()
    },
    { passive: true },
  )

  // Scrolling moves the page under a still pointer: check what is under it now.
  window.addEventListener(
    'scroll',
    () => {
      if (!hovered) return
      scrolled = true
      schedule()
    },
    { passive: true },
  )

  document.documentElement.addEventListener('pointerleave', () => {
    hovered = null
    showLabel = false
    schedule()
  })

  // A click opens the work: the label steps aside until the pointer moves again.
  document.addEventListener('click', () => {
    showLabel = false
    schedule()
  })
})()
