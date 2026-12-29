/**
 * Central configuration. Values come from environment variables when set,
 * so the same code runs locally and on a hosting provider.
 */
const path = require('path')

const ROOT = path.resolve(__dirname, '..', '..')
const env = process.env.NODE_ENV || 'development'

module.exports = {
  env,
  isProduction: env === 'production',
  port: Number(process.env.PORT) || 3000,

  paths: {
    root: ROOT,
    public: path.join(ROOT, 'public'),
    views: path.join(ROOT, 'src', 'views'),
    siteFile: path.join(ROOT, 'content', 'site.json'),
    aboutFile: path.join(ROOT, 'content', 'about.json'),
    projects: path.join(ROOT, 'content', 'projects'),
    // Resized copies of project images, made by the server (safe to delete).
    imageCache: process.env.IMAGE_CACHE_DIR || path.join(ROOT, '.cache', 'images'),
  },
}


console.log('brap')
