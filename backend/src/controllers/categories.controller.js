const prisma = require('../prisma')

async function list(req, res) {
  const categories = await prisma.category.findMany({
    include: {
      _count: { select: { articles: true, children: true } },
      children: { include: { _count: { select: { articles: true } } } },
    },
    where: { parentId: null },
    orderBy: { name: 'asc' },
  })
  return res.json(categories)
}

async function create(req, res) {
  const { name, description, color, icon, parentId } = req.body
  if (!name) return res.status(400).json({ error: 'Nome é obrigatório' })

  const category = await prisma.category.create({
    data: { name, description, color: color || '#6366f1', icon: icon || 'folder', parentId: parentId || null },
  })
  return res.status(201).json(category)
}

async function update(req, res) {
  const { id } = req.params
  const { name, description, color, icon, parentId } = req.body

  const category = await prisma.category.update({
    where: { id },
    data: { name, description, color, icon, parentId: parentId || null },
  })
  return res.json(category)
}

async function remove(req, res) {
  const { id } = req.params
  const count = await prisma.article.count({ where: { categoryId: id } })
  if (count > 0) {
    return res.status(400).json({ error: 'Não é possível remover categoria com artigos vinculados' })
  }
  await prisma.category.delete({ where: { id } })
  return res.json({ message: 'Categoria removida' })
}

module.exports = { list, create, update, remove }
