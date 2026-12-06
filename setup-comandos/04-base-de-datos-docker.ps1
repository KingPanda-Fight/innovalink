# 04 - Stack Completo en Docker (PostgreSQL 16 Dev/Test + Backend FastAPI + Frontend Next.js)
# Ejecutar desde la raíz "Innovalink semestral"

# 1. Construir y levantar todos los contenedores en segundo plano
Push-Location "app"
docker compose up -d --build
Pop-Location

# 2. Verificar estado de los contenedores
docker ps --filter "name=innovalink_"

# 3. Ver logs en vivo (opcional)
# Push-Location "app"; docker compose logs -f; Pop-Location

# 4. Detener contenedores (cuando termines de trabajar)
# Push-Location "app"; docker compose down; Pop-Location
