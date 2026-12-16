/**
 * A single project page: /projects/:slug
 * The same page is also loaded into the gallery's project viewer.
 */
const { html } = require('../utils/html')
const { renderPage } = require('../views/render')
const { getSite } = require('../services/siteService')
const projectService = require('../services/projectService')
const details = require('../views/components/projectDetails')
const { shareImage, projectSchema } = require('../views/seo')

async function show(req, res, next) {
  const entry = await projectService.getProject(req.params.slug)
  if (!entry) return next() // Unknown project → 404 page.

  const { project, previous, following, total } = entry
  const totalText = String(total).padStart(2, '0')
  const site = getSite()
  // A short archive entry may have nothing but its wall label (year, tech, links).
  const hasText = [project.description, project.challenge, project.contributions, project.outcome].some((part) => part.length)

  renderPage(res, 'project', {
    title: project.title,
    description: project.summary,
    nav: 'work',
    scripts: [
      ...(project.images.length ? ['/js/lightbox.js'] : []),
      ...(project.stage ? ['/js/stage.js'] : []),
      ...(project.video ? ['/js/loops.js'] : []),
    ],
    share: { image: project.slug, type: 'article' },
    structuredData: (base) => projectSchema(project, site, base, shareImage(project.slug)),
    data: {
      slug: project.slug,
      position: `Nr ${project.number} / ${totalText}`,
      number: project.number,
      eyebrow: [`Nr ${project.number}`, project.category, project.year].filter(Boolean).join(' · '),
      projectTitle: project.title,
      summary: project.summary ? html`<p class="project__summary">${project.summary}</p>` : '',
      exhibit: details.exhibit(project),
      metrics: details.metrics(project),
      description: details.description(project),
      caseStudy: details.caseStudy(project),
      bodyClass: hasText ? '' : ' project__body--label-only',
      wallLabel: details.wallLabel(project),
      gallery: details.detailGallery(project),
      adjacent: details.adjacentNav(previous, following),
    },
  })
}

module.exports = { show }
