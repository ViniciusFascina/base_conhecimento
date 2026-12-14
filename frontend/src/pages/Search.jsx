import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Search as SearchIcon, Loader2, FileText, Clock, Eye, Tag } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import api from '../api/axios'
import Badge from '../components/UI/Badge'

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [results, setResults] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [tags, setTags] = useState([])

  useEffect(() => {
    api.get('/search/tags').then((r) => setTags(r.data)).catch(() => {})
  }, [])

  useEffect(() => {
    const q = searchParams.get('q')
    if (q) { setQuery(q); doSearch(q) }
  }, [searchParams.get('q')])

  async function doSearch(q) {
    if (!q || q.trim().length < 2) return
    setLoading(true)
    setSearched(true)
    try {
      const res = await api.get('/search', { params: { q: q.trim() } })
      setResults(res.data.results)
      setTotal(res.data.total)
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (query.trim().length < 2) return
    setSearchParams({ q: query.trim() })
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Buscar Artigos</h2>
        <form onSubmit={handleSubmit} className="relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por título, conteúdo ou tags..."
            className="w-full pl-12 pr-4 py-3.5 text-base border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white shadow-sm"
          />
          <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors">
            Buscar
          </button>
        </form>
      </div>

      {!searched && tags.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
            <Tag className="w-4 h-4" />
            Tags Populares
          </h3>
          <div className="flex flex-wrap gap-2">
            {tags.slice(0, 20).map((tag) => (
              <button
                key={tag.id}
                onClick={() => { setSearchParams({ q: tag.name }) }}
                className="px-3 py-1.5 bg-gray-100 hover:bg-primary-100 hover:text-primary-700 text-gray-600 text-sm rounded-full transition-colors"
              >
                {tag.name}
                <span className="ml-1.5 text-xs text-gray-400">{tag._count?.articles}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 text-primary-500 animate-spin" /></div>}

      {searched && !loading && (
        <div>
          <p className="text-sm text-gray-500 mb-4">
            {total === 0 ? 'Nenhum resultado encontrado' : `${total} ${total === 1 ? 'resultado' : 'resultados'} para "${searchParams.get('q')}"`}
          </p>

          <div className="space-y-3">
            {results.map((article) => (
              <Link key={article.id} to={`/articles/${article.id}`} className="block bg-white rounded-xl border border-gray-100 hover:border-primary-200 hover:shadow-sm transition-all p-5">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="font-semibold text-gray-900 hover:text-primary-700">{article.title}</h3>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <Badge value={article.criticality} />
                    <Badge value={article.status} />
                  </div>
                </div>
                {article.summary && <p className="text-sm text-gray-500 mb-3 line-clamp-2">{article.summary}</p>}
                <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
                  {article.category && (
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: article.category.color }} />
                      {article.category.name}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    {article._count?.views || 0}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDistanceToNow(new Date(article.updatedAt), { addSuffix: true, locale: ptBR })}
                  </span>
                  {article.tags?.slice(0, 4).map(({ tag }) => (
                    <span key={tag.id} className="px-2 py-0.5 bg-gray-100 rounded-full">{tag.name}</span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
