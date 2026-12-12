/**
 * The CV part of the About page, filled from content/about.json:
 * experience and education as timelines, skills as groups of tags,
 * and quotes from people you have worked with.
 * Each section is left out when its list is empty.
 */
const { html } = require('../../utils/html')

function timeline(id, title, entries) {
  if (!entries.length) return ''
  return html`
  <section class="cv-section" aria-labelledby="${id}">
    <h2 id="${id}" class="cv-section__title">${title}</h2>
    <ol class="timeline" role="list">
      ${entries.map(
        (entry) => html`
        <li class="timeline__entry">
          <p class="timeline__period">${entry.period}</p>
          <div class="timeline__body">
            <h3 class="timeline__title">${entry.title}</h3>
            ${entry.place ? html`<p class="timeline__place">${entry.place}</p>` : ''}
            ${entry.text ? html`<p class="timeline__text">${entry.text}</p>` : ''}
          </div>
        </li>`,
      )}
    </ol>
  </section>`
}

/** Experience and education side by side on wide screens. */
function history(about) {
  const experience = timeline('experience-heading', 'Erfarenhet', about.experience)
  const education = timeline('education-heading', 'Utbildning', about.education)
  if (!experience && !education) return ''
  return html`<div class="cv-history">${experience}${education}</div>`
}

function skills(about) {
  if (!about.skills.length) return ''
  return html`
  <section class="cv-section" aria-labelledby="skills-heading">
    <h2 id="skills-heading" class="cv-section__title">Kompetenser</h2>
    <div class="skills">
      ${about.skills.map(
        (group) => html`
        <div class="skills__group">
          ${group.group ? html`<h3 class="skills__title">${group.group}</h3>` : ''}
          <ul class="tag-list" role="list">${group.items.map((item) => html`<li>${item}</li>`)}</ul>
        </div>`,
      )}
    </div>
  </section>`
}

function testimonials(about) {
  if (!about.testimonials.length) return ''
  return html`
  <section class="cv-section" aria-labelledby="quotes-heading">
    <h2 id="quotes-heading" class="cv-section__title">Vad andra säger</h2>
    <div class="quotes">
      ${about.testimonials.map(
        (item) => html`
        <figure class="quote">
          <blockquote class="quote__text"><p>${item.quote}</p></blockquote>
          ${item.name
            ? html`<figcaption class="quote__by"><span class="quote__name">${item.name}</span>${item.role ? html`<span class="quote__role">${item.role}</span>` : ''}</figcaption>`
            : ''}
        </figure>`,
      )}
    </div>
  </section>`
}

module.exports = { history, skills, testimonials }
