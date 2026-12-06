# Propuesta Técnica Integral: Metodología Tradicional, Arquitectura, Stack e Infraestructura para InnovaLink

**Proyecto:** InnovaLink – Plataforma de retos de innovación abierta para empresas y talento emergente  
**Organización:** OrvexTec – Orvex Technologies  
**Equipo:** Wilmer Morales (Gerente), Eduardo Sánchez (Desarrollo), Elian Montenegro (Desarrollo)  
**Restricciones clave del Acta y Análisis de Riesgos:** Metodología tradicional (no ágil), presupuesto máximo **B/. 600.00**, cierre **05/12/2026**, plataforma web responsiva (`< 3 s`), transmisión HTTPS, contraseñas con hash, bitácoras de auditoría, ambiente de pruebas separado y cumplimiento de la Ley 81 de 2019.

---

## 1. Metodología Tradicional Recomendada

Dado que el proyecto no utiliza metodologías ágiles y se rige por fases secuenciales, hitos cerrados y aprobación formal (modelo predictivo / PMBOK), la elección de la variante tradicional es crítica para evitar el riesgo **Catastrófico (201)** identificado en el Análisis de Riesgos (retrasos sin holgura y defectos detectados tarde).

### 1.1 Comparativa de Metodologías Tradicionales (No Ágiles)

| Metodología Tradicional | Cómo funciona | Ventajas en InnovaLink | Desventajas en InnovaLink | Veredicto |
| :--- | :--- | :--- | :--- | :---: |
| **Modelo en V (V-Model) + Cascada con Retroalimentación** | Fases secuenciales con documentación formal donde **cada fase de definición tiene su fase espejo de pruebas** (Requisitos ↔ Aceptación; Arquitectura ↔ Sistema; Módulos ↔ Unitarias). Permite retroceder un paso vía Control de Cambios. | 100 % compatible con el Acta y MS Project; obliga a diseñar los casos de prueba desde el día 1, evitando defectos críticos al final. | Requiere disciplina documental en análisis y diseño antes de programar. | **RECOMENDADA** |
| **Cascada Pura (Waterfall Clásico)** | Secuencia estricta sin retorno entre fases hasta el final. | Simple de planificar en cronograma lineal. | Muy rígida: si falla un requisito en pruebas (noviembre), no contempla retorno controlado; alto riesgo de retraso. | **Riesgosa si es 100% rígida** |
| **Modelo en Espiral (Boehm)** | Ciclos repetitivos con análisis de riesgo y prototipos en cada vuelta. | Excelente para gestionar riesgos técnicos complejos. | Pensada para proyectos grandes de larga duración; demasiada sobrecarga para 12 semanas y 3 personas. | **No práctica** |
| **RUP (Rational Unified Process)** | Iterativo tradicional por fases (Inicio, Elaboración, Construcción, Transición) con múltiples artefactos UML. | Muy completa y formal. | Exceso de documentación y roles formales para un equipo de 3 estudiantes. | **Sobredimensionada** |

### 1.2 Aplicación del Modelo en V a InnovaLink

El **Modelo en V** conserva intactas las fechas e hitos del Plan de Trabajo de InnovaLink, pero vincula directamente cada entregable documental con su verificación correspondiente:

```mermaid
flowchart TB
    subgraph IZQ["Definición y Diseño (Octubre)"]
        F1["1. Levantamiento y Requisitos (10–23 Oct)"] --> F2["2. Diseño de Arquitectura y BD (24–30 Oct)"]
        F2 --> F3["3. Diseño Detallado de Módulos (24–30 Oct)"]
    end

    F3 --> F4["4. Codificación del Prototipo (31 Oct – 13 Nov)"]

    subgraph DER["Verificación y Validación (Noviembre – Diciembre)"]
        F4 --> F5["5. Pruebas Unitarias y Funcionales por Módulo (14–16 Nov)"]
        F5 --> F6["6. Pruebas de Integración, Seguridad y Usabilidad (17–18 Nov)"]
        F6 --> F7["7. Validación con 30 Usuarios y Aceptación Final (19 Nov – 03 Dic)"]
    end

    F1 -. "Plan de Validación (30 usuarios)" .-> F7
    F2 -. "Pruebas Sistema / Seguridad / <3s" .-> F6
    F3 -. "Casos de Prueba por Módulo EDT" .-> F5
```

**Reglas de control tradicional (PMBOK) para el equipo:**
1. **Puertas de fase (*Stage-Gates*):** Ninguna fase inicia sin aprobación formal del entregable anterior (Acta → Plan/EDT → Requisitos → Diseño → Desarrollo → Pruebas → Cierre).
2. **Control Formal de Cambios:** Si durante las pruebas se detecta una necesidad nueva, se evalúa impacto en tiempo/costo y se aprueba por el Gerente de Proyecto (y Patrocinador si afecta fecha o presupuesto).
3. **Reserva de contingencia:** Dentro de las 2 semanas de desarrollo (`31/10` – `13/11`), reservar los últimos **2 días** como colchón de estabilización antes de pasar al ambiente de pruebas.

---

## 2. Arquitectura de Software Recomendada

Para un equipo de **3 personas** y **5 módulos funcionales**, se recomienda un **Monolito Modular con Arquitectura en Capas Limpias (Cebolla Pragmática)**.

### 2.1 ¿Por qué no Arquitectura en Cebolla estricta ni Microservicios?

| Arquitectura | Evaluación para InnovaLink |
| :--- | :--- |
| **Monolito Modular (Capas Limpias / Cebolla Pragmática)** *(Elegida)* | Mantiene un solo despliegue y repositorio, pero separa el código por módulos de la EDT (`auth`, `challenges`, `proposals`, `evaluations`, `rewards`, `audit`) con 3 capas internas claras. Rápida de implementar y fácil de mantener. |
| **Cebolla (Onion) / Hexagonal Estricta** | Exige múltiples anillos, interfaces y *mappers* de DTO por cada entidad. En un equipo de 3 personas con 2 semanas de desarrollo genera sobre-ingeniería y riesgo de incumplir la fecha de entrega. |
| **Microservicios** | Inviable para este alcance: multiplica la complejidad de red, autenticación distribuida, costos de servidores y latencia (riesgo de superar los `< 3 s`). |

### 2.2 Estructura Modular y Capas Internas

```text
innovalink/
├── src/
│   ├── modules/
│   │   ├── auth/            # EDT 1.3.2: Registro, login, perfiles, RBAC
│   │   ├── challenges/      # EDT 1.3.3: Publicación y consulta de retos
│   │   ├── proposals/       # EDT 1.3.4: Envío y adjuntos de propuestas
│   │   ├── evaluations/     # EDT 1.3.5: Calificación, ganador y cierre
│   │   ├── rewards/         # EDT 1.3.6: Registro y condiciones de recompensas
│   │   └── audit/           # Bitácoras de eventos críticos y errores
│   └── shared/              # Middleware HTTPS/CORS, rate-limit, BD, storage, mailer
├── tests/                   # Pruebas espejo del Modelo en V (unitarias, API, E2E)
└── docs/                    # OpenAPI/Swagger, diagramas BD, manuales
```

**Regla de las 3 capas dentro de cada módulo:**
1. **Capa de Presentación / API (`routes` / `controllers`):** Recibe peticiones HTTP, valida esquemas de entrada y verifica permisos por rol (RBAC). No contiene lógica de negocio ni SQL.
2. **Capa de Lógica de Negocio (`services`):** Implementa las reglas del dominio (ej. impedir que una empresa postule a su propio reto; cerrar reto automáticamente al elegir ganador) y registra eventos en `audit`.
3. **Capa de Infraestructura / Datos (`repositories`):** Ejecuta consultas parametrizadas a PostgreSQL vía ORM, gestiona archivos en almacenamiento objeto y envía correos.

---

## 3. Stack Tecnológico Recomendado

Alineado con las capacidades del equipo (Python / PHP / Web) y la exigencia de plataforma web responsiva compatible con Chrome, Edge, Firefox, Brave y dispositivos móviles.

| Capa | Opción A: Python + React *(Recomendada si priorizan Python)* | Opción B: Full-Stack TypeScript *(Un solo lenguaje)* | Opción C: PHP Tradicional *(Máxima velocidad en CRUD)* |
| :--- | :--- | :--- | :--- |
| **Frontend** | **Next.js (React) + Tailwind CSS + shadcn/ui** | **Next.js (App Router) + TypeScript + Tailwind CSS** | **Laravel Blade + Alpine.js / Livewire + Tailwind CSS** |
| **Backend / API** | **FastAPI (Python 3.12)** *(OpenAPI automático + Pydantic)* | **Next.js Route Handlers / NestJS** | **Laravel 11 (PHP 8.3)** |
| **Base de Datos** | **PostgreSQL 16** | **PostgreSQL 16** | **PostgreSQL 16** o **MySQL 8** |
| **ORM / Migraciones** | **SQLAlchemy + Alembic** | **Prisma ORM** | **Eloquent ORM + Laravel Migrations** |
| **Almacenamiento (PDFs)** | **Cloudflare R2** o **Supabase Storage** | **Cloudflare R2** o **Supabase Storage** | **Cloudflare R2 (S3 compatible)** |

---

## 4. Seguridad de la Plataforma y Seguridad en APIs

Cubre todos los requisitos del Acta y cierra las brechas del **Componente Lógico (`Vr = 180`)**:

| Control de Seguridad | Implementación Técnica Recomendada | Riesgo Mitigado |
| :--- | :--- | :--- |
| **Cifrado en tránsito** | **HTTPS obligatorio (TLS 1.3)** con redirección HTTP→HTTPS y cabecera **HSTS**. | Interceptación de credenciales y propuestas. |
| **Hashing de contraseñas** | **Argon2id** (preferido) o **bcrypt** (factor de costo ≥ 12). Nunca texto plano. | Compromiso de cuentas ante fuga de BD. |
| **Autenticación en APIs** | **JWT de vida corta (15 min)** + **Refresh Token** en cookie **`HttpOnly`, `Secure`, `SameSite=Lax`**. | Robo de tokens mediante ataques XSS. |
| **Control de Acceso (RBAC + Anti-IDOR)** | Middleware por rol (`EMPRESA`, `SOLUCIONADOR`, `ADMIN`) + verificación estricta de propiedad (`challenge.company_id === user.id`). | Que un usuario modifique retos o vea propuestas ajenas. |
| **Validación e Integridad** | Validación estricta de esquemas (**Pydantic / Zod / FormRequest**) + consultas parametrizadas por ORM. | Inyección SQL, XSS y datos corruptos. |
| **Seguridad en archivos adjuntos** | Validar firma binaria (*magic bytes*) solo PDF/DOCX, tamaño máx. 10 MB, nombre UUID y descarga mediante **URLs firmadas temporales** desde bucket privado. | Carga de malware o acceso público sin permiso a propuestas. |
| **Rate Limiting y Anti-Bot** | Límite de peticiones por IP/usuario (ej. 5 intentos/min en `/login`) + **Cloudflare Turnstile** en registro y envío de propuestas. | Fuerza bruta y spam automatizado. |
| **Cabeceras y CORS** | **CORS** restringido al dominio oficial + cabeceras `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`. | Clickjacking y peticiones desde orígenes no autorizados. |
| **Bitácoras de Auditoría** | Tabla inmutable `audit_logs` (usuario, acción, IP, timestamp, recurso) + **Sentry** para errores de servidor. | Incidentes no detectados y falta de trazabilidad. |

---

## 5. Infraestructura, Ambientes y Presupuesto (≤ B/. 600.00)

Para resolver la falta de ambiente de pruebas separado (EDT `1.4.1`) y la brecha presupuestaria del Acta (`B/. 600.00`), se propone una infraestructura en la nube con **3 ambientes separados (`dev`, `staging`, `prod`)** aprovechando capas gratuitas y educativas:

| Componente de Infraestructura | Herramienta / Proveedor | Uso en InnovaLink | Costo Estimado (Periodo Proyecto) |
| :--- | :--- | :--- | :---: |
| **Dominio + DNS + SSL + WAF** | **Cloudflare** | Dominio `.com`/`.org`, certificado SSL automático, WAF y caché CDN (`< 3 s`). | **B/. 12.00 / año** |
| **Hosting Frontend** | **Vercel** (Hobby/Pro) o **Cloudflare Pages** | Despliegue automático con *Preview URLs* por cada Pull Request. | **B/. 0.00** |
| **Hosting Backend API** | **Railway** o **Render** (Docker) | Contenedor independiente para `staging` (pruebas) y `production`. | **B/. 0.00 – B/. 20.00 / mes** |
| **Base de Datos PostgreSQL + Backups** | **Supabase** o **Neon** | BD administrada con snapshots diarios automáticos y BD separada para pruebas. | **B/. 0.00** (Free Tier) |
| **Almacenamiento de Propuestas** | **Cloudflare R2** | 10 GB gratuitos sin costo de salida (*egress*) para PDFs y logos. | **B/. 0.00** |
| **Correos Transaccionales** | **Resend** o **Brevo** | Confirmación de cuenta, recuperación de clave y notificaciones de retos (3,000/mes gratis). | **B/. 0.00** |
| **Repositorio y CI/CD** | **GitHub + GitHub Actions** | Control de versiones, respaldo de código, ejecución automática de tests y escaneo de dependencias. | **B/. 0.00** (GitHub Education) |
| **Monitoreo de Errores** | **Sentry** | Alertas en tiempo real de excepciones en frontend y backend. | **B/. 0.00** (Developer Plan) |
| **TOTAL ESTIMADO (3 meses)** | | | **~B/. 12.00 – B/. 72.00** |

> **Nota sobre el Estudio Técnico:** Esta infraestructura digital cubre el desarrollo, pruebas y validación del prototipo dentro del tope de **B/. 600.00** del Acta. La inversión de oficina física (`B/. 17,567.37` en Penonomé) corresponde al escenario de operación presencial corporativa de OrvexTec y debe gestionarse como presupuesto organizacional separado.

---

## 6. Cumplimiento Legal y Plan de Pruebas (Cierre del Modelo en V)

1. **Cumplimiento Normativo en el Software (Panamá):**
   - **Ley 81 de 2019 (Protección de Datos):** Checkbox obligatorio de consentimiento informado al registrarse, enlace visible a Política de Privacidad y opción de descarga/eliminación de datos del perfil.
   - **Propiedad Intelectual y Recompensas:** Términos y condiciones aceptados al enviar una propuesta (definiendo titularidad de propuestas ganadoras y no ganadoras) y declaración obligatoria de monto, condiciones y pago externo de la recompensa al publicar un reto.
2. **Batería de Pruebas del Modelo en V (antes del `20/11/2026`):**
   - **Unitarias e Integración:** `Pytest` / `Vitest` / `PHPUnit` sobre reglas de negocio y permisos RBAC.
   - **API y Carga:** Colección automatizada en **Postman** + prueba básica de rendimiento verificando respuesta `< 3 s`.
   - **Compatibilidad y Usabilidad:** **Playwright** + ficha de evaluación de usabilidad con la muestra de **30 participantes** en Chrome, Edge, Firefox, Brave y vista móvil.
   - **Seguridad:** Escaneo con **OWASP ZAP** y auditoría de dependencias (`pip-audit` / `npm audit`) para garantizar **0 defectos críticos abiertos** al momento de la entrega final.
