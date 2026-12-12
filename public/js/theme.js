/**
 * Light / dark switch.
 *
 * The choice is saved in a cookie so the server renders the right theme on
 * the next page load (no flash). With View Transitions, the new theme is
 * revealed as a circle of light growing out of the switch.
 */
(() => {
  const root = document.documentElement
  const form = document.querySelector('[data-theme-form]')
  if (!form) return

  const button = form.querySelector('button')
  const systemDark = matchMedia('(prefers-color-scheme: dark)')
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')

  const currentTheme = () => root.dataset.theme || (systemDark.matches ? 'dark' : 'light')

  function updateButton() {
    button.setAttribute('aria-pressed', String(currentTheme() === 'dark'))
  }

  function save(theme) {
    const secure = location.protocol === 'https:' ? '; Secure' : ''
    document.cookie = `theme=${theme}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`
  }

  function apply(theme) {
    root.dataset.theme = theme
    save(theme)
    updateButton()
  }

  function revealFrom(x, y, theme) {
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

    root.classList.add('is-theme-switching')
    const transition = document.startViewTransition(() => apply(theme))

    transition.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 600, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
        )
      })
      .catch(() => {})

    transition.finished.finally(() => root.classList.remove('is-theme-switching'))
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    const next = currentTheme() === 'dark' ? 'light' : 'dark'

    if (!document.startViewTransition || reduceMotion.matches) {
      apply(next)
      return
    }

    const box = button.getBoundingClientRect()
    revealFrom(box.left + box.width / 2, box.top + box.height / 2, next)
  })

  button.setAttribute('aria-label', 'Mörkt läge')
  systemDark.addEventListener('change', updateButton)
  updateButton()
})()
