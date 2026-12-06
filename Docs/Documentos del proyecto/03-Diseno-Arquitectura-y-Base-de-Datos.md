# Diseño de Arquitectura y Base de Datos (EDT 1.2.2)

**Proyecto:** InnovaLink  
**Patrón Arquitectónico:** Monolito Modular con Capas Limpias (*Layered Modular Monolith*)  
**Motor de Base de Datos:** PostgreSQL 16 (SQLAlchemy 2.0 ORM)

---

## 1. Arquitectura Lógica del Sistema

```text
Cliente Web (Next.js 16 + Tailwind CSS)
   │  HTTPS / REST JSON + JWT (Bearer / HttpOnly Cookie)
   ▼
API FastAPI (app/backend/app/main.py)
   ├── Middleware: CORS Estricto · Security Headers · SlowAPI Rate Limiter
   └── Módulos de Negocio (EDT 1.3.2 – 1.3.6):
        ├── auth/         (Registro Ley 81, Login Argon2id/JWT, Perfiles)
        ├── challenges/   (Publicación y búsqueda de retos)
        ├── proposals/    (Envío de propuestas y validación PDF)
        ├── evaluations/  (Calificación, ganador y cierre de reto)
        ├── rewards/      (Declaración y entrega externa de recompensas)
        └── audit/        (Bitácora inmutable de seguridad)
```

---

## 2. Diagrama Entidad–Relación (Base de Datos)

```mermaid
erDiagram
    USERS ||--o| PROFILES : "tiene"
    USERS ||--o{ CHALLENGES : "publica (empresa)"
    USERS ||--o{ PROPOSALS : "envía (solucionador)"
    CHALLENGES ||--o{ PROPOSALS : "recibe"
    CHALLENGES ||--o| REWARDS : "declara"
    PROPOSALS ||--o{ EVALUATIONS : "es evaluada en"
    USERS ||--o{ EVALUATIONS : "evalúa"
    PROPOSALS ||--o| REWARDS : "gana"

    USERS {
        int id PK
        string email UK
        string password_hash
        string full_name
        string role
        bool consent_ley81
        bool accepted_ip_terms
        bool is_active
        datetime created_at
    }
    PROFILES {
        int id PK
        int user_id FK
        string organization_name
        string sector_or_specialty
        string province
        text bio
        string portfolio_url
    }
    CHALLENGES {
        int id PK
        int company_id FK
        string title
        text description
        text requirements
        text evaluation_criteria
        string category
        datetime deadline
        string status
    }
    PROPOSALS {
        int id PK
        int challenge_id FK
        int solver_id FK
        string title
        text summary
        string attachment_path
        bool accepted_ip_terms
        string status
    }
    EVALUATIONS {
        int id PK
        int proposal_id FK
        int evaluator_id FK
        float score
        text comments
        bool is_winner
    }
    REWARDS {
        int id PK
        int challenge_id FK
        string reward_type
        float amount_balboas
        text conditions
        text external_delivery_note
        int winner_proposal_id FK
        string status
    }
    AUDIT_LOGS {
        int id PK
        int user_id
        string action
        string entity
        int entity_id
        string ip_address
        text details
        datetime created_at
    }
```
