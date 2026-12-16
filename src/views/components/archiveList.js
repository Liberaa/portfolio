const { html } = require('../../utils/html')
const { linkAttrs, newTabMark } = require('../../utils/url')
const categoryFilter = require('./categoryFilter')
const { interactiveBadge, wakeAttr } = require('./projectGrid')

const TECH_SHOWN = 4

/**
 * "Ur magasinet": every work that is not hung on the wall, as a compact
 * register (number, title, field, tech, year), like a museum's catalogue
 * of what is kept in storage. A cover image is optional here, so older or
 * smaller projects can be listed with just a title and a link.
 *
 * The title link is stretched over the whole row (opens the project); links
 * to code or a live demo sit on top of it and lead off the site.
 */
function archiveRow(project) {
  const tech = project.tools.slice(0, TECH_SHOWN).join(', ')

  return html`
  <li class="archive__item" data-category="${project.categoryKey}" data-slug="${project.slug}"${wakeAttr(project)}>
    <span class="archive__number" aria-hidden="true">${project.number}</span>
    <div class="archive__work">
      <h3 class="archive__title">
        <a class="archive__link" href="${project.url}" data-project-link>${project.title}</a>${project.stage ? interactiveBadge('archive__badge') : ''}
      </h3>
      ${project.summary ? html`<p class="archive__summary">${project.summary}</p>` : ''}
      ${project.links.length
        ? html`<ul class="archive__links" role="list">
        ${project.links.map(
          (link) => html`<li><a class="archive__out" href="${link.url}"${linkAttrs(link.url)}>${link.label} ${newTabMark(link.url)}</a></li>`,
        )}
      </ul>`
        : ''}
    </div>
    <p class="archive__field"><span class="visually-hidden">Område: </span>${project.category}</p>
    <p class="archive__tech">${tech ? html`<span class="visually-hidden">Teknik: </span>${tech}` : ''}</p>
    <p class="archive__year">${project.year ? html`<span class="visually-hidden">År: </span>${project.year}` : ''}</p>
  </li>`
}

/**
 * The whole section: heading, category filters and the register.
 * The column headings are for sighted visitors; screen readers get a label per cell.
 */
function archiveSection(projects, categories) {
  if (!projects.length) return ''
  return html`
<section class="archive container" id="archive" aria-labelledby="archive-heading">
  <header class="gallery__head">
    <h2 id="archive-heading" class="gallery__title">Ur magasinet <sup class="gallery__total">${String(projects.length).padStart(2, '0')}</sup></h2>
    ${categoryFilter(categories, projects.length)}
    <p class="gallery__count" data-filter-status aria-live="polite">${projects.length} verk</p>
  </header>
  <div class="archive__columns" aria-hidden="true">
    <span>Nr</span><span>Verk</span><span>Område</span><span>Teknik</span><span>År</span>
  </div>
  <ol class="archive__list" role="list">${projects.map(archiveRow)}</ol>
</section>`
}

module.exports = archiveSection
