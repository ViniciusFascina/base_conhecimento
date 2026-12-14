#!/bin/bash
set -e

export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

ROOT="$(cd "$(dirname "$0")" && pwd)"

echo "🚀 Iniciando Base de Conhecimento..."
echo ""

# Backend
echo "▶ Backend (API) em http://localhost:3001"
cd "$ROOT/backend"
npm run dev &
BACKEND_PID=$!

sleep 2

# Frontend
echo "▶ Frontend em http://localhost:5173"
cd "$ROOT/frontend"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ Sistema iniciado!"
echo "   Frontend: http://localhost:5173"
echo "   API:      http://localhost:3001/api"
echo ""
echo "Pressione Ctrl+C para parar."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Sistema parado.'" EXIT
wait
