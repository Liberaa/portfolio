/**
 * All page routes. Each route hands off to a controller.
 */
const express = require('express')

const config = require('../config')
const galleryController = require('../controllers/galleryController')
const projectController = require('../controllers/projectController')
const pageController = require('../controllers/pageController')
const themeController = require('../controllers/themeController')
const seoController = require('../controllers/seoController')
const shareController = require('../controllers/shareController')

const router = express.Router()

router.get('/', galleryController.index)
router.get('/projects/:slug', projectController.show)
router.get('/about', pageController.about)

router.get('/sitemap.xml', seoController.sitemap)
router.get('/robots.txt', seoController.robots)

router.post('/theme', express.urlencoded({ extended: false, limit: '1kb' }), themeController.set)

// Pages that `npm run share-images` photographs for link previews. Not part of the live site.
if (!config.isProduction) {
  router.get('/share-card', shareController.site)
  router.get('/share-card/:slug', shareController.project)
}

module.exports = router
