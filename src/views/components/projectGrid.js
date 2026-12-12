const { html } = require('../../utils/html')

/**
 * One framed artwork on the gallery wall, with its museum-style label.
 * The lamp is the spotlight that hangs above it (visible in dark mode).
 */
function projectCard(project, index) {
  const meta = [project.category, project.year].filter(Boolean).join(', ')

  return html`
  <li class="artwork" data-category="${project.categoryKey}" data-slug="${project.slug}">
    <span class="artwork__lamp" aria-hidden="true"></span>
    <div class="frame frame--${project.frame}">
      <div class="frame__mat">
        <img class="frame__image" src="${project.cover.src}" alt="${project.cover.alt}"
             loading="${index < 3 ? 'eager' : 'lazy'}" decoding="async">
      </div>
    </div>
    <div class="placard">
      <p class="placard__number">No. ${project.number}</p>
      <h3 class="placard__title"><a class="artwork__link" href="${project.url}">${project.title}</a></h3>
      ${meta ? html`<p class="placard__meta">${meta}</p>` : ''}
      ${project.summary ? html`<p class="placard__summary">${project.summary}</p>` : ''}
    </div>
  </li>`
}

/** The whole gallery wall. */
function projectGrid(projects) {
  if (!projects.length) {
    return html`<p class="gallery__empty">No works on display yet. Check back soon.</p>`
  }
  return html`<ol class="gallery__grid" role="list">${projects.map(projectCard)}</ol>`
}

module.exports = projectGrid
