/**
 * Reads content/site.json: your name, intro text and contact links.
 * In development the file is re-read on every request so edits show on refresh.
 */
const fs = require('fs')
const config = require('../config')
const { isSafeUrl } = require('../utils/url')

const DEFAULTS = {
  name: 'Portfolio',
  role: '',
  intro: '',
  description: '',
  email: '',
  social: [],
}

let cached = null

function readSite() {
  const data = JSON.parse(fs.readFileSync(config.paths.siteFile, 'utf8'))
  const social = Array.isArray(data.social) ? data.social : []

  return {
    ...DEFAULTS,
    ...data,
    social: social.filter((link) => link && link.label && isSafeUrl(link.url)),
  }
}

function getSite() {
  if (!config.isProduction) return readSite()
  cached ??= readSite()
  return cached
}

module.exports = { getSite }
