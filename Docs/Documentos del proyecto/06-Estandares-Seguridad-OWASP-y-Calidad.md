# Marco de Estándares Internacionales, Calidad, Accesibilidad y Seguridad (OWASP 2025)

**Proyecto:** InnovaLink – Plataforma de retos de innovación abierta para empresas y talento emergente  
**Organización:** OrvexTec – Orvex Technologies  
**Alcance:** Alineación normativa de gestión, ingeniería de requisitos, calidad de producto, pruebas, seguridad de la información (ISO 27001 + OWASP Top 10 2025 + Passkeys WebAuthn + 2FA) y accesibilidad web (W3C WCAG 2.2).

---

## 1. Matriz General de Estándares y Aplicación en InnovaLink

| Estándar / Marco | Propósito de Referencia | Aplicación Concreta en InnovaLink | Evidencia en el Proyecto |
| :--- | :--- | :--- | :--- |
| **PMBOK® Guide (PMI)** | Dirección integral del proyecto (alcance, cronograma, costos, interesados, calidad, comunicaciones y riesgos). | Acta de Constitución, EDT de 5 niveles, Matriz RACI de 9 roles, Plan de Comunicaciones y Control Formal de Cambios. | `Talleres 4, 5, 6` y `Docs/Documentos del proyecto/04` |
| **ISO 21502:2020** | Gobernanza, estructura de fases, planificación, seguimiento y cierre de proyectos. | Ciclo de vida predictivo en fases secuenciales con *Stage-Gates*, roles de patrocinador/gerente, niveles de autoridad y acta de aceptación final. | `01-Capitulo-I`, `PROYECTO_INNOVALINK_COMPLETO.md` |
| **ISO 31000:2018** | Principios y proceso de gestión de riesgos (identificar, analizar, evaluar, tratar, monitorear y comunicar). | Lista de chequeo de 37 controles en 4 activos, valoración cuantitativa (`Vr = PO × Impacto`) y plan de respuesta específico. | `Parcial 2/P2/Analisis de Riesgo InnovaLink.pdf` |
| **ISO/IEC 25010:2023 (SQuaRE)** | Modelo de calidad del producto software (adecuación funcional, eficiencia, compatibilidad, usabilidad, fiabilidad, seguridad, mantenibilidad y flexibilidad). | Respuesta `< 3 s`, compatibilidad Chrome/Edge/Firefox/Brave, Monolito Modular en 3 capas, Argon2id/JWT/Passkeys/2FA y pruebas de usabilidad (30 usuarios). | `02-Documento-Requisitos-F-y-NF.md`, `app/` |
| **ISO/IEC/IEEE 29148:2018** | Ingeniería de requisitos: especificación, documentación, análisis y validación de RF y RNF. | Requisitos verificables, no ambiguos y trazables (`RF-01` a `RF-10`, `RNF-01` a `RNF-07`) vinculados a la EDT (`1.3.2`–`1.3.6`). | `02-Documento-Requisitos-F-y-NF.md` |
| **ISO/IEC/IEEE 29119** | Procesos, documentación y técnicas de pruebas de software. | Estrategia basada en **Modelo en V**: pruebas unitarias/integración automatizadas (`pytest`), pruebas de seguridad API y validación E2E con usuarios. | `app/backend/tests/test_innovalink_api.py` |
| **ISO/IEC 27001:2022** | Sistema de Gestión de Seguridad de la Información (SGSI): control de accesos, activos, incidentes y mejora. | Control de acceso RBAC, bitácoras inmutables (`audit_logs`), bloqueo ante fuerza bruta, MFA (Passkeys FIDO2 + 2FA) y backups PostgreSQL. | `app/backend/app/core/security.py`, `modules/audit/` |
| **W3C WCAG 2.2** | Accesibilidad web: Perceptible, Operable, Comprensible y Robusto (POUR). | Enlace *"Saltar al contenido"*, foco visible por teclado (`focus-visible`), atributos `aria-label` / `aria-expanded` / `role="dialog"`, contraste AA y HTML semántico. | `app/frontend/src/components/Navbar.tsx`, `app/frontend/src/app/` |

---

## 2. Mitigación de Riesgos según OWASP Top 10 (Edición 2025)

| Categoría OWASP 2025 | Riesgo Mitigado | Controles Implementados en Código (`app/backend` y `app/frontend`) |
| :--- | :--- | :--- |
| **A01: Broken Access Control** | Escalación de privilegios o acceso IDOR a propuestas/retos ajenos. | `require_roles(...)` (RBAC estricto), verificación de propiedad (`challenge.company_id == user.id`) en propuestas, evaluaciones y recompensas; CORS restringido. |
| **A02: Security Misconfiguration** | Cabeceras faltantes, fugas de debug o secretos débiles. | Middleware con `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` y `.env` fuera de Git. |
| **A03: Software Supply Chain Failures** | Dependencias vulnerables o alteradas. | `requirements.txt` fijado, `pnpm-lock.yaml` con verificación `--frozen-lockfile`, imágenes Docker oficiales `python:3.13-slim` y `node:22-alpine`. |
| **A04: Cryptographic Failures** | Contraseñas débiles o datos expuestos en tránsito/reposo. | Hashing **Argon2id** (`pwdlib`), tokens **JWT HS256** con expiración corta (`30 min`), cookies `HttpOnly` + `SameSite=Lax` + `Secure` en producción. |
| **A05: Injection (XSS / SQLi)** | Inyección SQL o ejecución de scripts maliciosos en formularios. | Consultas parametrizadas ORM (SQLAlchemy 2.0), validación estricta Pydantic/Zod y módulo `core/sanitizer.py` que elimina etiquetas HTML/scripts y bloquea URLs `javascript:`. |
| **A06: Insecure Design** | Flujos sin controles de negocio o anti-abuso. | Consentimiento explícito Ley 81/2019 y PI obligatorio, prohibición de auto-postulación, cierre atómico de reto al elegir ganador y validación binaria `%PDF-`. |
| **A07: Authentication Failures** | Fuerza bruta, robo de contraseñas o suplantación. | **Rate Limiting** (`slowapi`), **Account Lockout** (bloqueo temporal de 15 min tras 5 intentos fallidos), **Passkeys (WebAuthn/FIDO2)** y **2FA por código aleatorio**. |
| **A08: Software or Data Integrity Failures** | Archivos manipulados o peticiones sin verificación. | Validación de *magic bytes* `%PDF-`, tamaño máximo `10 MB`, nombres UUID aleatorios y verificación criptográfica de firma WebAuthn (`sign_count`). |
| **A09: Security Logging & Alerting Failures** | Ataques o errores críticos sin trazabilidad. | Tabla inmutable `audit_logs` registrando registros, logins fallidos/exitosos, bloqueos, activación de 2FA/Passkeys, retos, propuestas y selecciones. |
| **A10: Mishandling of Exceptional Conditions** | Caídas con stacktraces expuestos o estados inconsistentes. | Manejo controlado de excepciones HTTP sin exponer trazas internas en respuestas API y transacciones atómicas `db.commit()` / `rollback()`. |

---

## 3. Controles de Autenticación Avanzada Implementados

1. **Passkeys (WebAuthn / FIDO2):**
   * Basado en criptografía asimétrica estándar W3C WebAuthn (`webauthn` en FastAPI + `@simplewebauthn/browser` en Next.js).
   * Permite iniciar sesión sin contraseña usando biometría del dispositivo (Windows Hello, Face ID, huella) o llave de seguridad física, inmune a *phishing*.
   * Almacena únicamente la clave pública, `credential_id` y `sign_count` (contador anti-clonación) en la tabla `passkey_credentials`.
2. **Doble Factor de Autenticación (2FA) por Código Aleatorio:**
   * Generación criptográficamente segura de códigos aleatorios de **6 dígitos** (`secrets.randbelow(1_000_000)`) con validez temporal de **5 minutos** y un solo uso (almacenado con hash).
   * Activable/desactivable desde el panel del usuario (`/dashboard`). Al iniciar sesión con contraseña, solicita el código aleatorio antes de emitir el JWT definitivo.

---

## 4. Lista de Verificación de Accesibilidad W3C WCAG 2.2 (Nivel AA)

| Principio WCAG 2.2 | Criterio Aplicado en InnovaLink |
| :--- | :--- |
| **1. Perceptible** | Textos alternativos (`alt`) descriptivos en logos, retratos y hero; contraste ≥ 4.5:1 entre texto (`slate-900` / `white`) y fondos (`white` / `#06183c`). |
| **2. Operable** | Navegación completa por teclado (`Tab`, `Enter`, `Escape`), enlace *"Saltar al contenido principal"*, y anillos de foco visibles (`focus-visible:ring-2`). |
| **3. Comprensible** | Etiquetas `<label>` explícitas en formularios, mensajes de error claros en español y estructura de encabezados jerárquica (`h1` → `h2` → `h3`). |
| **4. Robusto** | HTML5 semántico (`<header>`, `<nav>`, `<main>`, `<footer>`, `<article>`), atributos ARIA (`aria-label`, `aria-expanded`, `role="dialog"`, `aria-modal="true"`). |
