import { useEffect, useState } from 'react'
import { BookOpen, Eye, Users, CheckCircle2, Clock, BarChart2, Loader2 } from 'lucide-react'
import api from '../api/axios'

function Card({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 flex items-center gap-4">
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  )
}

const STATUS_LABELS = { draft: 'Rascunhos', pending_review: 'Em Revisão', approved: 'Aprovados', published: 'Publicados', archived: 'Arquivados' }
const CRITICALITY_LABELS = { low: 'Baixa', medium: 'Média', high: 'Alta', critical: 'Crítica' }
const CRITICALITY_COLORS = { low: 'bg-slate-400', medium: 'bg-yellow-400', high: 'bg-orange-400', critical: 'bg-red-500' }

export default function Metrics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/metrics/dashboard')
      .then((r) => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 text-primary-500 animate-spin" /></div>

  const totalByCriticality = data?.criticalities?.reduce((acc, c) => acc + c._count.criticality, 0) || 1

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-900">Métricas e Indicadores</h2>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card icon={BookOpen} label="Total de Artigos" value={data?.totals?.articles || 0} color="bg-primary-600" />
        <Card icon={CheckCircle2} label="Publicados" value={data?.totals?.published || 0} color="bg-green-500" />
        <Card icon={Eye} label="Visualizações" value={data?.totals?.views || 0} color="bg-blue-500" />
        <Card icon={Users} label="Usuários Ativos" value={data?.totals?.users || 0} color="bg-purple-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-primary-600" />
            Artigos por Status
          </h3>
          <div className="space-y-3">
            {data?.articlesByStatus?.map((s) => {
              const total = data.totals.articles || 1
              const pct = Math.round((s._count.status / total) * 100)
              const colors = { draft: 'bg-gray-400', pending_review: 'bg-yellow-400', approved: 'bg-blue-400', published: 'bg-green-500', archived: 'bg-gray-300' }
              return (
                <div key={s.status}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700">{STATUS_LABELS[s.status] || s.status}</span>
                    <span className="text-gray-500 font-medium">{s._count.status}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${colors[s.status] || 'bg-gray-400'}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-red-500" />
            Artigos Publicados por Criticidade
          </h3>
          <div className="space-y-3">
            {data?.criticalities?.map((c) => {
              const pct = Math.round((c._count.criticality / totalByCriticality) * 100)
              return (
                <div key={c.criticality}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700">{CRITICALITY_LABELS[c.criticality] || c.criticality}</span>
                    <span className="text-gray-500 font-medium">{c._count.criticality}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${CRITICALITY_COLORS[c.criticality] || 'bg-gray-400'}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-900 mb-4">Artigos por Categoria</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {data?.articlesByCategory?.map((cat) => (
            <div key={cat.id} className="text-center p-4 bg-gray-50 rounded-xl">
              <div className="w-10 h-10 rounded-full mx-auto mb-2" style={{ backgroundColor: cat.color + '30', border: `2px solid ${cat.color}` }} />
              <p className="text-xl font-bold text-gray-900">{cat._count.articles}</p>
              <p className="text-xs text-gray-500 truncate">{cat.name}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-900 mb-4">Top 5 Artigos Mais Acessados</h3>
        <div className="space-y-3">
          {data?.topArticles?.map((a, i) => (
            <div key={a.id} className="flex items-center gap-4 py-2 border-b border-gray-50 last:border-0">
              <span className="w-7 h-7 flex-shrink-0 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xs font-bold">
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{a.title}</p>
                {a.category && <p className="text-xs text-gray-400">{a.category.name}</p>}
              </div>
              <span className="flex items-center gap-1 text-sm font-semibold text-gray-700 flex-shrink-0">
                <Eye className="w-4 h-4 text-gray-400" />
                {a._count?.views}
              </span>
            </div>
          ))}
          {(!data?.topArticles || data.topArticles.length === 0) && (
            <p className="text-sm text-gray-400 text-center py-4">Nenhuma visualização registrada</p>
          )}
        </div>
      </div>
    </div>
  )
}
