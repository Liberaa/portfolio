/**
 * The exhibition desktop (see components/desk.css): on wide screens with a
 * mouse, folders can be dragged around the desk. A drag never opens the
 * work; a plain click still does. Where the visitor left them is kept for
 * the rest of the visit.
 */
(() => {
  const desk = document.querySelector('.desk')
  if (!desk) return

  const surface = desk.querySelector('.desk__surface')
  const folders = Array.from(desk.querySelectorAll('.folder'))

  /* ---------- Dragging ---------- */

  const canDrag = matchMedia('(min-width: 75rem) and (hover: hover) and (pointer: fine)')
  const STORE = 'desk-positions'
  const THRESHOLD = 5 // pixels before a press becomes a drag

  let saved = {}
  try {
    saved = JSON.parse(sessionStorage.getItem(STORE)) || {}
  } catch {
    saved = {}
  }

  const place = (folder, x, y) => {
    folder.style.setProperty('--x', `${x.toFixed(2)}%`)
    folder.style.setProperty('--y', `${y.toFixed(2)}%`)
  }

  for (const folder of folders) {
    const spot = saved[folder.dataset.slug]
    if (spot) place(folder, spot.x, spot.y)
    // The browser's own image drag would fight ours.
    folder.querySelectorAll('img, a').forEach((element) => element.setAttribute('draggable', 'false'))
  }

  const sync = () => desk.classList.toggle('can-drag', canDrag.matches)
  sync()
  canDrag.addEventListener('change', sync)

  let press = null // { folder, startX, startY, left, top, moved }
  let stack = 1
  let swallowClick = false

  surface.addEventListener('pointerdown', (event) => {
    if (!canDrag.matches || event.button !== 0) return
    const folder = event.target.closest('.folder')
    if (!folder) return
    const box = folder.getBoundingClientRect()
    const area = surface.getBoundingClientRect()
    press = {
      folder,
      startX: event.clientX,
      startY: event.clientY,
      left: box.left - area.left,
      top: box.top - area.top,
      moved: false,
    }
  })

  surface.addEventListener('pointermove', (event) => {
    if (!press) return
    const dx = event.clientX - press.startX
    const dy = event.clientY - press.startY
    if (!press.moved) {
      if (Math.hypot(dx, dy) < THRESHOLD) return
      press.moved = true
      press.folder.setPointerCapture(event.pointerId)
      press.folder.classList.add('is-dragging')
      press.folder.style.zIndex = String(++stack)
    }
    const area = surface.getBoundingClientRect()
    const width = press.folder.offsetWidth
    const height = press.folder.offsetHeight
    const left = Math.min(Math.max(press.left + dx, 0), area.width - width)
    const top = Math.min(Math.max(press.top + dy, 0), area.height - height)
    place(press.folder, (left / area.width) * 100, (top / area.height) * 100)
  })

  function release() {
    if (!press) return
    if (press.moved) {
      press.folder.classList.remove('is-dragging')
      swallowClick = true
      setTimeout(() => (swallowClick = false), 0)
      const x = parseFloat(press.folder.style.getPropertyValue('--x'))
      const y = parseFloat(press.folder.style.getPropertyValue('--y'))
      saved[press.folder.dataset.slug] = { x, y }
      try {
        sessionStorage.setItem(STORE, JSON.stringify(saved))
      } catch {
        // Private browsing: the folders simply go back on the next visit.
      }
    }
    press = null
  }

  surface.addEventListener('pointerup', release)
  surface.addEventListener('pointercancel', release)

  // A drag ends with a click on the folder's link: that click must not open the work.
  window.addEventListener('click', (event) => {
    if (!swallowClick) return
    swallowClick = false
    event.preventDefault()
    event.stopPropagation()
  }, true)
})()
