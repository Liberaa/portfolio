/**
 * Building blocks for the single project page (views/pages/project.html).
 */
const { html } = require('../../utils/html')
const { linkAttrs, newTabMark } = require('../../utils/url')

const NUMERALS = ['I', 'II', 'III', 'IV']

/** The cover, hung large in its frame. Archive projects may have none. */
function exhibit(project) {
  if (!project.cover) return ''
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

/** Key figures in large type, e.g. "1,2 s — load time on 3G". */
function metrics(project) {
  if (!project.metrics.length) return ''
  return html`
  <dl class="metrics">
    ${project.metrics.map(
      (metric) => html`<div class="metric"><dt class="metric__label">${metric.label}</dt><dd class="metric__value">${metric.value}</dd></div>`,
    )}
  </dl>`
}

function description(project) {
  return project.description.map((paragraph) => html`<p>${paragraph}</p>`)
}

/** The case study: challenge → what I did → result, numbered like rooms in a museum. */
function caseStudy(project) {
  const parts = [
    project.challenge.length && { title: 'Utmaningen', body: project.challenge.map((p) => html`<p>${p}</p>`) },
    project.contributions.length && {
      title: 'Mitt bidrag',
      body: html`<ul class="case__list">${project.contributions.map((item) => html`<li>${item}</li>`)}</ul>`,
    },
    project.outcome.length && { title: 'Resultatet', body: project.outcome.map((p) => html`<p>${p}</p>`) },
  ].filter(Boolean)

  if (!parts.length) return ''
  return html`
  <div class="case">
    ${parts.map(
      (part, i) => html`
      <section class="case__part">
        <h2 class="case__title"><span class="case__numeral" aria-hidden="true">${NUMERALS[i]}</span>${part.title}</h2>
        ${part.body}
      </section>`,
    )}
  </div>`
}

/** The wall label next to the text: year, category, role, team, time, tech and links. */
function wallLabel(project) {
  const rows = [
    ['År', project.year],
    ['Kategori', project.category],
    ['Roll', project.role],
    ['Team', project.team],
    ['Tidsåtgång', project.duration],
  ].filter(([, value]) => value)

  return html`
  <dl class="label-list">
    ${rows.map(([term, value]) => html`<div><dt>${term}</dt><dd>${value}</dd></div>`)}
    ${project.tools.length
      ? html`<div><dt>Teknik</dt><dd><ul class="tag-list" role="list">${project.tools.map((tool) => html`<li>${tool}</li>`)}</ul></dd></div>`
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
    <h2 id="details-heading" class="section-title">Detaljer</h2>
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
  <nav class="adjacent container" aria-label="Fler verk">
    ${previous
      ? html`<a class="adjacent__link adjacent__link--prev" href="${previous.url}">
          <span class="adjacent__dir"><span aria-hidden="true">←</span> Föregående verk</span>
          <span class="adjacent__title">${previous.title}</span>
        </a>`
      : ''}
    ${following
      ? html`<a class="adjacent__link adjacent__link--next" href="${following.url}">
          <span class="adjacent__dir">Nästa verk <span aria-hidden="true">→</span></span>
          <span class="adjacent__title">${following.title}</span>
        </a>`
      : ''}
  </nav>`
}

module.exports = { exhibit, metrics, description, caseStudy, wallLabel, detailGallery, adjacentNav }
