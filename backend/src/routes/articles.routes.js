const router = require('express').Router()
const auth = require('../middleware/auth')
const { requireRole } = require('../middleware/roles')
const c = require('../controllers/articles.controller')

router.get('/', auth, c.list)
router.post('/', auth, c.create)
router.get('/:id', auth, c.getById)
router.put('/:id', auth, c.update)
router.delete('/:id', auth, c.remove)
router.post('/:id/submit', auth, c.submit)
router.post('/:id/approve', auth, requireRole('leader'), c.approve)
router.post('/:id/reject', auth, requireRole('leader'), c.reject)
router.post('/:id/publish', auth, requireRole('curator'), c.publish)
router.post('/:id/comments', auth, c.addComment)

module.exports = router
