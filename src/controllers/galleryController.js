/**
 * The home page: an intro and the gallery wall of all projects.
 */
const { renderPage } = require('../views/render')
const { getSite } = require('../services/siteService')
const projectService = require('../services/projectService')
const projectGrid = require('../views/components/projectGrid')
const categoryFilter = require('../views/components/categoryFilter')
const { splitLetters, exhibitionFacts } = require('../views/components/hero')

function yearsText(projects) {
  const range = projectService.getYearRange(projects)
  if (!range) return ''
  return range.from === range.to ? String(range.from) : `${range.from}–${range.to}`
}

function countText(count) {
  return `${count} ${count === 1 ? 'work' : 'works'}`
}

async function index(req, res) {
  const site = getSite()
  const projects = await projectService.getProjects()
  const categories = projectService.getCategories(projects)
  const years = yearsText(projects)

  renderPage(res, 'home', {
    nav: 'work',
    scripts: ['/js/gallery-filter.js', '/js/gallery-effects.js', '/js/project-viewer.js', '/js/lightbox.js'],
    data: {
      eyebrow: years ? `Portfolio — selected works ${years}` : 'Portfolio — selected works',
      name: splitLetters(site.name),
      role: site.role,
      intro: site.intro,
      facts: exhibitionFacts({ count: projects.length, categories, years }),
      total: String(projects.length).padStart(2, '0'),
      count: countText(projects.length),
      filters: categoryFilter(categories, projects.length),
      gallery: projectGrid(projects),
    },
  })
}

module.exports = { index }
