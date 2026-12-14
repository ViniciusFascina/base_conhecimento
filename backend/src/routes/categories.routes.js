const router = require('express').Router()
const auth = require('../middleware/auth')
const { requireRole } = require('../middleware/roles')
const c = require('../controllers/categories.controller')

router.get('/', auth, c.list)
router.post('/', auth, requireRole('curator'), c.create)
router.put('/:id', auth, requireRole('curator'), c.update)
router.delete('/:id', auth, requireRole('admin'), c.remove)

module.exports = router
