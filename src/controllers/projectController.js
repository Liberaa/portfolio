/**
 * A single project page: /projects/:slug
 */
const { html } = require('../utils/html')
const { renderPage } = require('../views/render')
const projectService = require('../services/projectService')
const details = require('../views/components/projectDetails')

async function show(req, res, next) {
  const entry = await projectService.getProject(req.params.slug)
  if (!entry) return next() // Unknown project → 404 page.

  const { project, previous, following } = entry

  renderPage(res, 'project', {
    title: project.title,
    description: project.summary,
    nav: 'work',
    scripts: project.images.length ? ['/js/lightbox.js'] : [],
    data: {
      number: project.number,
      category: project.category,
      projectTitle: project.title,
      summary: project.summary ? html`<p class="project__summary">${project.summary}</p>` : '',
      exhibit: details.exhibit(project),
      description: details.description(project),
      wallLabel: details.wallLabel(project),
      gallery: details.detailGallery(project),
      adjacent: details.adjacentNav(previous, following),
    },
  })
}

module.exports = { show }
