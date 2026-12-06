# Comandos de Instalación y Configuración – Proyecto InnovaLink

Esta carpeta contiene todos los scripts y comandos exactos utilizados para diagnosticar el entorno, instalar las dependencias del proyecto (**FastAPI + Next.js + PostgreSQL**) y preparar la base de datos separada para desarrollo y pruebas.

## Estructura Generada

```text
Innovalink semestral/
├── app/
│   ├── backend/               # API FastAPI + Python 3.13 (.venv aislado)
│   │   ├── .venv/
│   │   └── requirements.txt
│   ├── frontend/              # Web App Next.js 16 + TypeScript + Tailwind CSS 4
│   └── docker-compose.yml     # PostgreSQL 16 (puerto 5432 dev / puerto 5433 test)
└── setup-comandos/
    ├── 01-diagnostico-entorno.ps1
    ├── 02-instalacion-backend-fastapi.ps1
    ├── 03-instalacion-frontend-nextjs.ps1
    ├── 04-base-de-datos-docker.ps1
    └── README.md
```

## Orden de Ejecución

| Paso | Archivo | Descripción |
| :-: | :--- | :--- |
| **1** | `01-diagnostico-entorno.ps1` | Verifica `node`, `npm`, `npx`, `pnpm`, `python`, `pip`, `git` y `docker`. |
| **2** | `02-instalacion-backend-fastapi.ps1` | Crea `app\backend\.venv` e instala FastAPI, Uvicorn, SQLAlchemy, Alembic, Psycopg 3, Pydantic, Argon2 (`pwdlib`), PyJWT, SlowAPI, Pytest y HTTPX; congela `requirements.txt`. |
| **3** | `03-instalacion-frontend-nextjs.ps1` | Crea la app Next.js en `app\frontend` con TypeScript, Tailwind CSS y ESLint usando `pnpm`, e instala `lucide-react` y `zod`. |
| **4** | `04-base-de-datos-docker.ps1` | Levanta `postgres_dev` (`5432`) y `postgres_test` (`5433`) con Docker Compose. |
| **5** | `05-setup-nuevo-dispositivo.ps1` | **Script todo-en-uno** para configurar el proyecto en una nueva PC (`.venv`, `pnpm install`, `.env`, Docker y `pytest`). |
| **6** | `06-ejecucion-y-pruebas.ps1` | Comandos rápidos para iniciar backend, frontend y correr pruebas diarias. |

## Cadena de Conexión a PostgreSQL Local

- **Desarrollo:** `postgresql+psycopg://innovalink:innovalink_dev_password@localhost:5432/innovalink_db`
- **Pruebas:** `postgresql+psycopg://innovalink_test:innovalink_test_password@localhost:5433/innovalink_test_db`
