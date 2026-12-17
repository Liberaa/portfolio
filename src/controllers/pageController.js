/**
 * Simple content pages. Add new ones here and in routes/index.js.
 */
const { html } = require('../utils/html')
const { renderPage } = require('../views/render')
const { getSite, getAbout } = require('../services/siteService')
const projectService = require('../services/projectService')
const contactList = require('../views/components/contactList')
const aboutSections = require('../views/components/aboutSections')
const { heroActions } = require('../views/components/hero')
const { personSchema } = require('../views/seo')

/** Optional framed portrait: set "portrait": { "src": "/images/me.jpg", "alt": "…" } in site.json. */
function portrait(site) {
  if (!site.portrait?.src) return ''
  return html`
  <figure class="portrait">
    <div class="frame frame--oak">
      <div class="frame__mat">
        <img class="frame__image portrait__image" src="${site.portrait.src}" alt="${site.portrait.alt || ''}" width="720" height="900">
      </div>
    </div>
  </figure>`
}

async function about(req, res) {
  const site = getSite()
  const content = getAbout()
  const projects = await projectService.getProjects()
  const works = new Map(projects.map((project) => [project.slug, { title: project.title, url: project.url }]))

  renderPage(res, 'about', {
    title: 'Om mig',
    nav: 'about',
    structuredData: (base) => personSchema(site, base, content),
    data: {
      name: site.name,
      bio: content.bio.map((paragraph) => html`<p>${paragraph}</p>`),
      portrait: portrait(site),
      contact: contactList(site),
      cv: site.cv
        ? html`<a class="button wall-label__cv" href="${site.cv}" download>Ladda ner CV <span aria-hidden="true">↓</span></a>`
        : '',
      glance: aboutSections.glance(content),
      actions: heroActions(site),
      approach: aboutSections.approach(content, works),
      history: aboutSections.history(content, works),
      skills: aboutSections.skills(content),
      testimonials: aboutSections.testimonials(content),
    },
  })
}

module.exports = { about }
