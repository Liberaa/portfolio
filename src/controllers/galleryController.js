/**
 * The home page: an intro and the gallery wall of all projects.
 */
const { renderPage } = require('../views/render')
const { getSite, getAbout } = require('../services/siteService')
const projectService = require('../services/projectService')
const projectGrid = require('../views/components/projectGrid')
const categoryFilter = require('../views/components/categoryFilter')
const { splitLetters, heroEyebrow, heroActions, exhibitionFacts } = require('../views/components/hero')
const { personSchema } = require('../views/seo')

function yearsText(projects) {
  const range = projectService.getYearRange(projects)
  if (!range) return ''
  return range.from === range.to ? String(range.from) : `${range.from}–${range.to}`
}

async function index(req, res) {
  const site = getSite()
  const projects = await projectService.getProjects()
  const categories = projectService.getCategories(projects)
  const years = yearsText(projects)

  renderPage(res, 'home', {
    nav: 'work',
    scripts: ['/js/gallery-filter.js', '/js/gallery-effects.js', '/js/project-viewer.js', '/js/lightbox.js'],
    structuredData: (base) => personSchema(site, base, getAbout()),
    data: {
      eyebrow: heroEyebrow(site, years),
      name: splitLetters(site.name),
      role: site.role,
      intro: site.intro,
      actions: heroActions(site),
      facts: exhibitionFacts({ location: site.location, count: projects.length, categories, years }),
      total: String(projects.length).padStart(2, '0'),
      count: `${projects.length} verk`,
      filters: categoryFilter(categories, projects.length),
      gallery: projectGrid(projects),
    },
  })
}

module.exports = { index }
