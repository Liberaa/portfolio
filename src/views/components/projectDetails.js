/**
 * Building blocks for the single project page (views/pages/project.html).
 */
const { html } = require('../../utils/html')
const { linkAttrs, newTabMark } = require('../../utils/url')
const { imageAttrs, loopVideo } = require('./projectImage')

const NUMERALS = ['I', 'II', 'III', 'IV']

// How wide the detail images are shown: one, two or three columns (see .detail-grid).
const DETAIL_SIZES =
  '(min-width: 90rem) 23.5rem, (min-width: 71rem) calc(33vw - 4.5rem), (min-width: 46rem) calc(50vw - 5.5rem), calc(100vw - 5rem)'
// A wide image ("wide": true) spans the whole row: the page's width.
const WIDE_DETAIL_SIZES = '(min-width: 86rem) 78.5rem, calc(100vw - 4rem)'

/**
 * How wide the exhibit is shown: the page's width inside the frame, but no
 * taller than 72% of the screen (see .frame__image--natural) and never
 * larger than the image itself. The image takes its size from this, so each
 * limit errs on the large side and the CSS has the final say.
 */
function exhibitSizes({ width, height }) {
  const limits = ['82vw', '70rem']
  if (width && height) limits.push(`${((72 * width) / height).toFixed(1)}vh`, `${width}px`)
  return `min(${limits.join(', ')})`
}

/**
 * The cover (or its film), hung large in its frame. Archive projects may have none.
 *
 * An interactive work (see "stage" in projectService) gets a Start button on
 * the picture: public/js/stage.js then runs the project itself inside the
 * frame. Without JavaScript the button simply opens the project in a new tab.
 */
function exhibit(project) {
  const { cover, video, stage } = project
  if (!cover && !video && !stage) return ''

  const picture = cover || video ? exhibitPicture(project) : html`<div class="stage__blank"><span>${project.title}</span></div>`
  const frame = (inner) => html`
    <div class="frame frame--large frame--${project.frame || 'black'}">
      <div class="frame__mat">${inner}</div>
    </div>`

  if (!stage) return html`<figure class="exhibit">${frame(picture)}</figure>`

  const live = stage.kind === 'live'
  return html`
  <figure class="exhibit exhibit--interactive" data-stage="${stage.url}" data-stage-kind="${stage.kind}"
          data-stage-title="${project.title}"${live ? html` data-wake="${stage.url}"` : ''}>
    ${frame(html`
      <div class="stage">
        ${picture}
        <a class="stage__start" href="${stage.url}"${linkAttrs(stage.url)}>
          <span class="stage__play" aria-hidden="true"></span>
          Starta<span class="visually-hidden"> ${project.title} här</span>
        </a>
      </div>`)}
    <figcaption class="stage__bar">
      <p class="stage__note"><span class="stage__badge">Interaktiv</span> ${live ? 'Körs live: prova direkt i ramen.' : 'Prova direkt i ramen.'}</p>
      <p class="stage__tools">
        <button class="stage__tool" type="button" data-stage-fullscreen hidden>Helskärm</button>
        <a class="stage__tool" href="${stage.url}" target="_blank" rel="noopener">Öppna i ny flik <span aria-hidden="true">↗</span></a>
        <button class="stage__tool" type="button" data-stage-stop hidden>Stäng</button>
      </p>
    </figcaption>
  </figure>`
}

/** The large cover, or the film that loops in its place (with the cover shown until it plays). */
function exhibitPicture(project) {
  const { cover, video } = project
  if (video) return loopVideo(video, cover, { className: 'frame__image frame__image--natural', preload: 'metadata', style: cover ? naturalCapStyle(cover) : '' })
  return html`<img class="frame__image frame__image--natural"${imageAttrs(cover, exhibitSizes(cover))}
             alt="${cover.alt}" fetchpriority="high"${naturalCap(cover)}>`
}

/**
 * The exhibit is never shown larger than the image itself: a small
 * screenshot stays crisp instead of being blown up to fill the frame.
 */
function naturalCap(image) {
  const style = naturalCapStyle(image)
  return style ? html` style="${style}"` : ''
}

function naturalCapStyle(image) {
  return image.srcset && image.width ? `max-width: min(100%, ${image.width}px)` : ''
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
        <li${image.wide ? html` class="detail-grid__wide"` : ''}>
          <figure class="detail">
            <a class="detail__link" href="${image.full}" data-lightbox data-caption="${image.caption}">
              <img${imageAttrs(image, image.wide ? WIDE_DETAIL_SIZES : DETAIL_SIZES)} alt="${image.alt}" loading="lazy" decoding="async">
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
