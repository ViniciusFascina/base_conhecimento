const router = require('express').Router()
const auth = require('../middleware/auth')
const { search, tags } = require('../controllers/search.controller')

router.get('/', auth, search)
router.get('/tags', auth, tags)

module.exports = router
