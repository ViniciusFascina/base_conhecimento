const ROLE_HIERARCHY = { contributor: 1, leader: 2, curator: 3, admin: 4 }

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Não autenticado' })
    const userLevel = ROLE_HIERARCHY[req.user.role] || 0
    const hasAccess = roles.some((r) => ROLE_HIERARCHY[r] <= userLevel)
    if (!hasAccess) {
      return res.status(403).json({ error: 'Permissão insuficiente' })
    }
    next()
  }
}

module.exports = { requireRole }
