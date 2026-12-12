/**
 * Building blocks for the single project page (views/pages/project.html).
 */
const { html } = require('../../utils/html')
const { linkAttrs, newTabMark } = require('../../utils/url')

/** The cover, hung large in its frame. */
function exhibit(project) {
  return html`
  <figure class="exhibit">
    <div class="frame frame--large frame--${project.frame}">
      <div class="frame__mat">
        <img class="frame__image frame__image--natural" src="${project.cover.src}"
             alt="${project.cover.alt}" fetchpriority="high">
      </div>
    </div>
  </figure>`
}

function description(project) {
  return project.description.map((paragraph) => html`<p>${paragraph}</p>`)
}

/** The wall label next to the text: year, category, role, tools and links. */
function wallLabel(project) {
  const rows = [
    ['Year', project.year],
    ['Category', project.category],
    ['Role', project.role],
  ].filter(([, value]) => value)

  return html`
  <dl class="label-list">
    ${rows.map(([term, value]) => html`<div><dt>${term}</dt><dd>${value}</dd></div>`)}
    ${project.tools.length
      ? html`<div><dt>Tools</dt><dd><ul class="tag-list" role="list">${project.tools.map((tool) => html`<li>${tool}</li>`)}</ul></dd></div>`
      : ''}
  </dl>
  ${project.links.length
    ? html`<div class="wall-label__links">
        ${project.links.map(
          (link, i) =>
            html`<a class="button${i > 0 ? ' button--ghost' : ''}" href="${link.url}"${linkAttrs(link.url)}>${link.label} ${newTabMark(link.url)}</a>`,
        )}
      </div>`
    : ''}`
}

/** Extra images; clicking one opens it in the lightbox (public/js/lightbox.js). */
function detailGallery(project) {
  if (!project.images.length) return ''

  return html`
  <section class="project__gallery container" aria-labelledby="details-heading">
    <h2 id="details-heading" class="section-title">Details</h2>
    <ul class="detail-grid" role="list">
      ${project.images.map(
        (image) => html`
        <li>
          <figure class="detail">
            <a class="detail__link" href="${image.src}" data-lightbox data-caption="${image.caption}">
              <img src="${image.src}" alt="${image.alt}" loading="lazy" decoding="async">
            </a>
            ${image.caption ? html`<figcaption class="detail__caption">${image.caption}</figcaption>` : ''}
          </figure>
        </li>`,
      )}
    </ul>
  </section>`
}

/** Previous / next work, so visitors can walk through the gallery. */
function adjacentNav(previous, following) {
  if (!previous && !following) return ''

  return html`
  <nav class="adjacent container" aria-label="More works">
    ${previous
      ? html`<a class="adjacent__link adjacent__link--prev" href="${previous.url}">
          <span class="adjacent__dir"><span aria-hidden="true">←</span> Previous work</span>
          <span class="adjacent__title">${previous.title}</span>
        </a>`
      : ''}
    ${following
      ? html`<a class="adjacent__link adjacent__link--next" href="${following.url}">
          <span class="adjacent__dir">Next work <span aria-hidden="true">→</span></span>
          <span class="adjacent__title">${following.title}</span>
        </a>`
      : ''}
  </nav>`
}

module.exports = { exhibit, description, wallLabel, detailGallery, adjacentNav }
