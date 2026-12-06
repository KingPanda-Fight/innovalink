# 02 - Instalación del Backend (FastAPI + PostgreSQL + Seguridad + Pruebas)
# Ejecutar desde la raíz del proyecto: "Innovalink semestral"

# 1. Crear estructura de carpetas
New-Item -ItemType Directory -Force -Path "setup-comandos", "app\backend", "app\frontend"

# 2. Crear entorno virtual de Python
python -m venv "app\backend\.venv"

# 3. Actualizar pip dentro del entorno virtual
& "app\backend\.venv\Scripts\python.exe" -m pip install --upgrade pip

# 4. Instalar dependencias principales del backend y seguridad
& "app\backend\.venv\Scripts\pip.exe" install `
    fastapi `
    "uvicorn[standard]" `
    sqlalchemy `
    alembic `
    "psycopg[binary]" `
    pydantic `
    pydantic-settings `
    "pwdlib[argon2]" `
    pyjwt `
    python-multipart `
    slowapi `
    email-validator `
    pytest `
    httpx

# 5. Exportar dependencias exactas a requirements.txt
& "app\backend\.venv\Scripts\pip.exe" freeze > "app\backend\requirements.txt"

# Para activar el entorno virtual manualmente en tu terminal:
# .\app\backend\.venv\Scripts\Activate.ps1
