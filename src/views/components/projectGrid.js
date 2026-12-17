const { html } = require('../../utils/html')
const { imageAttrs, loopVideo } = require('./projectImage')

const CARD_TOOLS = 4
// How wide a cover is shown on the wall (see .gallery__grid in pages/home.css):
// 7 or 5 of 12 columns on wide screens, the full width on phones.
const WALL_SIZES = '(min-width: 90rem) 42rem, (min-width: 48rem) 52vw, 92vw'

/**
 * One work on the wall: the screenshot floating on a tinted backdrop, and
 * under it the title, category, year, one line about it and what it is made with.
 * The tint comes from the project's "frame" setting (black, oak or white).
 */
function projectCard(project, index) {
  const meta = [project.category, project.year].filter(Boolean).join(' · ')

  const picture = project.video
    ? loopVideo(project.video, project.cover, { className: 'frame__image' })
    : html`<img class="frame__image"${imageAttrs(project.cover, WALL_SIZES)} alt="${project.cover.alt}"
             loading="${index < 2 ? 'eager' : 'lazy'}" decoding="async">`

  return html`
  <li class="artwork work" data-category="${project.categoryKey}" data-slug="${project.slug}" data-tone="${project.frame}"${wakeAttr(project)}>
    <div class="frame frame--screen">
      ${picture}
    </div>
    <div class="work__caption">
      <div class="work__head">
        <h3 class="work__title">
          <span class="work__number" aria-hidden="true">${project.number}</span>
          <a class="artwork__link" href="${project.url}" data-project-link>${project.title}</a>
          <span class="work__arrow" aria-hidden="true">↗</span>
        </h3>
        <p class="work__meta">${project.stage ? interactiveBadge('work__badge') : ''}${meta}</p>
      </div>
      ${project.summary ? html`<p class="work__summary">${project.summary}</p>` : ''}
      ${project.tools.length
        ? html`<ul class="tag-list work__tools" role="list" aria-label="Teknik">${project.tools.slice(0, CARD_TOOLS).map((tool) => html`<li>${tool}</li>`)}</ul>`
        : ''}
    </div>
  </li>`
}

/** "Interaktiv": the work can be tried right here (see stage in projectDetails). */
function interactiveBadge(className) {
  return html`<span class="${className}">Interaktiv</span>`
}

/** A live site on a free server may be asleep: the page wakes it when a visitor shows interest. */
function wakeAttr(project) {
  return project.stage?.kind === 'live' ? html` data-wake="${project.stage.url}"` : ''
}

/** The whole gallery wall. */
function projectGrid(projects) {
  if (!projects.length) {
    return html`<p class="gallery__empty">Inga verk visas just nu. Titta in snart igen.</p>`
  }
  return html`<ol class="gallery__grid" role="list">${projects.map(projectCard)}</ol>`
}

module.exports = projectGrid
module.exports.interactiveBadge = interactiveBadge
module.exports.wakeAttr = wakeAttr
