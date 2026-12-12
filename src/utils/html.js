/**
 * Safe HTML building.
 *
 * Use the `html` tag for markup:  html`<h2>${project.title}</h2>`
 * Every ${value} is escaped automatically, so text from project.json can never
 * break the page. Values that are themselves built with `html` (or arrays of
 * them) are inserted as-is, which lets components nest.
 */

class SafeHtml {
  constructor(value) {
    this.value = value
  }

  toString() {
    return this.value
  }
}

const ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ESCAPES[char])
}

/** Converts any value to an HTML string: escapes text, keeps SafeHtml, skips null/false. */
function toHtml(value) {
  if (value === null || value === undefined || value === false) return ''
  if (value instanceof SafeHtml) return value.value
  if (Array.isArray(value)) return value.map(toHtml).join('')
  return escapeHtml(value)
}

function html(strings, ...values) {
  let out = strings[0]
  values.forEach((value, i) => {
    out += toHtml(value) + strings[i + 1]
  })
  return new SafeHtml(out)
}

/** Marks a string you trust (e.g. a rendered template file) as safe HTML. */
function trusted(value) {
  return new SafeHtml(String(value))
}

module.exports = { html, trusted, toHtml, escapeHtml, SafeHtml }
