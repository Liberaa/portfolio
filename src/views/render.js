/**
 * Renders a page: fills src/views/pages/<page>.html, then wraps it in layout.html.
 *
 * Templates are plain HTML with {{ placeholders }}. A placeholder is filled from
 * `data`: plain text is escaped, and markup built with the `html` helper is
 * inserted as markup. A placeholder with no matching value throws an error,
 * so typos show up immediately during development.
 */
const fs = require('fs')
const path = require('path')

const config = require('../config')
const { toHtml, trusted, html } = require('../utils/html')
const { getSite } = require('../services/siteService')
const { STYLESHEET, assetUrl } = require('../services/assetService')
const { getTheme } = require('../utils/theme')
const seo = require('./seo')
const siteHeader = require('./components/header')
const siteFooter = require('./components/footer')

const PLACEHOLDER = /\{\{\s*(\w+)\s*\}\}/g
const templateCache = new Map()

// Both cuts of Fraunces are used above the fold, so start loading them with the CSS.
const FONTS = ['/fonts/fraunces.woff2', '/fonts/fraunces-italic.woff2']
// Every page gets the theme switch.
const BASE_SCRIPTS = ['/js/theme.js']

function readTemplate(relativePath) {
  if (config.isProduction && templateCache.has(relativePath)) {
    return templateCache.get(relativePath)
  }
  const template = fs.readFileSync(path.join(config.paths.views, relativePath), 'utf8')
  templateCache.set(relativePath, template)
  return template
}

function fill(template, data, templateName) {
  return template.replace(PLACEHOLDER, (match, key) => {
    if (!Object.hasOwn(data, key)) {
      throw new Error(`Template "${templateName}" uses {{ ${key} }} but no value was provided.`)
    }
    return toHtml(data[key])
  })
}

/**
 * @param {import('express').Response} res
 * @param {string} page         File name in views/pages, without ".html".
 * @param {object} [options]
 * @param {string} [options.title]        Page title; the site name is added after it.
 * @param {string} [options.description]  Meta description; defaults to site.json "description".
 * @param {string} [options.nav]          Which nav item is current: "work" | "about".
 * @param {string[]} [options.scripts]    Browser scripts to load, e.g. ["/js/lightbox.js"].
 * @param {number} [options.status]       HTTP status, default 200.
 * @param {object} [options.share]        Link previews: { image: share card name (default "site"), type: "website" | "article" }.
 * @param {Function} [options.structuredData]  (baseUrl) => schema.org data for search engines.
 * @param {object} [options.data]         Values for the page's {{ placeholders }}.
 */
function renderPage(res, page, options = {}) {
  const { title, description, nav = null, scripts = [], status = 200, share = {}, structuredData, data = {} } = options
  const site = getSite()
  const req = res.req

  const content = fill(readTemplate(`pages/${page}.html`), data, `pages/${page}.html`)

  const defaultTitle = site.role ? `${site.fullName} — ${site.role}` : site.fullName
  const documentTitle = title ? `${title} — ${site.name}` : defaultTitle
  const metaDescription = description || site.description

  // Error pages stay out of search results; every other page gets share and search tags.
  let seoTags = html`<meta name="robots" content="noindex">`
  if (status < 400) {
    const base = seo.baseUrl(req, site)
    seoTags = seo.headTags({
      base,
      path: req.path,
      title: documentTitle,
      description: metaDescription,
      siteName: site.name,
      image: seo.shareImage(share.image),
      type: share.type,
      structuredData: structuredData?.(base),
    })
  }

  const document = fill(
    readTemplate('layout.html'),
    {
      theme: getTheme(req),
      title: documentTitle,
      description: metaDescription,
      seo: seoTags,
      favicon: assetUrl('/images/favicon.svg'),
      fontPreloads: FONTS.map(
        (font) => html`<link rel="preload" href="${assetUrl(font)}" as="font" type="font/woff2" crossorigin>`,
      ),
      stylesheet: assetUrl(STYLESHEET),
      scripts: [...BASE_SCRIPTS, ...scripts].map((src) => html`<script src="${assetUrl(src)}" defer></script>`),
      bodyClass: `page-${page}`,
      header: siteHeader(site, nav),
      content: trusted(content),
      footer: siteFooter(site),
    },
    'layout.html',
  )

  // The page depends on the theme cookie, so caches must not mix themes.
  res.vary('Cookie')
  res.status(status).type('html').send(document)
}

module.exports = { renderPage }
