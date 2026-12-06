# Manual Técnico de Instalación y Manual de Usuario (EDT 1.5.1 y 1.5.2)

---

## Parte I: Instalación y Configuración en Otros Dispositivos

### 1. Requisitos Previos del Sistema
* **Python 3.13+**
* **Node.js 20+** y **pnpm** (`npm install -g pnpm`)
* **Git**
* **Docker Desktop** (para levantar PostgreSQL 16 localmente)

### 2. Instalación Automática (Windows / PowerShell)
En la carpeta `setup-comandos/` se encuentran todos los scripts listos para replicar el proyecto en cualquier computadora nueva. Ejecuta desde la raíz del proyecto:

```powershell
.\setup-comandos\05-setup-nuevo-dispositivo.ps1
```

Este script ejecuta automáticamente:
1. Diagnóstico de herramientas instaladas (`01-diagnostico-entorno.ps1`).
2. Creación del entorno virtual `app\backend\.venv` e instalación de `app\backend\requirements.txt`.
3. Creación de `app\backend\.env` y `app\frontend\.env.local` desde los `.env.example`.
4. Instalación de dependencias del frontend con `pnpm install`.
5. Arranque de contenedores PostgreSQL (`postgres_dev` en puerto `5432` y `postgres_test` en puerto `5433`) si Docker está activo.
6. Ejecución de la suite de pruebas automatizadas `pytest`.

### 3. Ejecución Manual Diaria
* **Base de datos:** `cd app; docker compose up -d`
* **Backend API:** `cd app\backend; .\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000` (Swagger disponible en `http://localhost:8000/docs`)
* **Frontend Web:** `cd app\frontend; pnpm run dev` (Disponible en `http://localhost:3000`)

---

## Parte II: Manual de Usuario Rápido (EDT 1.5.1)

### 1. Registro e Inicio de Sesión
1. Ingresa a `/register`.
2. Selecciona tu rol: **Solucionador** (estudiante, *freelancer* o profesional) o **Empresa (PYME)**.
3. Completa tus datos y marca obligatoriamente las casillas de **Consentimiento Ley 81 de 2019** y **Términos de Propiedad Intelectual**.
4. Inicia sesión en `/login` para acceder a tu panel personalizado (`/dashboard`).

### 2. Flujo para Empresas (PYME)
1. En `/dashboard`, completa el formulario **Publicar nuevo reto de innovación** indicando título, descripción, requisitos, criterios de evaluación y recompensa (económica en B/. o reconocimiento) con sus condiciones de entrega externa.
2. Consulta las propuestas recibidas en tus retos, califícalas (`0–100`) y selecciona la propuesta ganadora para cerrar el reto.
3. Una vez entregada la recompensa por el medio externo acordado, registra la nota de entrega en el sistema.

### 3. Flujo para Solucionadores
1. Explora el catálogo de retos abiertos en la página principal (`/`) usando el buscador.
2. Envía tu propuesta aceptando los términos de propiedad intelectual del reto y adjuntando tu documento técnico en formato **PDF** (máx. 10 MB).
3. Da seguimiento al estado de tus postulaciones (`enviada`, `en_revision`, `ganadora`, `no_seleccionada`) desde `/dashboard`.
