const prisma = require('../prisma')

const ARTICLE_INCLUDE = {
  author: { select: { id: true, name: true, email: true, role: true } },
  category: true,
  tags: { include: { tag: true } },
  _count: { select: { views: true, comments: true } },
}

async function list(req, res) {
  const { category, tag, status, criticality, search, page = 1, limit = 12 } = req.query
  const skip = (Number(page) - 1) * Number(limit)

  const where = {}
  if (category) where.categoryId = category
  if (criticality) where.criticality = criticality

  if (status) {
    where.status = status
  } else {
    const user = req.user
    if (user.role === 'contributor') {
      where.OR = [{ status: 'published' }, { authorId: user.id }]
    } else if (user.role === 'leader') {
      where.OR = [{ status: 'published' }, { status: 'pending_review' }, { authorId: user.id }]
    }
  }

  if (tag) {
    where.tags = { some: { tag: { name: tag } } }
  }

  if (search) {
    const searchFilter = {
      OR: [
        { title: { contains: search } },
        { summary: { contains: search } },
        { content: { contains: search } },
      ],
    }
    where.AND = [searchFilter]
  }

  const [articles, total] = await Promise.all([
    prisma.article.findMany({
      where,
      include: ARTICLE_INCLUDE,
      orderBy: { updatedAt: 'desc' },
      skip,
      take: Number(limit),
    }),
    prisma.article.count({ where }),
  ])

  return res.json({ articles, total, page: Number(page), pages: Math.ceil(total / Number(limit)) })
}

async function getById(req, res) {
  const article = await prisma.article.findUnique({
    where: { id: req.params.id },
    include: {
      ...ARTICLE_INCLUDE,
      comments: {
        include: { user: { select: { id: true, name: true, role: true } } },
        orderBy: { createdAt: 'desc' },
      },
      approvals: {
        include: { reviewer: { select: { id: true, name: true, role: true } } },
        orderBy: { createdAt: 'desc' },
      },
      versions: { orderBy: { version: 'desc' }, take: 10 },
    },
  })

  if (!article) return res.status(404).json({ error: 'Artigo não encontrado' })

  const user = req.user
  const canView =
    article.status === 'published' ||
    article.authorId === user.id ||
    ['curator', 'admin', 'leader'].includes(user.role)

  if (!canView) return res.status(403).json({ error: 'Acesso negado' })

  await prisma.articleView.create({ data: { articleId: article.id, userId: user.id } })

  return res.json(article)
}

async function create(req, res) {
  const { title, summary, content, categoryId, criticality, tags = [] } = req.body
  if (!title || !content) {
    return res.status(400).json({ error: 'Título e conteúdo são obrigatórios' })
  }

  const article = await prisma.article.create({
    data: {
      title,
      summary,
      content,
      categoryId: categoryId || null,
      criticality: criticality || 'low',
      authorId: req.user.id,
      tags: {
        create: await Promise.all(
          tags.map(async (tagName) => {
            const tag = await prisma.tag.upsert({
              where: { name: tagName },
              update: {},
              create: { name: tagName },
            })
            return { tag: { connect: { id: tag.id } } }
          })
        ),
      },
    },
    include: ARTICLE_INCLUDE,
  })

  await prisma.articleVersion.create({
    data: { articleId: article.id, title, content, version: 1, createdBy: req.user.id },
  })

  return res.status(201).json(article)
}

async function update(req, res) {
  const { id } = req.params
  const article = await prisma.article.findUnique({ where: { id } })
  if (!article) return res.status(404).json({ error: 'Artigo não encontrado' })

  const canEdit =
    article.authorId === req.user.id ||
    ['curator', 'admin'].includes(req.user.role)
  if (!canEdit) return res.status(403).json({ error: 'Permissão negada' })

  const { title, summary, content, categoryId, criticality, tags } = req.body

  const versionCount = await prisma.articleVersion.count({ where: { articleId: id } })
  await prisma.articleVersion.create({
    data: { articleId: id, title: title || article.title, content: content || article.content, version: versionCount + 1, createdBy: req.user.id },
  })

  if (tags !== undefined) {
    await prisma.articleTag.deleteMany({ where: { articleId: id } })
    for (const tagName of tags) {
      const tag = await prisma.tag.upsert({ where: { name: tagName }, update: {}, create: { name: tagName } })
      await prisma.articleTag.create({ data: { articleId: id, tagId: tag.id } })
    }
  }

  const updated = await prisma.article.update({
    where: { id },
    data: {
      title: title ?? article.title,
      summary: summary ?? article.summary,
      content: content ?? article.content,
      categoryId: categoryId !== undefined ? categoryId : article.categoryId,
      criticality: criticality ?? article.criticality,
      status: article.status === 'published' ? 'published' : 'draft',
    },
    include: ARTICLE_INCLUDE,
  })

  return res.json(updated)
}

async function remove(req, res) {
  const { id } = req.params
  const article = await prisma.article.findUnique({ where: { id } })
  if (!article) return res.status(404).json({ error: 'Artigo não encontrado' })

  const canDelete =
    (article.authorId === req.user.id && article.status === 'draft') ||
    ['admin'].includes(req.user.role)
  if (!canDelete) return res.status(403).json({ error: 'Permissão negada' })

  await prisma.article.delete({ where: { id } })
  return res.json({ message: 'Artigo removido' })
}

async function submit(req, res) {
  const { id } = req.params
  const article = await prisma.article.findUnique({ where: { id } })
  if (!article) return res.status(404).json({ error: 'Artigo não encontrado' })
  if (article.authorId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Permissão negada' })
  }
  if (article.status !== 'draft') {
    return res.status(400).json({ error: 'Apenas rascunhos podem ser submetidos para revisão' })
  }

  const updated = await prisma.article.update({
    where: { id },
    data: { status: 'pending_review' },
    include: ARTICLE_INCLUDE,
  })
  return res.json(updated)
}

async function approve(req, res) {
  const { id } = req.params
  const { comment } = req.body
  if (!['curator', 'admin', 'leader'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Permissão negada' })
  }

  const article = await prisma.article.findUnique({ where: { id } })
  if (!article) return res.status(404).json({ error: 'Artigo não encontrado' })

  await prisma.approval.create({
    data: { articleId: id, reviewerId: req.user.id, status: 'approved', comment },
  })

  const updated = await prisma.article.update({
    where: { id },
    data: { status: 'approved' },
    include: ARTICLE_INCLUDE,
  })
  return res.json(updated)
}

async function reject(req, res) {
  const { id } = req.params
  const { comment } = req.body
  if (!['curator', 'admin', 'leader'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Permissão negada' })
  }

  const article = await prisma.article.findUnique({ where: { id } })
  if (!article) return res.status(404).json({ error: 'Artigo não encontrado' })

  await prisma.approval.create({
    data: { articleId: id, reviewerId: req.user.id, status: 'rejected', comment },
  })

  const updated = await prisma.article.update({
    where: { id },
    data: { status: 'draft' },
    include: ARTICLE_INCLUDE,
  })
  return res.json(updated)
}

async function publish(req, res) {
  const { id } = req.params
  if (!['curator', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Permissão negada' })
  }

  const article = await prisma.article.findUnique({ where: { id } })
  if (!article) return res.status(404).json({ error: 'Artigo não encontrado' })

  const updated = await prisma.article.update({
    where: { id },
    data: { status: 'published', publishedAt: new Date() },
    include: ARTICLE_INCLUDE,
  })
  return res.json(updated)
}

async function addComment(req, res) {
  const { id } = req.params
  const { content } = req.body
  if (!content) return res.status(400).json({ error: 'Conteúdo do comentário é obrigatório' })

  const comment = await prisma.comment.create({
    data: { articleId: id, userId: req.user.id, content },
    include: { user: { select: { id: true, name: true, role: true } } },
  })
  return res.status(201).json(comment)
}

module.exports = { list, getById, create, update, remove, submit, approve, reject, publish, addComment }
