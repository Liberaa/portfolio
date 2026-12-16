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

module.exports = { imageAttrs }
