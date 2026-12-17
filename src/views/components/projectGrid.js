const { html } = require('../../utils/html')
const { imageAttrs, loopVideo } = require('./projectImage')

// How wide a cover is shown in a folder (see components/desk.css).
const FOLDER_SIZES = '(min-width: 75rem) 9rem, 40vw'

/**
 * Where each folder lies on the desktop, as [left, top] in percent of the desk.
 * They ring the terminal in the middle. Works beyond the last spot follow on
 * from the first. desk.js lets visitors drag them somewhere else.
 */
const SPOTS = [
  [4, 7], [17, 30], [72, 6], [85, 30], [9, 64], [74, 66],
  [27, 74], [89, 70], [44, 3], [52, 80], [3, 38], [60, 3],
]

/**
 * One work on the desktop: a folder with the cover tucked inside like a sheet
 * of paper, and its name under it. The folder's colour follows the project's
 * "frame" setting (black, oak or white).
 */
function projectCard(project, index) {
  const [left, top] = SPOTS[index % SPOTS.length]
  const meta = [project.category, project.year].filter(Boolean).join(' · ')

  const picture = project.video
    ? loopVideo(project.video, project.cover, { className: 'frame__image' })
    : html`<img class="frame__image"${imageAttrs(project.cover, FOLDER_SIZES)} alt="${project.cover.alt}"
             loading="lazy" decoding="async">`

  return html`
  <li class="artwork folder" data-category="${project.categoryKey}" data-slug="${project.slug}" data-tone="${project.frame}"
      style="--x: ${left}%; --y: ${top}%"${wakeAttr(project)}>
    <div class="folder__icon">
      <span class="folder__back" aria-hidden="true"></span>
      <div class="frame folder__paper">${picture}</div>
      <span class="folder__front" aria-hidden="true"></span>
    </div>
    <p class="folder__name">
      <a class="artwork__link" href="${project.url}" data-project-link>${project.slug}</a>
      ${project.stage ? interactiveBadge('folder__badge') : ''}
    </p>
    <p class="folder__meta"><span class="visually-hidden">${project.title}, </span>${meta}</p>
  </li>`
}

/**
 * The terminal in the middle of the desk: "pwd" says where you are, "ls" lists
 * the folders. Its names are shortcuts for the mouse; keyboard and screen
 * readers use the folders themselves.
 */
function terminal(projects) {
  const prompt = (path) => html`<span class="terminal__prompt">lukas@stockholm <span class="terminal__path">${path}</span> %</span>`
  return html`
  <div class="terminal" aria-hidden="true">
    <div class="terminal__bar"><span class="terminal__dots"><i></i><i></i><i></i></span>zsh — utställningen</div>
    <div class="terminal__body">
      <p class="terminal__line">${prompt('~')} cd utställningen</p>
      <p class="terminal__line">${prompt('~/utställningen')} pwd</p>
      <p class="terminal__line terminal__out">/Users/lukas/utställningen</p>
      <p class="terminal__line">${prompt('~/utställningen')} ls</p>
      <p class="terminal__line terminal__out terminal__ls">${projects.map(
        (project) => html`<a href="${project.url}" data-project-link data-ls="${project.slug}" tabindex="-1">${project.slug}/</a>`,
      )}</p>
      <p class="terminal__line">${prompt('~/utställningen')} <span class="terminal__cursor"></span></p>
    </div>
  </div>`
}

/** "Interaktiv": the work can be tried right here (see stage in projectDetails). */
function interactiveBadge(className) {
  return html`<span class="${className}">Interaktiv</span>`
}

/** A live site on a free server may be asleep: the page wakes it when a visitor shows interest. */
function wakeAttr(project) {
  return project.stage?.kind === 'live' ? html` data-wake="${project.stage.url}"` : ''
}

/** The whole desk: a window with the folders spread around a terminal. */
function projectGrid(projects) {
  if (!projects.length) {
    return html`<p class="gallery__empty">Inga verk visas just nu. Titta in snart igen.</p>`
  }
  return html`
  <div class="desk">
    <div class="desk__bar">
      <span class="desk__dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <p class="desk__title">~/utställningen <span class="desk__count">${projects.length} mappar</span></p>
      <p class="desk__hint">Dra mapparna · klicka för att öppna</p>
    </div>
    <div class="desk__surface">
      ${terminal(projects)}
      <ol class="gallery__grid desk__folders" role="list">${projects.map(projectCard)}</ol>
    </div>
  </div>`
}

module.exports = projectGrid
module.exports.interactiveBadge = interactiveBadge
module.exports.wakeAttr = wakeAttr
