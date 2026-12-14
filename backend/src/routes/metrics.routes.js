const router = require('express').Router()
const auth = require('../middleware/auth')
const { dashboard, articleMetrics } = require('../controllers/metrics.controller')

router.get('/dashboard', auth, dashboard)
router.get('/articles/:id', auth, articleMetrics)

module.exports = router
