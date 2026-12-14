import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Bell, User } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import Badge from '../UI/Badge'

export default function Header({ title }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  function handleSearch(e) {
    e.preventDefault()
    if (query.trim().length >= 2) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`)
      setQuery('')
    }
  }

  return (
    <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-4">
      <div className="flex-1">
        {title && <h2 className="text-xl font-semibold text-gray-900">{title}</h2>}
      </div>

      <form onSubmit={handleSearch} className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar artigos..."
          className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent w-64"
        />
      </form>

      <div className="flex items-center gap-2">
        <Badge value={user?.role} />
        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
          <span className="text-primary-700 text-sm font-bold">{user?.name?.charAt(0).toUpperCase()}</span>
        </div>
      </div>
    </header>
  )
}
