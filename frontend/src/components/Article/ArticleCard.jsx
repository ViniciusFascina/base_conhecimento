import { Link } from 'react-router-dom'
import { Eye, MessageSquare, Clock, User } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import Badge from '../UI/Badge'

export default function ArticleCard({ article }) {
  const timeAgo = formatDistanceToNow(new Date(article.updatedAt), { addSuffix: true, locale: ptBR })

  return (
    <Link to={`/articles/${article.id}`} className="block">
      <div className="bg-white rounded-xl border border-gray-100 hover:border-primary-200 hover:shadow-md transition-all p-5 group">
        <div className="flex items-start justify-between gap-3 mb-3">
          <h3 className="font-semibold text-gray-900 group-hover:text-primary-700 transition-colors line-clamp-2 text-sm leading-snug">
            {article.title}
          </h3>
          <Badge value={article.criticality} className="flex-shrink-0 mt-0.5" />
        </div>

        {article.summary && (
          <p className="text-gray-500 text-xs line-clamp-2 mb-3 leading-relaxed">{article.summary}</p>
        )}

        <div className="flex flex-wrap gap-1.5 mb-3">
          {article.tags?.slice(0, 3).map(({ tag }) => (
            <span key={tag.id} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
              {tag.name}
            </span>
          ))}
          {article.tags?.length > 3 && (
            <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded-full">+{article.tags.length - 3}</span>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {article._count?.views || 0}
            </span>
            <span className="flex items-center gap-1">
              <MessageSquare className="w-3 h-3" />
              {article._count?.comments || 0}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {timeAgo}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {article.category && (
              <span className="flex items-center gap-1 text-xs text-gray-500">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: article.category.color }} />
                {article.category.name}
              </span>
            )}
            <Badge value={article.status} className="ml-1" />
          </div>
        </div>

        <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-gray-50">
          <User className="w-3 h-3 text-gray-400" />
          <span className="text-xs text-gray-400">{article.author?.name}</span>
        </div>
      </div>
    </Link>
  )
}
