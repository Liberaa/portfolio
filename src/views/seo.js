/**
 * What search engines and link previews see.
 *
 *  - canonical URL, Open Graph and Twitter tags, so a link pasted into
 *    LinkedIn, Teams, Slack or an email shows a proper card with an image
 *  - structured data (schema.org), so Google knows the site is about a person
 *    and their work
 *
 * Absolute URLs use "url" from site.json. Set it once the site has its own
 * domain; until then the address of the current request is used.
 */
const fs = require('fs')
const path = require('path')

const config = require('../config')
const { html, trusted } = require('../utils/html')
const { assetUrl } = require('../services/assetService')

const SHARE_DIR = '/images/share'

/** "https://lukas.se", from site.json or else from the request. */
function baseUrl(req, site) {
  return site.url || `${req.protocol}://${req.get('host')}`
}

/** The share card for a page (made by `npm run share-images`), falling back to the site's card. */
function shareImage(name) {
  for (const file of [name, 'site']) {
    if (!file) continue
    const urlPath = `${SHARE_DIR}/${file}.png`
    if (fs.existsSync(path.join(config.paths.public, urlPath))) return assetUrl(urlPath)
  }
  return ''
}

/** JSON inside <script>: a "</script>" in the content must not end the element. */
const jsonForScript = (data) => trusted(JSON.stringify(data).replace(/</g, '\\u003c'))

/**
 * All <head> tags for sharing and search.
 * @param {object} options
 * @param {string} options.base        Absolute site URL, no trailing slash.
 * @param {string} options.path        Path of this page, e.g. "/projects/orbit".
 * @param {string} options.title       Full document title.
 * @param {string} options.description
 * @param {string} [options.image]     Site path of the share image.
 * @param {string} [options.type]      "website" or "article".
 * @param {object|object[]} [options.structuredData]
 */
function headTags({ base, path: pagePath, title, description, siteName, image, type = 'website', structuredData }) {
  const url = base + pagePath
  const imageUrl = image ? base + image : ''

  return html`
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="${type}">
  <meta property="og:locale" content="sv_SE">
  <meta property="og:site_name" content="${siteName}">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  ${imageUrl
    ? html`<meta property="og:image" content="${imageUrl}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${imageUrl}">`
    : html`<meta name="twitter:card" content="summary">`}
  ${structuredData ? html`<script type="application/ld+json">${jsonForScript(structuredData)}</script>` : ''}`
}

/* ---------- schema.org ---------- */

function person(site, base, about) {
  return {
    '@type': 'Person',
    '@id': `${base}/#person`,
    name: site.fullName,
    ...(site.fullName !== site.name && { alternateName: site.name }),
    url: `${base}/`,
    ...(site.role && { jobTitle: site.role }),
    ...(site.email && { email: `mailto:${site.email}` }),
    ...(site.portrait?.src && { image: base + site.portrait.src }),
    ...(site.location && { address: { '@type': 'PostalAddress', addressLocality: site.location } }),
    ...(site.social.length && { sameAs: site.social.map((link) => link.url).filter((url) => /^https?:/i.test(url)) }),
    ...(about?.skills.length && { knowsAbout: about.skills.flatMap((group) => group.items) }),
  }
}

/** Home and About: the person behind the portfolio. */
function personSchema(site, base, about) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      person(site, base, about),
      {
        '@type': 'WebSite',
        '@id': `${base}/#website`,
        url: `${base}/`,
        name: `${site.fullName} — portfölj`,
        inLanguage: 'sv-SE',
        author: { '@id': `${base}/#person` },
      },
    ],
  }
}

/** A project page: one creative work by that person. */
function projectSchema(project, site, base, image) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    url: base + project.url,
    inLanguage: 'sv-SE',
    ...(project.summary && { description: project.summary }),
    ...(project.year && { dateCreated: project.year }),
    ...(project.tools.length && { keywords: project.tools.join(', ') }),
    ...(image && { image: base + image }),
    creator: person(site, base),
  }
}

module.exports = { baseUrl, shareImage, headTags, personSchema, projectSchema }
