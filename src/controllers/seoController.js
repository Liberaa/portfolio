/**
 * Files for search engines: /sitemap.xml lists every page, /robots.txt points to it.
 */
const { escapeHtml } = require('../utils/html')
const { getSite } = require('../services/siteService')
const { getProjects } = require('../services/projectService')
const { baseUrl } = require('../views/seo')

async function sitemap(req, res) {
  const base = baseUrl(req, getSite())
  const projects = await getProjects()
  const paths = ['/', '/about', ...projects.map((project) => project.url)]

  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${escapeHtml(base + path)}</loc></url>`).join('\n')}
</urlset>
`)
}

function robots(req, res) {
  const base = baseUrl(req, getSite())
  res.type('text/plain').send(`User-agent: *
Allow: /

Sitemap: ${base}/sitemap.xml
`)
}

module.exports = { sitemap, robots }
