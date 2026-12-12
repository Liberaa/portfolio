# Portfolio

A gallery-style portfolio website. Every project hangs on the wall as a framed
work with a museum label; clicking one opens it right there on top of the
gallery, without leaving the page.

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
│   ├── site.json             Your name, intro text, email and social links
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
│   │   ├── gallery-effects.js 3D tilt, glass glare and the "View" cursor
│   │   ├── project-viewer.js Opens projects in place, frame flies in and out
│   │   └── lightbox.js       Full-screen detail images
│   ├── fonts/                Fraunces (self-hosted, SIL Open Font License)
│   └── images/               Favicon and other site images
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
| `tools`       |          | List of tools/technologies                                           |
| `description` |          | List of paragraphs (the first is shown larger)                       |
| `images`      |          | Extra images: `{ "src", "alt", "caption" }`, open in a lightbox     |
| `links`       |          | Buttons: `{ "label": "Live site", "url": "https://…" }`             |
| `frame`       |          | `"black"`, `"oak"` or `"white"`; alternates automatically if left out |
| `order`       |          | Lower numbers hang first; otherwise newest year first                |
| `draft`       |          | `true` hides the project from the site                               |

If a `project.json` has a mistake, that project is skipped and the reason is
printed in the terminal. The rest of the site keeps working.

## Making it yours

- **Name, intro, contact:** `content/site.json`
- **Portrait on the About page:** put a photo in `public/images/` and add
  `"portrait": { "src": "/images/me.jpg", "alt": "Portrait of …" }` to `site.json`
- **About page text:** `src/views/pages/about.html`
- **Colours and fonts:** `public/css/base/variables.css`. Every colour is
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

**Progressive enhancement.** The animations use View Transitions and
scroll-driven animations. Browsers without them get the same site with simpler
motion, and visitors who prefer reduced motion get no animation at all.

## Deploying

Any Node.js host works (Render, Railway, Fly.io, a VPS…):

- Build command: `npm install`
- Start command: `npm start`
- Environment variables: `NODE_ENV=production` (the host usually sets `PORT`)

In production, content and templates are cached in memory, so restart the app
after changing content (redeploying does this automatically).
