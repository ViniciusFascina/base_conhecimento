import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Eye, Users, Clock, TrendingUp, ArrowRight, AlertTriangle, CheckCircle2, FileText, Loader2 } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import api from '../api/axios'
import Badge from '../components/UI/Badge'
import { useAuth } from '../contexts/AuthContext'

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 ${color} rounded-lg flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  )
}

export default function Dashboard() {
  const { user, canApprove } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/metrics/dashboard')
      .then((r) => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
      </div>
    )
  }

  const statusMap = {}
  data?.articlesByStatus?.forEach((s) => { statusMap[s.status] = s._count.status })

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Olá, {user?.name?.split(' ')[0]}!</h2>
        <p className="text-gray-500 text-sm mt-1">Bem-vindo à Base de Conhecimento Corporativa.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={BookOpen} label="Total de Artigos" value={data?.totals?.articles || 0} color="bg-primary-600" />
        <StatCard icon={CheckCircle2} label="Publicados" value={data?.totals?.published || 0} color="bg-green-500" />
        <StatCard icon={Eye} label="Visualizações" value={data?.totals?.views || 0} color="bg-blue-500" />
        <StatCard icon={Users} label="Usuários Ativos" value={data?.totals?.users || 0} color="bg-purple-500" />
      </div>

      {canApprove && data?.totals?.pendingReview > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600" />
            <p className="text-sm font-medium text-yellow-800">
              {data.totals.pendingReview} {data.totals.pendingReview === 1 ? 'artigo aguarda' : 'artigos aguardam'} revisão
            </p>
          </div>
          <Link to="/articles?status=pending_review" className="text-sm font-medium text-yellow-700 hover:text-yellow-900 flex items-center gap-1">
            Revisar <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Artigos Recentes</h3>
            <Link to="/articles" className="text-xs text-primary-600 hover:text-primary-800 flex items-center gap-1">
              Ver todos <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {data?.recentArticles?.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">Nenhum artigo publicado ainda.</p>
            )}
            {data?.recentArticles?.map((article) => (
              <Link key={article.id} to={`/articles/${article.id}`} className="flex items-start gap-3 group">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-primary-100 transition-colors">
                  <FileText className="w-4 h-4 text-gray-500 group-hover:text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 group-hover:text-primary-700 truncate">{article.title}</p>
                  <p className="text-xs text-gray-400">
                    {article.author?.name} •{' '}
                    {article.publishedAt && formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true, locale: ptBR })}
                  </p>
                </div>
                {article.category && (
                  <span className="text-xs px-2 py-0.5 rounded-full text-white flex-shrink-0" style={{ backgroundColor: article.category.color }}>
                    {article.category.name}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Mais Acessados</h3>
          <div className="space-y-3">
            {data?.topArticles?.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">Nenhuma visualização ainda.</p>
            )}
            {data?.topArticles?.map((article, i) => (
              <Link key={article.id} to={`/articles/${article.id}`} className="flex items-center gap-3 group">
                <span className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-500 flex-shrink-0">
                  {i + 1}
                </span>
                <p className="flex-1 text-sm text-gray-700 group-hover:text-primary-700 truncate">{article.title}</p>
                <span className="flex items-center gap-1 text-xs text-gray-400 flex-shrink-0">
                  <Eye className="w-3 h-3" />
                  {article._count?.views}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-900 mb-4">Artigos por Categoria</h3>
        <div className="space-y-3">
          {data?.articlesByCategory?.map((cat) => {
            const pct = data.totals.articles > 0 ? Math.round((cat._count.articles / data.totals.articles) * 100) : 0
            return (
              <div key={cat.id}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-700">{cat.name}</span>
                  <span className="text-xs text-gray-400">{cat._count.articles} artigos</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: cat.color }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
