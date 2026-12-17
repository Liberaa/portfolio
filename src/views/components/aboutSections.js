/**
 * The CV part of the About page, filled from content/about.json:
 * how you work, experience and education as timelines, skills as groups
 * of tags, and quotes from people you have worked with.
 * Each section is left out when its list is empty.
 *
 * `works` maps a project slug to { title, url }, so an entry can link to the
 * work that shows it. A slug that is not in the collection is skipped.
 */
const { html } = require('../../utils/html')

const pad = (number) => String(number).padStart(2, '0')

/** The facts a recruiter scans for first, right under the bio. */
function glance(about) {
  if (!about.glance.length) return ''
  return html`
  <section class="glance" aria-labelledby="glance-heading">
    <h2 id="glance-heading" class="glance__title">I korthet</h2>
    <dl class="glance__list">
      ${about.glance.map(
        (item) => html`
        <div class="glance__item">
          <dt>${item.label}</dt>
          <dd>${item.value}</dd>
        </div>`,
      )}
    </dl>
  </section>`
}

/** Habits a team cares about, each with links to the works that prove it. */
function approach(about, works) {
  if (!about.approach.length) return ''
  return html`
  <section class="cv-section approach" aria-labelledby="approach-heading">
    <h2 id="approach-heading" class="cv-section__title">Så jag arbetar</h2>
    <ol class="approach__list" role="list">
      ${about.approach.map((item, index) => {
        const proof = item.projects.map((slug) => works.get(slug)).filter(Boolean)
        return html`
        <li class="approach__item">
          <p class="approach__number" aria-hidden="true">${pad(index + 1)}</p>
          <h3 class="approach__title">${item.title}</h3>
          ${item.text ? html`<p class="approach__text">${item.text}</p>` : ''}
          ${proof.length
            ? html`<p class="approach__proof"><span class="approach__proof-label">Syns i</span>${proof.map(
              (work) => html`<a class="approach__work" href="${work.url}">${work.title}</a>`,
            )}</p>`
            : ''}
        </li>`
      })}
    </ol>
  </section>`
}

function timeline(id, title, entries, works) {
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
            ${entry.tools.length
              ? html`<ul class="tag-list timeline__tools" role="list">${entry.tools.map((tool) => html`<li>${tool}</li>`)}</ul>`
              : ''}
            ${works.get(entry.project)
              ? html`<a class="timeline__work" href="${works.get(entry.project).url}">Se ${works.get(entry.project).title} <span aria-hidden="true">→</span></a>`
              : ''}
          </div>
        </li>`,
      )}
    </ol>
  </section>`
}

/** Experience and education side by side on wide screens. */
function history(about, works = new Map()) {
  const experience = timeline('experience-heading', 'Erfarenhet', about.experience, works)
  const education = timeline('education-heading', 'Utbildning', about.education, works)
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

module.exports = { glance, approach, history, skills, testimonials }
