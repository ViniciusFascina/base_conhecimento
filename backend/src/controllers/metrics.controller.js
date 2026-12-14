const prisma = require('../prisma')

async function dashboard(req, res) {
  const [
    totalArticles,
    publishedArticles,
    pendingReview,
    totalUsers,
    totalViews,
    recentArticles,
    topArticles,
    articlesByCategory,
    articlesByStatus,
  ] = await Promise.all([
    prisma.article.count(),
    prisma.article.count({ where: { status: 'published' } }),
    prisma.article.count({ where: { status: 'pending_review' } }),
    prisma.user.count({ where: { active: true } }),
    prisma.articleView.count(),
    prisma.article.findMany({
      where: { status: 'published' },
      orderBy: { publishedAt: 'desc' },
      take: 5,
      include: { author: { select: { name: true } }, category: { select: { name: true, color: true } } },
    }),
    prisma.article.findMany({
      where: { status: 'published' },
      include: { _count: { select: { views: true } }, category: { select: { name: true, color: true } } },
      orderBy: { views: { _count: 'desc' } },
      take: 5,
    }),
    prisma.category.findMany({
      include: { _count: { select: { articles: true } } },
      orderBy: { articles: { _count: 'desc' } },
      take: 5,
    }),
    prisma.article.groupBy({
      by: ['status'],
      _count: { status: true },
    }),
  ])

  const criticalities = await prisma.article.groupBy({
    by: ['criticality'],
    _count: { criticality: true },
    where: { status: 'published' },
  })

  return res.json({
    totals: { articles: totalArticles, published: publishedArticles, pendingReview, users: totalUsers, views: totalViews },
    recentArticles,
    topArticles,
    articlesByCategory,
    articlesByStatus,
    criticalities,
  })
}

async function articleMetrics(req, res) {
  const { id } = req.params
  const [viewsTotal, viewsByDay, commentsTotal] = await Promise.all([
    prisma.articleView.count({ where: { articleId: id } }),
    prisma.articleView.findMany({
      where: { articleId: id },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.comment.count({ where: { articleId: id } }),
  ])

  return res.json({ viewsTotal, viewsByDay, commentsTotal })
}

module.exports = { dashboard, articleMetrics }
