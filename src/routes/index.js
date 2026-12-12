/**
 * All page routes. Each route hands off to a controller.
 */
const express = require('express')

const galleryController = require('../controllers/galleryController')
const projectController = require('../controllers/projectController')
const pageController = require('../controllers/pageController')
const themeController = require('../controllers/themeController')

const router = express.Router()

router.get('/', galleryController.index)
router.get('/projects/:slug', projectController.show)
router.get('/about', pageController.about)

router.post('/theme', express.urlencoded({ extended: false, limit: '1kb' }), themeController.set)

module.exports = router
