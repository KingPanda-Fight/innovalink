# 06 - Comandos de Ejecución Diaria (Desarrollo y Pruebas)
# Ejecutar cada bloque en una terminal separada desde la raíz "Innovalink semestral"

# --- TERMINAL 1: Base de datos PostgreSQL ---
# cd app
# docker compose up -d

# --- TERMINAL 2: Backend FastAPI (http://localhost:8000/docs) ---
# cd app\backend
# .\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000

# --- TERMINAL 3: Frontend Next.js (http://localhost:3000) ---
# cd app\frontend
# pnpm run dev

# --- PRUEBAS AUTOMATIZADAS ---
# Backend (pytest):
# cd app\backend; .\.venv\Scripts\pytest.exe -v
#
# Frontend (lint & build):
# cd app\frontend; pnpm run lint; pnpm run build
