import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, BookOpen, FolderOpen, Search,
  Users, BarChart2, PlusCircle, LogOut, ChevronDown, ChevronRight,
  Database, Server, Shield, Headphones, Code2, BookMarked
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../api/axios'
import clsx from 'clsx'

const ICONS = { database: Database, server: Server, shield: Shield, headphones: Headphones, code: Code2, folder: FolderOpen }

function NavItem({ to, icon: Icon, label, end = false }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        clsx('flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all',
          isActive ? 'bg-primary-600 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white')
      }
    >
      <Icon className="w-4 h-4 flex-shrink-0" />
      {label}
    </NavLink>
  )
}

export default function Sidebar() {
  const { user, logout, isAdmin, canApprove } = useAuth()
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [catsOpen, setCatsOpen] = useState(true)

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data)).catch(() => {})
  }, [])

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <aside className="w-64 bg-gray-900 flex flex-col h-screen sticky top-0">
      <div className="p-5 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <BookMarked className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-sm leading-tight">Base de</h1>
            <h1 className="text-primary-400 font-bold text-sm leading-tight">Conhecimento</h1>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <NavItem to="/" icon={LayoutDashboard} label="Dashboard" end />
        <NavItem to="/articles" icon={BookOpen} label="Artigos" />
        <NavItem to="/search" icon={Search} label="Buscar" />

        {canApprove && (
          <NavItem to="/articles?status=pending_review" icon={BookOpen} label="Para Revisar" />
        )}

        <div className="pt-2">
          <button
            onClick={() => setCatsOpen(!catsOpen)}
            className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider hover:text-gray-300"
          >
            <span>Categorias</span>
            {catsOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>

          {catsOpen && (
            <div className="space-y-0.5 ml-2">
              {categories.map((cat) => {
                const Icon = ICONS[cat.icon] || FolderOpen
                return (
                  <NavLink
                    key={cat.id}
                    to={`/articles?category=${cat.id}`}
                    className={({ isActive }) =>
                      clsx('flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-all',
                        isActive ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-700 hover:text-gray-200')
                    }
                  >
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
                    <span className="truncate">{cat.name}</span>
                    <span className="ml-auto text-gray-500 text-xs">{cat._count?.articles || 0}</span>
                  </NavLink>
                )
              })}
            </div>
          )}
        </div>

        <div className="pt-2 border-t border-gray-700 mt-2">
          <p className="px-3 py-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">Gestão</p>
          <NavItem to="/categories" icon={FolderOpen} label="Categorias" />
          <NavItem to="/metrics" icon={BarChart2} label="Métricas" />
          {isAdmin && <NavItem to="/admin/users" icon={Users} label="Usuários" />}
        </div>
      </nav>

      <div className="p-3 border-t border-gray-700">
        <NavLink
          to="/articles/new"
          className="flex items-center justify-center gap-2 w-full py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors mb-3"
        >
          <PlusCircle className="w-4 h-4" />
          Novo Artigo
        </NavLink>
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold">{user?.name?.charAt(0).toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-medium truncate">{user?.name}</p>
            <p className="text-gray-400 text-xs truncate">{user?.role}</p>
          </div>
          <button onClick={handleLogout} title="Sair" className="p-1 text-gray-400 hover:text-white transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
