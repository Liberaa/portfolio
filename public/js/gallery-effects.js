/**
 * Pointer effects for the gallery wall (mouse / trackpad only):
 *  - each frame tilts towards the pointer, with a glass glare that follows it
 *  - a round "View" label follows the pointer over works
 * Skipped on touch screens and for visitors who prefer reduced motion.
 */
(() => {
  const canHover = matchMedia('(hover: hover) and (pointer: fine)')
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const artworks = document.querySelectorAll('.artwork')
  if (!artworks.length || !canHover.matches || reduceMotion.matches) return

  const MAX_TILT = 7 // degrees
  const clamp = (value) => Math.min(1, Math.max(0, value))

  /* ---------- Tilt + glare ---------- */

  artworks.forEach((artwork) => {
    const frame = artwork.querySelector('.frame')
    let request = 0

    artwork.addEventListener('pointermove', (event) => {
      const box = frame.getBoundingClientRect()
      const x = clamp((event.clientX - box.left) / box.width)
      const y = clamp((event.clientY - box.top) / box.height)

      cancelAnimationFrame(request)
      request = requestAnimationFrame(() => {
        frame.style.setProperty('--ry', `${((x - 0.5) * MAX_TILT * 2).toFixed(2)}deg`)
        frame.style.setProperty('--rx', `${((0.5 - y) * MAX_TILT * 1.6).toFixed(2)}deg`)
        frame.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`)
        frame.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`)
      })
    })

    artwork.addEventListener('pointerleave', () => {
      cancelAnimationFrame(request)
      frame.style.removeProperty('--rx')
      frame.style.removeProperty('--ry')
    })
  })

  /* ---------- "View" cursor label ---------- */

  const label = document.createElement('div')
  label.className = 'cursor-label'
  label.setAttribute('aria-hidden', 'true')
  label.textContent = 'View'
  document.body.append(label)
  document.documentElement.classList.add('has-cursor-label')

  let x = 0
  let y = 0
  let targetX = 0
  let targetY = 0
  let active = false
  let moving = false

  function follow() {
    x += (targetX - x) * 0.22
    y += (targetY - y) * 0.22
    label.style.translate = `${x}px ${y}px`

    if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.3) {
      requestAnimationFrame(follow)
    } else {
      moving = false
    }
  }

  function setActive(value) {
    if (value === active) return
    active = value
    label.classList.toggle('is-active', active)
  }

  const isOverArtwork = (element) =>
    Boolean(element?.closest?.('.artwork')) && !document.querySelector('dialog[open]')

  document.addEventListener('pointermove', (event) => {
    targetX = event.clientX
    targetY = event.clientY

    const overArtwork = isOverArtwork(event.target)
    if (overArtwork && !active) {
      // Appear right under the pointer instead of flying in from the last spot.
      x = targetX
      y = targetY
    }
    setActive(overArtwork)

    if (!moving) {
      moving = true
      requestAnimationFrame(follow)
    }
  })

  // Scrolling moves the page under a still pointer: check what is under it now.
  window.addEventListener(
    'scroll',
    () => {
      if (active) setActive(isOverArtwork(document.elementFromPoint(targetX, targetY)))
    },
    { passive: true },
  )

  document.documentElement.addEventListener('pointerleave', () => setActive(false))
  document.addEventListener('click', () => setActive(false))
})()
