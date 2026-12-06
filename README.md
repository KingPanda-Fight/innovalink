# InnovaLink: Plataforma de Retos de Innovación Abierta

**InnovaLink** es una plataforma web responsiva desarrollada por **OrvexTec (Orvex Technologies)** en colaboración con **Orizon**, diseñada para conectar a pequeñas y medianas empresas (PYMES) de las Provincias Centrales de Panamá (principalmente Coclé y Veraguas) con talento emergente —estudiantes universitarios, *freelancers* y profesionales independientes— mediante la publicación, postulación, evaluación y premiación de retos de innovación empresarial.

---

## Flujo de Ramas del Repositorio

| Rama | Propósito |
| :--- | :--- |
| **`main`** | Rama base y de referencia general del proyecto (documentación introductoria). |
| **`testing`** | Rama de integración, pruebas automatizadas (`pytest` / `next build`) y validación con usuarios. |
| **`develop`** | Rama principal de desarrollo: contiene el código fuente completo (**FastAPI + Next.js + PostgreSQL/Docker**), scripts de `setup-comandos/` y toda la documentación formal del proyecto en `Docs/`. |

---

## Stack Tecnológico

* **Frontend:** Next.js 16 (React 19 + TypeScript + Tailwind CSS 4)
* **Backend:** FastAPI (Python 3.13 + SQLAlchemy 2.0 + Argon2id + PyJWT + SlowAPI)
* **Base de Datos:** PostgreSQL 16 (Docker Compose con entornos separados de desarrollo y pruebas)
* **Metodología:** Tradicional – Modelo en V / Cascada con Control Formal de Cambios

---

## Equipo del Proyecto

* **Wilmer Morales** – Gerente / Administrador del Proyecto
* **Eduardo Sánchez** – Equipo de Desarrollo (Backend, BD y Seguridad)
* **Elian Montenegro** – Equipo de Desarrollo (Middleware, UI y Documentación)
* **Patrocinadores:** Kevin Sánchez (Orizon) y Carlos Mendoza (OrvexTec)

---

> Para acceder al código fuente completo, scripts de instalación (`setup-comandos/`) y entregables formales (`Docs/`), cambia a la rama **`develop`**:
> ```bash
> git checkout develop
> ```
