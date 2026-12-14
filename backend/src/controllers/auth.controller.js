const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const prisma = require('../prisma')

async function login(req, res) {
  const { email, password } = req.body
  if (!email || !password) {
    return res.status(400).json({ error: 'Email e senha são obrigatórios' })
  }

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !user.active) {
    return res.status(401).json({ error: 'Credenciais inválidas' })
  }

  const valid = await bcrypt.compare(password, user.password)
  if (!valid) {
    return res.status(401).json({ error: 'Credenciais inválidas' })
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  })

  const { password: _, ...userWithoutPassword } = user
  return res.json({ token, user: userWithoutPassword })
}

async function me(req, res) {
  const { password: _, ...userWithoutPassword } = req.user
  return res.json(userWithoutPassword)
}

module.exports = { login, me }
