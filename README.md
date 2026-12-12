# Portfolio

A gallery-style portfolio website. Every project hangs on the wall as a framed
work with a museum label; clicking one opens it right there on top of the
gallery, without leaving the page.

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
│   │   ├── base/             Reset, design tokens (colours, fonts), typography
│   │   ├── layout/           Header, footer, page container
│   │   ├── components/       Frame, labels, buttons, filters, viewer, lightbox
│   │   └── pages/            Styles for one page each
│   ├── js/                   Gallery filter, project viewer, image lightbox
│   └── images/               Favicon and other site images
└── src/                      The server
    ├── app.js                Express setup: security headers, static files, routes
    ├── config/               Port, environment and folder paths
    ├── routes/               URL → controller
    ├── controllers/          Gathers data for a page and renders it
    ├── services/             Reads content/ (projects and site settings)
    ├── middleware/           404 page, error page, project image serving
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
- **About page text:** `src/views/pages/about.html`
- **Colours and fonts:** `public/css/base/variables.css`

## How projects open "in place"

The gallery page loads `public/js/project-viewer.js`. When a framed work is
clicked, it fetches that project's page, takes out the project content and
shows it in a panel over the gallery. The address bar changes to
`/projects/<name>`, so the link can be shared, and the browser's back button
closes the panel again. Opening a project URL directly (from a shared link or
Google) shows the full project page, which also keeps the site working without
JavaScript.

## Deploying

Any Node.js host works (Render, Railway, Fly.io, a VPS…):

- Build command: `npm install`
- Start command: `npm start`
- Environment variables: `NODE_ENV=production` (the host usually sets `PORT`)

In production, content and templates are cached in memory, so restart the app
after changing content (redeploying does this automatically).
