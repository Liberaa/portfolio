const { html } = require('../../utils/html')

/**
 * The src, srcset, sizes, width and height of a project image's <img>.
 *
 * "sizes" tells the browser how wide the image will be shown before any CSS
 * has loaded, so it can pick the right copy from srcset straight away.
 * Width and height keep the image's space on the page while it loads.
 */
function imageAttrs(image, sizes) {
  const srcset = image.srcset ? html` srcset="${image.srcset}" sizes="${sizes}"` : ''
  const box = image.width && image.height ? html` width="${image.width}" height="${image.height}"` : ''
  return html` src="${image.src}"${srcset}${box}`
}

/**
 * A short silent film that loops in a frame, showing the cover until it plays.
 * public/js/loops.js plays it only while it is on screen, and never for
 * visitors who prefer less motion or save data.
 */
function loopVideo(video, cover, { className, preload = 'none', style = '' }) {
  const poster = cover ? html` poster="${cover.src}" aria-label="${cover.alt}"` : ''
  const box = cover?.width && cover?.height ? html` width="${cover.width}" height="${cover.height}"` : ''
  const css = style ? html` style="${style}"` : ''
  return html`<video class="${className}" muted loop playsinline disablepictureinpicture preload="${preload}" data-loop${poster}${box}${css}>
          <source src="${video.src}" type="${video.type}">
        </video>`
}

module.exports = { imageAttrs, loopVideo }
