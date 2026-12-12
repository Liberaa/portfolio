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

/** Exhibition-style facts next to the intro: works, disciplines, years. */
function exhibitionFacts({ count, categories, years }) {
  const rows = [
    ['Works', String(count).padStart(2, '0')],
    ['Disciplines', categories.map((category) => category.label).join(', ')],
    ['Years', years],
  ].filter(([, value]) => value)

  return html`
  <dl class="facts">
    ${rows.map(([term, value]) => html`<div class="facts__row"><dt>${term}</dt><dd>${value}</dd></div>`)}
  </dl>`
}

module.exports = { splitLetters, exhibitionFacts }
