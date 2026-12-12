/**
 * Adds a project to the portfolio by asking a few questions.
 *
 *   npm run new-project
 *
 * Creates content/projects/<slug>/project.json. Links are named from their
 * address (GitHub, GitLab, Bitbucket, itch.io …, or "Se live" for a website),
 * so pasting the URLs is enough, wherever the project lives.
 *
 * Archive projects need nothing more. For a featured project (hung framed on
 * the wall), put a cover image in the folder and write its story in
 * project.json: see content/projects/_template/project.json for every field.
 */
const fs = require('fs')
const path = require('path')
const readline = require('readline')

const config = require('../src/config')
const { getProjects, getCategories, slugify } = require('../src/services/projectService')
const { isSafeUrl, linkLabel } = require('../src/utils/url')

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const COVER = 'cover.jpg'

const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
// Read lines through an iterator, which keeps typed (or pasted) lines until they are asked for.
const lines = rl[Symbol.asyncIterator]()
// Ctrl+C: close the questions, which ends main() as cancelled.
rl.on('SIGINT', () => rl.close())

class Cancelled extends Error {}

async function prompt(text) {
  rl.setPrompt(text)
  rl.prompt()
  const { value, done } = await lines.next()
  if (done) throw new Cancelled()
  return value
}

/** Ask until the answer passes check(), which returns an error message or nothing. */
async function ask(question, { fallback = '', check } = {}) {
  for (;;) {
    const hint = fallback ? ` (${fallback})` : ''
    const answer = (await prompt(`${question}${hint}: `)).trim() || fallback
    const problem = check?.(answer)
    if (!problem) return answer
    console.log(`  ${problem}`)
  }
}

const list = (answer) => answer.split(',').map((item) => item.trim()).filter(Boolean)

const folderFor = (slug) => path.join(config.paths.projects, slug)

async function main() {
  const projects = await getProjects()
  const categories = getCategories(projects).map((category) => category.label)

  console.log('\nNew project. Press Enter to skip anything optional.\n')

  const title = await ask('Title', { check: (answer) => !answer && 'A title is needed.' })

  const slug = await ask('Folder name (used in the URL)', {
    fallback: slugify(title),
    check: (answer) => {
      if (!SLUG_PATTERN.test(answer)) return 'Use lowercase letters, numbers and dashes, e.g. weather-app.'
      if (fs.existsSync(folderFor(answer))) return `content/projects/${answer} already exists. Pick another name.`
    },
  })

  const year = await ask('Year, or a range like 2023–2024', { fallback: String(new Date().getFullYear()) })

  if (categories.length) console.log(`  Categories so far: ${categories.join(', ')}`)
  const category = await ask('Category, e.g. Webb, Spel, Design')

  const summary = await ask('One sentence about it')
  const tools = list(await ask('Tech, separated by commas'))

  const links = list(
    await ask('Links: code, live site, store page … separated by commas', {
      check: (answer) => {
        const bad = list(answer).find((url) => !/^https?:\/\//i.test(url) || !isSafeUrl(url))
        if (bad) return `"${bad}" is not a web address. Start it with https://`
      },
    }),
  )
  for (const url of links) console.log(`  ${linkLabel(url)} ← ${url}`)

  const featured = /^y(es)?$|^j(a)?$/i.test(await ask('Hang it on the wall as a featured work? y/N', { fallback: 'n' }))

  const project = {
    title,
    ...(featured && { featured: true }),
    ...(year && { year }),
    ...(category && { category }),
    ...(summary && { summary }),
    ...(tools.length && { tools }),
    ...(featured && { cover: { src: COVER, alt: '' } }),
    ...(links.length && { links: links.map((url) => ({ url })) }),
  }

  const folder = folderFor(slug)
  fs.mkdirSync(folder, { recursive: true })
  fs.writeFileSync(path.join(folder, 'project.json'), `${JSON.stringify(project, null, 2)}\n`)

  const where = path.relative(config.paths.root, folder).split(path.sep).join('/')
  console.log(`\nCreated ${where}/project.json`)
  if (featured) {
    console.log(`\nTo hang it on the wall:`)
    console.log(`  1. Put the cover image in ${where}/ as ${COVER} (or change "cover.src")`)
    console.log(`  2. Describe the image in "cover.alt", for visitors using a screen reader`)
    console.log(`  3. Add "description", "challenge", "contributions" and "outcome": see _template/project.json`)
    console.log(`  Until the cover is there, the project is listed in the archive.`)
  } else {
    console.log('It is listed under "Ur magasinet". Add "description" or a cover any time: see _template/project.json')
  }
}

main()
  .catch((err) => {
    // Ctrl+D (or the end of piped input) before the last question: stop quietly.
    if (err instanceof Cancelled) {
      console.log('\nCancelled, nothing was created.')
      return
    }
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => rl.close())
