/**
 * Share cards: 1200 × 630 pages that `npm run share-images` turns into the
 * PNG previews shown when a link to the portfolio is pasted into LinkedIn,
 * Teams, Slack or an email. Only available while developing.
 *
 *   /share-card          the site: your name, role and three works
 *   /share-card/:slug    one project
 */
const { html } = require('../utils/html')
const { getSite } = require('../services/siteService')
const projectService = require('../services/projectService')
const { STYLESHEET, assetUrl } = require('../services/assetService')
const { brandMark } = require('../views/components/header')

const CARD_CSS = `
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-rows: auto 1fr auto;
    column-gap: 64px;
    padding: 56px 72px 52px;
  }
  .card__brand { grid-column: 1 / -1; display: flex; align-items: center; gap: 12px; }
  .card__brand .brand__name { font-size: 26px; }
  .card__brand .brand__tag { font-size: 13px; }
  .card__text { align-self: center; }
  .card__eyebrow { font-size: 15px; }
  .card__title {
    margin-top: 18px;
    font-weight: 300;
    line-height: 0.9;
    letter-spacing: -0.05em;
    word-spacing: 0.1em;
    text-wrap: balance;
  }
  .card__lead {
    max-width: 30ch;
    margin-top: 22px;
    font-family: var(--font-serif);
    font-size: 30px;
    font-style: italic;
    font-weight: 300;
    line-height: 1.25;
    color: var(--color-ink-soft);
  }
  .card__foot {
    grid-column: 1 / -1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 20px;
    border-top: 1px solid var(--color-line);
    font-size: 15px;
  }
  .card__dot { display: inline-block; margin-right: 12px; background: var(--color-available); }
  .card__dot::after { display: none; }
  .card__wall { position: relative; isolation: isolate; grid-row: 2; grid-column: 2; align-self: center; display: flex; align-items: flex-start; gap: 26px; }
  .card__wall::before {
    content: "";
    position: absolute;
    inset: -30% -25%;
    z-index: -1;
    background: radial-gradient(closest-side, var(--light-wash), transparent);
  }
  .card__wall .frame { --frame-width: 10px; }
  .card__wall--one .frame { width: 440px; }
  .card__wall--many .frame { width: 190px; }
  .card__wall--many .frame:nth-child(2) { margin-top: 64px; }
  .card__wall .frame__mat { padding: 8%; }
`

function card(site, { eyebrow, title, lead, covers }) {
  const titleSize = title.length > 18 ? 84 : title.length > 11 ? 112 : 168
  const domain = site.url.replace(/^https?:\/\//, '')
  const foot = [site.availability, site.location].filter(Boolean).join(' · ')

  return html`<!DOCTYPE html>
<html lang="sv" data-theme="light">
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="${assetUrl(STYLESHEET)}">
  <style>${CARD_CSS}</style>
</head>
<body>
  <div class="card__brand brand">
    ${brandMark(site)}
    <span class="brand__name">${site.name}</span>
    <span class="brand__tag">Portfölj</span>
  </div>

  <div class="card__text">
    <p class="card__eyebrow eyebrow">${eyebrow}</p>
    <h1 class="card__title" style="font-size: ${titleSize}px">${title}</h1>
    ${lead ? html`<p class="card__lead">${lead}</p>` : ''}
  </div>

  <div class="card__wall ${covers.length > 1 ? 'card__wall--many' : 'card__wall--one'}">
    ${covers.map(
      (cover, i) => html`
      <div class="frame frame--${cover.frame}" style="--rx: 0deg; --ry: ${covers.length > 1 ? 0 : -4 + i}deg">
        <div class="frame__mat"><img class="frame__image" src="${cover.src}" alt=""></div>
      </div>`,
    )}
  </div>

  <div class="card__foot">
    <span>${site.availability ? html`<span class="hero__dot card__dot" aria-hidden="true"></span>` : ''}${foot}</span>
    <span class="eyebrow">${domain}</span>
  </div>
</body>
</html>`
}

function send(res, page) {
  res.type('html').send(String(page))
}

async function site(req, res) {
  const site = getSite()
  const projects = await projectService.getProjects()
  send(
    res,
    card(site, {
      eyebrow: 'Portfölj — utvalda verk',
      title: site.name,
      lead: site.role,
      covers: projects
        .filter((project) => project.featured)
        .slice(0, 3)
        .map((project) => ({ src: project.cover.src, frame: project.frame })),
    }),
  )
}

async function project(req, res, next) {
  const entry = await projectService.getProject(req.params.slug)
  if (!entry?.project.cover) return next()
  const { project } = entry
  send(
    res,
    card(getSite(), {
      eyebrow: [`Nr ${project.number}`, project.category, project.year].filter(Boolean).join(' · '),
      title: project.title,
      lead: project.summary,
      covers: [{ src: project.cover.src, frame: project.frame }],
    }),
  )
}

module.exports = { site, project }
