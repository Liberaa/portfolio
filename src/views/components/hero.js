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

/** What a recruiter looks for first: the CV and a way to get in touch. */
function heroActions(site) {
  const contactUrl = site.email ? `mailto:${site.email}` : '#contact'
  return html`
  <div class="hero__actions">
    ${site.cv
      ? html`<a class="button" href="${site.cv}" download>Ladda ner CV <span aria-hidden="true">↓</span></a>`
      : ''}
    <a class="button${site.cv ? ' button--ghost' : ''}" href="${contactUrl}">Kontakta mig</a>
  </div>`
}

/**
 * Exhibition-style facts next to the intro: where you are, works, what you do
 * and your education. "areas" in site.json wins over the list of categories.
 */
function exhibitionFacts({ location, count, categories, areas, education, studying }) {
  const rows = [
    ['Baserad i', location],
    ['Verk', String(count).padStart(2, '0')],
    ['Områden', areas || categories.map((category) => category.label).join(', ')],
    ['Utbildning', education],
    ['Läser nu', studying],
  ].filter(([, value]) => value)

  return html`
  <dl class="facts">
    ${rows.map(([term, value]) => html`<div class="facts__row"><dt>${term}</dt><dd>${value}</dd></div>`)}
  </dl>`
}

module.exports = { splitLetters, heroEyebrow, heroActions, exhibitionFacts }
