# Portfolio

A gallery-style portfolio website, in Swedish. Every project hangs on the wall
as a framed work with a museum label; clicking one opens it right there on top
of the gallery, without leaving the page.

It is built to be read by recruiters: who you are, whether you are available,
your CV and how to reach you are all on the first screen, every project is a
short case study, and links shared on LinkedIn or Teams show a proper preview.

Light mode is the gallery by day. Dark mode is the gallery at night: the walls
go dark and every work hangs under its own spotlight.

Built with **Node.js**, **Express**, plain **HTML** and **CSS**, and a little
browser JavaScript. No build step, no framework.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000, restarts when server code changes
```

`npm start` runs it without watching (use this in production).

## Folder structure

```
├── server.js                 Starts the HTTP server
├── content/                  ← Everything you edit to change what the site shows
│   ├── site.json             Name, role, availability, CV, contact links
│   ├── about.json            The About page: bio, experience, education, skills, quotes
│   └── projects/
│       ├── _template/        Copy this to start a new project (ignored by the site)
│       └── <project-name>/   One folder per project
│           ├── project.json  Title, year, description, links…
│           └── cover.svg     The cover image + any other images
├── public/                   Files sent to the browser as-is
│   ├── css/
│   │   ├── main.css          Imports all the files below, in order
│   │   │                     (the server bundles them into one file)
│   │   ├── base/             Fonts, reset, design tokens (both themes), typography
│   │   ├── layout/           Header, footer, page container, wall texture
│   │   ├── components/       Frame, labels, buttons, filters, theme switch,
│   │   │                     viewer, lightbox, cursor, view transitions
│   │   └── pages/            Styles for one page each
│   ├── js/
│   │   ├── theme.js          Light / dark switch (every page)
│   │   ├── gallery-filter.js Category buttons
│   │   ├── gallery-effects.js 3D tilt, glass glare and the "Visa" cursor
│   │   ├── project-viewer.js Opens projects in place, frame flies in and out
│   │   └── lightbox.js       Full-screen detail images
│   ├── files/                Create it and put your CV here (cv.pdf)
│   ├── fonts/                Fraunces (self-hosted, SIL Open Font License)
│   └── images/               Favicon and other site images
│       └── share/            Link preview images (made by npm run share-images)
├── scripts/
│   └── share-images.js       Makes the link preview images
└── src/                      The server
    ├── app.js                Express setup: security headers, static files, routes
    ├── config/               Port, environment and folder paths
    ├── routes/               URL → controller
    ├── controllers/          Gathers data for a page and renders it
    ├── services/             Reads content/ (projects and site settings);
    │                         assetService bundles and fingerprints CSS, JS, fonts
    ├── middleware/           404 page, error page, project images, cached assets
    ├── utils/                Safe HTML escaping, URL helpers
    └── views/
        ├── layout.html       The <html> shell shared by every page
        ├── pages/            One HTML template per page
        ├── components/       Reusable pieces of markup (header, cards, …)
        └── render.js         Fills {{ placeholders }} in the templates
```

## Adding a project

1. Copy `content/projects/_template` and rename the copy, for example
   `content/projects/weather-app`. The folder name becomes the URL
   (`/projects/weather-app`), so use lowercase letters, numbers and dashes.
2. Put your images in that folder (`.jpg`, `.png`, `.webp`, `.svg`, `.gif` or `.avif`).
   Images are sent exactly as they are, so keep them light: around 2000 px wide
   at most, saved as `.webp` or a compressed `.jpg` (a few hundred KB each).
3. Edit `project.json` and set `"draft": false`.

That's it: no code changes. In development the site picks up changes on refresh.

| Field         | Required | What it does                                                         |
| ------------- | -------- | -------------------------------------------------------------------- |
| `title`       | yes      | Project name                                                         |
| `cover`       | yes      | `{ "src": "cover.jpg", "alt": "…" }`: the framed image               |
| `year`        |          | Shown on the label; also used for sorting                            |
| `category`    |          | Shown on the label and used for the filter buttons                   |
| `summary`     |          | One sentence on the gallery label                                    |
| `role`        |          | What you did                                                         |
| `team`        |          | "Soloprojekt", "4 personer" …                                        |
| `duration`    |          | How long it took: "6 veckor"                                         |
| `tools`       |          | Technologies; shown as tags, and the first four on the gallery label |
| `description` |          | List of paragraphs (the first is shown larger)                       |
| `challenge`   |          | Case study I: the problem, and what made it hard                     |
| `contributions` |        | Case study II: what you did, one item per line                       |
| `outcome`     |          | Case study III: the result                                           |
| `metrics`     |          | Key figures in large type: `{ "value": "1,2 s", "label": "laddtid" }` |
| `images`      |          | Extra images: `{ "src", "alt", "caption" }`, open in a lightbox     |
| `links`       |          | Buttons: `{ "label": "Se live", "url": "https://…" }`               |
| `frame`       |          | `"black"`, `"oak"` or `"white"`; alternates automatically if left out |
| `order`       |          | Lower numbers hang first; otherwise newest year first                |
| `draft`       |          | `true` hides the project from the site                               |

If a `project.json` has a mistake, that project is skipped and the reason is
printed in the terminal. The rest of the site keeps working.

Recruiters skim, so lead with the result: what you built, for whom, and what
came of it. Numbers in `metrics` (users, speed, grade, size) catch the eye
first. The six sample projects, including their figures and results, are
invented: replace them with your own work before the site goes live.

## Making it yours

`content/site.json`:

| Field          | What it does                                                                 |
| -------------- | ---------------------------------------------------------------------------- |
| `name`, `role`, `intro` | The big name, your title and the introduction on the home page   |
| `availability` | "Öppen för jobb …": shown with a green light at the top. Leave empty to hide |
| `location`     | Where you are based: on the home page and the About page                     |
| `cv`           | `/files/cv.pdf` (put the file in `public/files/`) or a link. Adds "Ladda ner CV" buttons |
| `url`          | Your domain, e.g. `https://lukas.se`: used for link previews and the sitemap |
| `email`, `social` | Contact links, shown in the footer and on the About page               |
| `portrait`     | `{ "src": "/images/me.jpg", "alt": "…" }`: a framed photo on the About page  |

`content/about.json` fills the About page: `bio` (paragraphs), `experience` and
`education` (`{ "period", "title", "place", "text" }`), `skills`
(`{ "group", "items": [] }`) and `testimonials` (`{ "quote", "name", "role" }`).
Any list you leave empty is not shown.

**Link previews.** When someone pastes a link to the portfolio into LinkedIn,
Teams, Slack or an email, they see a card with your name and work. Make the
cards with:

```bash
npm run share-images
```

It uses Chrome or Edge (set `CHROME_PATH` for another Chromium browser) and
saves the images in `public/images/share/`. Run it again after changing your
name, role or projects, and commit the images.

**Colours and fonts:** `public/css/base/variables.css`. Every colour is
  written as `light-dark(<day>, <night>)`, so each one has a value for both themes.

## How it works

**Light and dark mode.** The site follows the visitor's system setting until
they use the switch. Their choice is stored in a `theme` cookie, so the server
renders the right theme straight away (no white flash). The switch is a real
form (`POST /theme`), so it also works without JavaScript; with JavaScript, the
new theme is revealed as a circle of light growing out of the switch.

**Projects open in place.** When a framed work is clicked, `project-viewer.js`
fetches that project's page and shows its content in a panel over the gallery,
while the frame flies off the wall into the panel (and back to its spot on
close). The address bar changes to `/projects/<name>`, so the link can be
shared, and the browser's back button closes the panel. Opening a project URL
directly (from a shared link or Google) shows the full project page.

**Fast by design.** The server joins all CSS into one file and gives every
CSS, JavaScript and font file a URL with a content hash
(`/js/theme.f67693da2f.js`). Browsers keep those files for a year, and the URL
changes the moment the file does, so returning visitors only download the page
itself. Every animation moves things with `transform` and `opacity` only, which
the GPU handles without repainting, and the page does no work at all while
nobody touches it.

**Found by search engines.** Every page has a canonical URL, Open Graph tags
and schema.org data (a `Person` with your skills and links, and a
`CreativeWork` per project). `/sitemap.xml` lists every page and `/robots.txt`
points to it. Set `url` in `site.json` once you have a domain.

**Progressive enhancement.** The animations use View Transitions and
scroll-driven animations. Browsers without them get the same site with simpler
motion, and visitors who prefer reduced motion get no animation at all.

## Deploying

Any Node.js host works (Render, Railway, Fly.io, a VPS…):

- Build command: `npm install`
- Start command: `npm start`
- Environment variables: `NODE_ENV=production` (the host usually sets `PORT`)

A domain with your name (e.g. `lukas.se` or `lukas.dev`) looks far more
professional to recruiters than a hosting subdomain. After connecting it, set
`url` in `site.json`, run `npm run share-images`, and add the site to Google
Search Console with the sitemap.

In production, content and templates are cached in memory, so restart the app
after changing content (redeploying does this automatically).
