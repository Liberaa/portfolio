/**
 * The home page: an intro and the gallery wall of all projects.
 */
const { renderPage } = require('../views/render')
const { getSite } = require('../services/siteService')
const projectService = require('../services/projectService')
const projectGrid = require('../views/components/projectGrid')
const categoryFilter = require('../views/components/categoryFilter')

function eyebrowText(projects) {
  const range = projectService.getYearRange(projects)
  if (!range) return 'Selected works'
  const years = range.from === range.to ? range.from : `${range.from}–${range.to}`
  return `Selected works ${years}`
}

function countText(count) {
  return `${count} ${count === 1 ? 'work' : 'works'}`
}

async function index(req, res) {
  const site = getSite()
  const projects = await projectService.getProjects()

  renderPage(res, 'home', {
    nav: 'work',
    scripts: ['/js/gallery-filter.js', '/js/project-viewer.js', '/js/lightbox.js'],
    data: {
      eyebrow: eyebrowText(projects),
      name: site.name,
      role: site.role,
      intro: site.intro,
      count: countText(projects.length),
      filters: categoryFilter(projectService.getCategories(projects)),
      gallery: projectGrid(projects),
    },
  })
}

module.exports = { index }
