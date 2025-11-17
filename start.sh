#!/bin/bash

echo "🚀 Iniciando ArreglaMax..."
echo ""

# Iniciar backend
echo "📊 Iniciando Backend en puerto 3000..."
cd backend && node server.js &
BACKEND_PID=$!

# Esperar un momento para que el backend inicie
sleep 2

# Iniciar frontend
echo "🎨 Iniciando Frontend en puerto 5173..."
cd ../frontend && npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ ArreglaMax está corriendo!"
echo "📊 Backend API: http://localhost:3000"
echo "🎨 Frontend: http://localhost:5173"
echo ""
echo "Presiona Ctrl+C para detener ambos servicios"

# Esperar a que se presione Ctrl+C
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait
