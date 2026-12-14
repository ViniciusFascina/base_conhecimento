const prisma = require('../prisma')

async function search(req, res) {
  const { q, category, criticality, page = 1, limit = 10 } = req.query
  if (!q || q.trim().length < 2) {
    return res.status(400).json({ error: 'Termo de busca deve ter pelo menos 2 caracteres' })
  }

  const skip = (Number(page) - 1) * Number(limit)
  const searchTerm = q.trim()

  const where = {
    AND: [
      {
        OR: [
          { status: 'published' },
          ...(req.user.role !== 'contributor' ? [{ status: 'pending_review' }, { status: 'approved' }] : []),
          { authorId: req.user.id },
        ],
      },
      {
        OR: [
          { title: { contains: searchTerm } },
          { summary: { contains: searchTerm } },
          { content: { contains: searchTerm } },
          { tags: { some: { tag: { name: { contains: searchTerm } } } } },
        ],
      },
    ],
  }

  if (category) where.AND.push({ categoryId: category })
  if (criticality) where.AND.push({ criticality })

  const [results, total] = await Promise.all([
    prisma.article.findMany({
      where,
      include: {
        author: { select: { id: true, name: true } },
        category: { select: { id: true, name: true, color: true } },
        tags: { include: { tag: true } },
        _count: { select: { views: true } },
      },
      orderBy: { updatedAt: 'desc' },
      skip,
      take: Number(limit),
    }),
    prisma.article.count({ where }),
  ])

  return res.json({ results, total, page: Number(page), pages: Math.ceil(total / Number(limit)), query: searchTerm })
}

async function tags(req, res) {
  const allTags = await prisma.tag.findMany({
    include: { _count: { select: { articles: true } } },
    orderBy: { articles: { _count: 'desc' } },
  })
  return res.json(allTags)
}

module.exports = { search, tags }
