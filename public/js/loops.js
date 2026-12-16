/**
 * Films that loop in a frame (<video data-loop>): they play only while on
 * screen, so a wall of them costs nothing while scrolled away. Visitors who
 * prefer less motion, or who save data, keep seeing the still cover.
 */
(() => {
  if (!('IntersectionObserver' in window) || navigator.connection?.saveData) return
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')

  const observer = new IntersectionObserver((entries) => {
    for (const { target: video, isIntersecting } of entries) {
      if (isIntersecting && !reduceMotion.matches) {
        video.muted = true
        video.play().catch(() => {})
      } else {
        video.pause()
      }
    }
  }, { threshold: 0.35 })

  const watch = (root) => {
    root.querySelectorAll('video[data-loop]').forEach((video) => {
      if (video.dataset.watched) return
      video.dataset.watched = 'yes'
      observer.observe(video)
    })
  }

  watch(document)

  // Films inside the project viewer arrive later.
  new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) if (node.nodeType === 1) watch(node)
    }
  }).observe(document.body, { childList: true, subtree: true })

  reduceMotion.addEventListener('change', () => {
    if (reduceMotion.matches) document.querySelectorAll('video[data-loop]').forEach((video) => video.pause())
  })
})()
