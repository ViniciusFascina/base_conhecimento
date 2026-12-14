const router = require('express').Router()
const auth = require('../middleware/auth')
const { requireRole } = require('../middleware/roles')
const c = require('../controllers/users.controller')

router.get('/', auth, requireRole('admin'), c.list)
router.post('/', auth, requireRole('admin'), c.create)
router.put('/profile', auth, c.updateProfile)
router.put('/:id', auth, requireRole('admin'), c.update)
router.delete('/:id', auth, requireRole('admin'), c.remove)

module.exports = router
