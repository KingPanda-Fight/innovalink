# 04 - Setup Inicial del Stack en Docker (Ejecutar la primera vez o cuando agregues librerías nuevas)
# Configura PostgreSQL 16 (Dev/Test), Backend FastAPI y Frontend Next.js con Hot-Reload automático.
# Los contenedores NO arrancan solos al encender la PC (restart: "no") para no consumir recursos.
# Cuando quieras encender/apagar sin reconstruir:
#   Encender: cd app; docker compose up -d
#   Apagar:   cd app; docker compose down

Push-Location "app"
docker compose up -d --build
Pop-Location

docker ps --filter "name=innovalink_"
