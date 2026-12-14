# Base de Conhecimento

Sistema interno para equipes de TI registrarem e consultarem procedimentos, soluções de incidentes e documentação técnica.

## Funcionalidades

- Artigos com editor de texto rico, categorias, tags e histórico de versões
- Busca por título, resumo e conteúdo
- Perfis de acesso: administrador, curador e colaborador, com as permissões checadas na API
- Gestão de usuários (somente administrador)
- Página de métricas de uso da base
- Autenticação com JWT e senhas com bcrypt

## Stack

- **Backend:** Node.js, Express, Prisma (SQLite)
- **Frontend:** React, Vite, Tailwind CSS

## Como rodar

Pré-requisito: Node.js 18+.

```bash
# backend
cd backend
cp .env.example .env      # ajuste JWT_SECRET
npm install
npx prisma migrate dev
node prisma/seed.js       # cria usuários e artigos de exemplo

# frontend
cd ../frontend
npm install
```

Depois, na raiz: `./start.sh` sobe a API em `http://localhost:3001` e o front em `http://localhost:5173`.

### Usuários de demonstração (criados pelo seed)

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador | admin@empresa.com | admin123 |
| Curador | curador@empresa.com | user123 |
| Colaborador | colaborador@empresa.com | user123 |

Troque essas senhas antes de usar fora do ambiente local.
