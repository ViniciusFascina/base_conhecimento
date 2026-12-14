const bcrypt = require('bcryptjs')
const prisma = require('../prisma')

async function list(req, res) {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, active: true, createdAt: true, _count: { select: { articles: true } } },
    orderBy: { name: 'asc' },
  })
  return res.json(users)
}

async function create(req, res) {
  const { name, email, password, role } = req.body
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Nome, email e senha são obrigatórios' })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return res.status(400).json({ error: 'Email já cadastrado' })

  const hashed = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({
    data: { name, email, password: hashed, role: role || 'contributor' },
    select: { id: true, name: true, email: true, role: true, active: true, createdAt: true },
  })
  return res.status(201).json(user)
}

async function update(req, res) {
  const { id } = req.params
  const { name, email, role, active, password } = req.body

  const data = {}
  if (name) data.name = name
  if (email) data.email = email
  if (role) data.role = role
  if (active !== undefined) data.active = active
  if (password) data.password = await bcrypt.hash(password, 10)

  const user = await prisma.user.update({
    where: { id },
    data,
    select: { id: true, name: true, email: true, role: true, active: true, updatedAt: true },
  })
  return res.json(user)
}

async function remove(req, res) {
  const { id } = req.params
  if (id === req.user.id) {
    return res.status(400).json({ error: 'Não é possível remover o próprio usuário' })
  }
  await prisma.user.delete({ where: { id } })
  return res.json({ message: 'Usuário removido' })
}

async function updateProfile(req, res) {
  const { name, password, currentPassword } = req.body
  const data = {}

  if (name) data.name = name

  if (password) {
    if (!currentPassword) return res.status(400).json({ error: 'Senha atual é obrigatória' })
    const valid = await bcrypt.compare(currentPassword, req.user.password)
    if (!valid) return res.status(400).json({ error: 'Senha atual incorreta' })
    data.password = await bcrypt.hash(password, 10)
  }

  const user = await prisma.user.update({
    where: { id: req.user.id },
    data,
    select: { id: true, name: true, email: true, role: true, active: true },
  })
  return res.json(user)
}

module.exports = { list, create, update, remove, updateProfile }
