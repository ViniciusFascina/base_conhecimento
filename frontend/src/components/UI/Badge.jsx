import clsx from 'clsx'

const variants = {
  draft: 'bg-gray-100 text-gray-700',
  pending_review: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-blue-100 text-blue-800',
  published: 'bg-green-100 text-green-800',
  archived: 'bg-gray-200 text-gray-600',
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-yellow-100 text-yellow-700',
  high: 'bg-orange-100 text-orange-700',
  critical: 'bg-red-100 text-red-700',
  admin: 'bg-purple-100 text-purple-800',
  curator: 'bg-blue-100 text-blue-800',
  leader: 'bg-indigo-100 text-indigo-800',
  contributor: 'bg-gray-100 text-gray-700',
}

const labels = {
  draft: 'Rascunho',
  pending_review: 'Em revisão',
  approved: 'Aprovado',
  published: 'Publicado',
  archived: 'Arquivado',
  low: 'Baixa',
  medium: 'Média',
  high: 'Alta',
  critical: 'Crítica',
  admin: 'Admin',
  curator: 'Curador',
  leader: 'Líder',
  contributor: 'Colaborador',
}

export default function Badge({ value, label, className }) {
  return (
    <span className={clsx('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', variants[value] || 'bg-gray-100 text-gray-700', className)}>
      {label || labels[value] || value}
    </span>
  )
}
