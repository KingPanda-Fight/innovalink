# 05 - Configuración completa en un Nuevo Dispositivo (Windows / PowerShell)
# Ejecutar desde la raíz del proyecto: "Innovalink semestral"

Write-Host "=== Configurando InnovaLink en nuevo dispositivo ===" -ForegroundColor Cyan

# 1. Verificar requisitos mínimos (Python, Node, pnpm, Git, Docker)
& "$PSScriptRoot\01-diagnostico-entorno.ps1"

# 2. Configurar Backend Python
Write-Host "`n[1/4] Configurando Backend (FastAPI)..." -ForegroundColor Yellow
if (-not (Test-Path "app\backend\.venv")) {
    python -m venv "app\backend\.venv"
}
& "app\backend\.venv\Scripts\python.exe" -m pip install --upgrade pip
& "app\backend\.venv\Scripts\pip.exe" install -r "app\backend\requirements.txt"

if (-not (Test-Path "app\backend\.env")) {
    Copy-Item "app\backend\.env.example" "app\backend\.env"
    Write-Host "Archivo app\backend\.env creado desde .env.example" -ForegroundColor Green
}

# 3. Configurar Frontend Next.js
Write-Host "`n[2/4] Configurando Frontend (Next.js)..." -ForegroundColor Yellow
Push-Location "app\frontend"
pnpm install
if (-not (Test-Path ".env.local")) {
    Copy-Item ".env.example" ".env.local"
    Write-Host "Archivo app\frontend\.env.local creado desde .env.example" -ForegroundColor Green
}
Pop-Location

# 4. Levantar PostgreSQL con Docker (si Docker Desktop está corriendo)
Write-Host "`n[3/4] Intentando levantar PostgreSQL en Docker..." -ForegroundColor Yellow
$dockerRunning = docker info 2>$null
if ($LASTEXITCODE -eq 0) {
    Push-Location "app"
    docker compose up -d
    Pop-Location
} else {
    Write-Host "AVISO: Docker Desktop no está activo. Inicia Docker Desktop y ejecuta 04-base-de-datos-docker.ps1" -ForegroundColor DarkYellow
}

# 5. Ejecutar pruebas automatizadas del Backend
Write-Host "`n[4/4] Ejecutando pruebas del Backend (pytest)..." -ForegroundColor Yellow
Push-Location "app\backend"
& ".\.venv\Scripts\pytest.exe" -v
Pop-Location

Write-Host "`n=== Setup completado ===" -ForegroundColor Cyan
Write-Host "Para iniciar Backend: cd app\backend; .\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000"
Write-Host "Para iniciar Frontend: cd app\frontend; pnpm run dev"
