import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Layout from './components/Layout/Layout'
import { FullPageSpinner } from './components/UI/Spinner'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ArticleList from './pages/articles/ArticleList'
import ArticleView from './pages/articles/ArticleView'
import ArticleForm from './pages/articles/ArticleForm'
import Search from './pages/Search'
import Categories from './pages/categories/Categories'
import Metrics from './pages/Metrics'
import Users from './pages/admin/Users'

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/articles': 'Artigos',
  '/articles/new': 'Novo Artigo',
  '/search': 'Buscar',
  '/categories': 'Categorias',
  '/metrics': 'Métricas',
  '/admin/users': 'Usuários',
}

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth()
  if (loading) return <FullPageSpinner />
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />
  return children
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/" element={<ProtectedRoute><Layout title="Dashboard"><Dashboard /></Layout></ProtectedRoute>} />
      <Route path="/articles" element={<ProtectedRoute><Layout><ArticleList /></Layout></ProtectedRoute>} />
      <Route path="/articles/new" element={<ProtectedRoute><Layout title="Novo Artigo"><ArticleForm /></Layout></ProtectedRoute>} />
      <Route path="/articles/:id" element={<ProtectedRoute><Layout><ArticleView /></Layout></ProtectedRoute>} />
      <Route path="/articles/:id/edit" element={<ProtectedRoute><Layout title="Editar Artigo"><ArticleForm /></Layout></ProtectedRoute>} />
      <Route path="/search" element={<ProtectedRoute><Layout title="Buscar"><Search /></Layout></ProtectedRoute>} />
      <Route path="/categories" element={<ProtectedRoute><Layout title="Categorias"><Categories /></Layout></ProtectedRoute>} />
      <Route path="/metrics" element={<ProtectedRoute><Layout title="Métricas"><Metrics /></Layout></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute adminOnly><Layout title="Usuários"><Users /></Layout></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      </AuthProvider>
    </BrowserRouter>
  )
}
