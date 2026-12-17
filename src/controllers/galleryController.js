/**
 * The home page: an intro, the wall of featured works and the archive of the rest.
 */
const { html } = require('../utils/html')
const { renderPage } = require('../views/render')
const { getSite, getAbout } = require('../services/siteService')
const projectService = require('../services/projectService')
const projectGrid = require('../views/components/projectGrid')
const archiveSection = require('../views/components/archiveList')
const { splitLetters, heroEyebrow, heroAvatar, heroActions, exhibitionFacts, materials, skillShowcase } = require('../views/components/hero')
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
  const wall = projects.filter((project) => project.featured)
  const archive = projects.filter((project) => !project.featured)

  renderPage(res, 'home', {
    nav: 'work',
    scripts: [
      '/js/gallery-filter.js',
      '/js/gallery-effects.js',
      '/js/project-viewer.js',
      '/js/lightbox.js',
      // Interactive works and films, if any project has them (they can be opened in the viewer).
      ...(projects.some((project) => project.stage) ? ['/js/stage.js'] : []),
      ...(projects.some((project) => project.video) ? ['/js/loops.js'] : []),
    ],
    structuredData: (base) => personSchema(site, base, getAbout()),
    data: {
      eyebrow: heroEyebrow(site, years),
      avatar: heroAvatar(site),
      name: splitLetters(site.name),
      role: site.role,
      intro: site.intro,
      actions: heroActions(site),
      materials: materials(site.stack),
      showcase: skillShowcase(site.highlights, projects),
      facts: exhibitionFacts({
        location: site.location,
        count: projects.length,
        categories,
        areas: site.areas,
        education: site.education,
        studying: site.studying,
        stackShown: site.stack.length > 0,
      }),
      total: String(wall.length).padStart(2, '0'),
      wallNote: archive.length
        ? html`Ett urval. <a class="gallery__more" href="#archive">${archive.length} fler verk i magasinet <span aria-hidden="true">↓</span></a>`
        : 'Alla verk i samlingen.',
      gallery: projectGrid(wall),
      archive: archiveSection(archive, projectService.getCategories(archive)),
    },
  })
}

module.exports = { index }
