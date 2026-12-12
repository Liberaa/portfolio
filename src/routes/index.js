/**
 * All page routes. Each route hands off to a controller.
 */
const { Router } = require('express')

const galleryController = require('../controllers/galleryController')
const projectController = require('../controllers/projectController')
const pageController = require('../controllers/pageController')

const router = Router()

router.get('/', galleryController.index)
router.get('/projects/:slug', projectController.show)
router.get('/about', pageController.about)

module.exports = router
