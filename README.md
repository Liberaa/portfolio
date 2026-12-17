# Portfolio

A gallery-style portfolio website, in Swedish. Your best projects hang on the
wall as framed works with museum labels ("Utställningen"); everything else is
listed below in a compact register ("Ur magasinet", from the storage room).
Clicking any work opens it right there on top of the gallery, without leaving
the page.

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
│       ├── _template/        Every field a project can have (ignored by the site)
│       └── <project-name>/   One folder per project
│           ├── project.json  Title, year, description, links…
│           ├── cover.svg     The cover image + any other images
│           ├── preview.mp4   Optional: a short film that loops in the frame
│           └── demo/         Optional: a built web project to run in the frame
├── public/                   Files sent to the browser as-is
│   ├── css/
│   │   ├── main.css          Imports all the files below, in order
│   │   │                     (the server bundles them into one file)
│   │   ├── base/             Fonts, reset, design tokens (both themes), typography
│   │   ├── layout/           Header, footer, page container, wall texture
│   │   ├── components/       Frame, labels, archive, buttons, filters, theme
│   │   │                     switch, viewer, lightbox, cursor, view transitions
│   │   └── pages/            Styles for one page each
│   ├── js/
│   │   ├── theme.js          Light / dark switch (every page)
│   │   ├── gallery-filter.js Category buttons in the archive
│   │   ├── gallery-effects.js 3D tilt, glass glare and the "Visa" cursor
│   │   ├── project-viewer.js Opens projects in place, frame flies in and out
│   │   ├── lightbox.js       Full-screen detail images
│   │   ├── stage.js          "Starta": runs a project inside its frame
│   │   └── loops.js          Plays project films while they are on screen
│   ├── files/                Create it and put your CV here (cv.pdf)
│   ├── fonts/                Fraunces (self-hosted, SIL Open Font License)
│   └── images/               Favicon and other site images
│       └── share/            Link preview images (made by npm run share-images)
├── scripts/
│   ├── new-project.js        Adds a project by asking a few questions
│   └── share-images.js       Makes the link preview images
└── src/                      The server
    ├── app.js                Express setup: security headers, static files, routes
    ├── config/               Port, environment and folder paths
    ├── routes/               URL → controller
    ├── controllers/          Gathers data for a page and renders it
    ├── services/             Reads content/ (projects and site settings);
    │                         assetService bundles and fingerprints CSS, JS, fonts;
    │                         imageService makes resized copies of project images
    ├── middleware/           404 page, error page, project images, demos, cached assets
    ├── utils/                Safe HTML escaping, URL helpers
    └── views/
        ├── layout.html       The <html> shell shared by every page
        ├── pages/            One HTML template per page
        ├── components/       Reusable pieces of markup (header, cards, …)
        └── render.js         Fills {{ placeholders }} in the templates
```

## Adding a project

```bash
npm run new-project
```

It asks for the title, year, category, a one-line summary, the tech and the
links, and creates `content/projects/<name>/project.json`. Paste the links as
they are, wherever the project lives: they are named from the address
(GitHub, GitLab, Bitbucket, itch.io, npm, PyPI, App Store …, or "Se live" for
any other website). No code changes; in development the site picks up changes
on refresh.

You can also make the folder by hand: create `content/projects/weather-app`
with a `project.json` in it. The folder name becomes the URL
(`/projects/weather-app`), so use lowercase letters, numbers and dashes.
`content/projects/_template/project.json` shows every field.

**The wall and the archive.** Projects with `"featured": true` hang framed on
the wall. Pick your strongest **3 or 6**: the wall is three works wide, and
those are the ones a recruiter actually opens, so give them a cover image and
the full case study. Every other project goes in the archive with its year,
category, tech and links, and needs no image or text at all: a title and a
link is enough. (Until any project is featured, every project with a cover
hangs on the wall.)

**Images.** Put them in the project's folder (`.jpg`, `.png`, `.webp`, `.avif`,
`.svg` or `.gif`), straight from your camera, phone or screenshot tool: no
need to shrink them first. The server makes WebP copies 480, 800, 1200, 1600
and 2400 px wide (never wider than the original) and each visitor's browser
downloads the one that fits their screen, so a phone gets a small file and a
large screen a sharp one. Phone photos are turned upright. SVG and GIF are sent
as they are.

| Field         | Required | What it does                                                         |
| ------------- | -------- | -------------------------------------------------------------------- |
| `title`       | yes      | Project name                                                         |
| `featured`    |          | `true` hangs it on the wall; otherwise it is listed in the archive   |
| `cover`       | wall     | `{ "src": "cover.jpg", "alt": "…" }`: the framed image               |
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
| `images`      |          | Extra images: `{ "src", "alt", "caption", "wide" }`, open in a lightbox. `"wide": true` gives a diagram the whole row |
| `links`       |          | `{ "url": "https://…" }`, named from the address; add `"label"` to choose the name |
| `live`        |          | Address of the running project: it can be started inside its frame  |
| `demo`        |          | Folder in the project folder with a built site (`index.html`) to run in the frame |
| `video`       |          | `"preview.mp4"` (or `.webm`): a short silent film that loops instead of the still cover |
| `frame`       |          | `"black"`, `"oak"` or `"white"`; alternates automatically if left out |
| `order`       |          | Lower numbers come first; otherwise newest year first                |
| `draft`       |          | `true` hides the project from the site                               |

If a `project.json` has a mistake, that project is skipped and the reason is
printed in the terminal. The rest of the site keeps working. A featured project
whose cover image is missing is listed in the archive until the image is there.

**Show the real thing.** A recruiter remembers the project they could try.
Three ways, depending on the project:

- **A website or app with a server** (Express, a database …): deploy it (Render,
  Railway, Fly.io) and set `live` to its address. The frame gets a **Starta**
  button that runs the site right there, with Fullscreen, Open in new tab and
  Close under it. The site must allow being shown in a frame (no
  `X-Frame-Options` or `frame-ancestors` that forbids it) and, if it has a
  login, its session cookie needs `SameSite=None; Secure; Partitioned`. Free
  servers fall asleep, so the page wakes the server up as soon as a visitor
  points at the work. A demo account and data that resets itself let anyone
  try everything; see [DirektHem](https://github.com/Liberaa/direktHemis) for one
  way to do it.
- **A website or game that runs in the browser alone** (HTML/CSS/JS, a Vite or
  React build, a Godot or Unity web export): copy the built files into a
  folder in the project, e.g. `demo/` with `index.html` in it, and set
  `"demo": "demo"`. It is served from `/demos/<name>/` and runs in the frame.
  Use relative paths in the build (Vite: `base: './'`). An app with its own
  pages (React Router and the like) can instead be built for its address
  (`vite build --base=/demos/<name>/`, with the router's `basename` set to
  match): a reload on one of its pages still works, because an address with no
  file behind it answers with the demo's `index.html`. If the app normally
  talks to a server, build it against mock data and say so on the page.
- **Anything else** (a desktop program, a mobile app, a microcontroller): record
  10–20 seconds of it in use, save it as `preview.mp4` (H.264, under ~2 MB)
  and set `"video": "preview.mp4"`. It loops silently in the frame on the wall
  and the project page, only while on screen, and never for visitors who
  prefer reduced motion or save data. Keep a `cover` too: it is shown until
  the film plays. A film works together with `live` or `demo` as well.

Works that can be started are marked **Interaktiv** on the wall and in the
archive.

Recruiters skim, so lead with the result: what you built, for whom, and what
came of it. Numbers in `metrics` (users, speed, grade, size) catch the eye
first. The six sample projects (all but WalkOn, Tvättid, Kvart, StreamSite, DirektHem and Gruvras), including
their figures and results, are invented: replace them with your own work before the site goes live.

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

**Projects open in place.** When a framed work or an archive row is clicked, `project-viewer.js`
fetches that project's page and shows its content in a panel over the gallery,
while the frame flies off the wall into the panel (and back to its spot on
close). The address bar changes to `/projects/<name>`, so the link can be
shared, and the browser's back button closes the panel. Opening a project URL
directly (from a shared link or Google) shows the full project page.

**Projects run in their frame.** For a project with `live` or `demo`, the
cover has a Starta button. `stage.js` swaps the picture for an `<iframe>`
with the project, and the frame grows from picture to screen (a View
Transition), upright on a phone. The security headers only let pages be
framed from the project addresses given in `live`, and demo files are served
from inside their own folder only. Without JavaScript, Starta opens the
project in a new tab.

**Fast by design.** The server joins all CSS into one file and gives every
CSS, JavaScript and font file a URL with a content hash
(`/js/theme.f67693da2f.js`). Browsers keep those files for a year, and the URL
changes the moment the file does, so returning visitors only download the page
itself. Project images are resized with [sharp](https://sharp.pixelplumbing.com)
and listed in `srcset`, and the cover of a work starts loading as soon as the
pointer reaches it. Every animation moves things with `transform` and `opacity` only, which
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

On start, the server makes every resized image copy in the background and
keeps them in `.cache/images` (and removes copies of images that are gone).
The folder can be deleted at any time; set `IMAGE_CACHE_DIR` to keep it
somewhere else, such as a disk that survives redeploys.
