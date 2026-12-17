const { html } = require('../../utils/html')

/**
 * Splits text into one span per letter so CSS can animate them in one by one.
 * Screen readers get the plain text instead of single letters.
 */
function splitLetters(text) {
  let index = 0
  const words = text.split(/\s+/).filter(Boolean)

  return html`<span class="visually-hidden">${text}</span><span class="split" aria-hidden="true">${words.map(
    (word, w) =>
      html`${w > 0 ? ' ' : ''}<span class="split__word">${Array.from(word).map(
        (char) => html`<span class="split__char" style="--i:${index++}">${char}</span>`,
      )}</span>`,
  )}</span>`
}

/** The line above the name: "open to work" (with a green light) or the exhibition title. */
function heroEyebrow(site, years) {
  if (site.availability) {
    return html`<p class="hero__eyebrow eyebrow hero__eyebrow--available"><span class="hero__dot" aria-hidden="true"></span>${site.availability}</p>`
  }
  const title = years ? `Portfölj — utvalda verk ${years}` : 'Portfölj — utvalda verk'
  return html`<p class="hero__eyebrow eyebrow"><span class="hero__dot" aria-hidden="true"></span>${title}</p>`
}

/** A round photo beside the name, the way a profile shows one. Uses the square crop when there is one. */
function heroAvatar(site) {
  const src = site.portrait?.avatar || site.portrait?.src
  if (!src) return ''
  return html`<img class="hero__avatar" src="${src}" alt="${site.portrait.alt || site.fullName}" width="400" height="400" fetchpriority="high">`
}

/** What a recruiter looks for first: the CV, a way to get in touch and the code. */
function heroActions(site) {
  const contactUrl = site.email ? `mailto:${site.email}` : '#contact'
  const github = site.social.find((link) => /github\.com/i.test(link.url))
  return html`
  <div class="hero__actions">
    ${site.cv
      ? html`<a class="button" href="${site.cv}" download>Ladda ner CV <span aria-hidden="true">↓</span></a>`
      : ''}
    <a class="button${site.cv ? ' button--ghost' : ''}" href="${contactUrl}">Kontakta mig</a>
    ${github
      ? html`<a class="button button--ghost" href="${github.url}" rel="noopener" target="_blank">Koden på GitHub <span aria-hidden="true">↗</span></a>`
      : ''}
  </div>`
}

/**
 * Exhibition-style facts next to the intro: where you are, works, what you do
 * and your education. "areas" in site.json wins over the list of categories.
 */
function exhibitionFacts({ location, count, categories, areas, education, studying, stackShown = false }) {
  const rows = [
    ['Baserad i', location],
    ['Verk', String(count).padStart(2, '0')],
    // With a materials label on the page, the areas would only repeat it, so they show only when set
    ['Områden', areas || (stackShown ? '' : categories.map((category) => category.label).join(', '))],
    ['Utbildning', education],
    ['Läser nu', studying],
  ].filter(([, value]) => value)

  return html`
  <dl class="facts">
    ${rows.map(([term, value]) => html`<div class="facts__row"><dt>${term}</dt><dd>${value}</dd></div>`)}
  </dl>`
}

/**
 * A museum label for the materials: what the works are made of, next to the name,
 * so the first screen already says what you can build with.
 */
function materials(stack) {
  if (!stack.length) return ''
  return html`
  <aside class="materials wall-label" aria-labelledby="materials-title">
    <p id="materials-title" class="materials__title">Material</p>
    <dl class="materials__list">
      ${stack.map(
        (group) => html`<div class="materials__row"><dt>${group.label}</dt><dd>${group.items.map(
          (item, i) => html`${i ? html`<span class="materials__dot" aria-hidden="true">·</span>` : ''}<span>${item}</span>`,
        )}</dd></div>`,
      )}
    </dl>
  </aside>`
}

/**
 * Skills next to the work that proves them. Each card opens its project in the viewer.
 * Highlights that name a project which is not in the collection are left out.
 */
function skillShowcase(highlights, projects) {
  const bySlug = new Map(projects.map((project) => [project.slug, project]))
  const cards = highlights
    .map((item) => ({ ...item, work: bySlug.get(item.project) }))
    .filter((item) => item.work)
  if (!cards.length) return ''

  return html`
  <section class="showcase container" aria-labelledby="showcase-heading">
    <header class="showcase__head">
      <p class="eyebrow">Kompetens</p>
      <h2 id="showcase-heading" class="showcase__title">Det jag kan, <em>och var du ser det</em></h2>
    </header>
    <ol class="showcase__grid" role="list">
      ${cards.map(
        (card) => html`
        <li>
          <a class="skill-card wall-label" href="/projects/${card.work.slug}" data-project-link>
            <p class="skill-card__work">Nr ${card.work.number} · ${card.work.title}</p>
            <h3 class="skill-card__title">${card.title}</h3>
            ${card.text ? html`<p class="skill-card__text">${card.text}</p>` : ''}
            ${card.tools.length ? html`<ul class="tag-list skill-card__tools" role="list">${card.tools.map((tool) => html`<li>${tool}</li>`)}</ul>` : ''}
            <span class="skill-card__cta">Se verket <span aria-hidden="true">→</span></span>
          </a>
        </li>`,
      )}
    </ol>
  </section>`
}

module.exports = { splitLetters, heroEyebrow, heroAvatar, heroActions, exhibitionFacts, materials, skillShowcase }
