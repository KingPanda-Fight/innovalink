# Documento de Requisitos Funcionales y No Funcionales (EDT 1.2.1)

**Proyecto:** InnovaLink  
**Estado:** Validación base de prototipo (Modelo en V)  
**Normativa aplicable:** Ley 81 de 2019 (Protección de Datos Personales), Ley 51 de 2008 (Documentos Electrónicos), Ley 64 de 2012 (Derecho de Autor).

---

## 1. Requisitos Funcionales (RF)

| Código | Módulo EDT | Descripción del Requisito | Actor Principal | Prioridad |
| :--- | :---: | :--- | :--- | :---: |
| **RF-01** | `1.3.2` | El sistema debe permitir el registro de usuarios diferenciando rol **Empresa** o **Solucionador**, exigiendo aceptación explícita de la Política de Privacidad (Ley 81/2019) y términos de Propiedad Intelectual. | Empresa / Solucionador | Crítica |
| **RF-02** | `1.3.2` | El sistema debe autenticar usuarios mediante correo y contraseña y emitir sesiones seguras (JWT + cookie `HttpOnly`). | Todos | Crítica |
| **RF-03** | `1.3.2` | Los usuarios deben poder crear y actualizar su perfil institucional o profesional (organización, especialidad, provincia, biografía y portafolio). | Empresa / Solucionador | Alta |
| **RF-04** | `1.3.3` | Las empresas deben poder crear y publicar retos con título, descripción, requisitos, criterios de evaluación, categoría, fecha límite y recompensa declarada. | Empresa | Crítica |
| **RF-05** | `1.3.3` | Los solucionadores deben poder listar, buscar y filtrar retos disponibles por palabra clave, categoría o estado. | Solucionador / Público | Crítica |
| **RF-06** | `1.3.4` | Los solucionadores deben poder enviar propuestas a retos abiertos aceptando los términos de propiedad intelectual y adjuntando documentación en formato PDF. | Solucionador | Crítica |
| **RF-07** | `1.3.5` | La empresa creadora del reto debe poder listar, revisar y calificar (0–100) las propuestas recibidas exclusivamente en sus propios retos. | Empresa | Crítica |
| **RF-08** | `1.3.5` | La empresa debe poder seleccionar una propuesta ganadora, marcando automáticamente las demás como no seleccionadas y cerrando el reto. | Empresa | Crítica |
| **RF-09** | `1.3.6` | El sistema debe registrar tipo, monto (B/.), condiciones y estado de la recompensa, permitiendo documentar la entrega externa sin procesar pagos en línea. | Empresa | Crítica |
| **RF-10** | Auditoría | El sistema debe registrar en bitácora inmutable (`audit_logs`) registros, inicios de sesión fallidos/exitosos, creación de retos, propuestas, selección de ganador y entregas de recompensa. | Administrador | Alta |

---

## 2. Requisitos No Funcionales (RNF)

| Código | Categoría | Especificación Medible |
| :--- | :--- | :--- |
| **RNF-01** | **Rendimiento** | Tiempo de respuesta menor a **3 segundos** en operaciones comunes de consulta y envío. |
| **RNF-02** | **Seguridad (Transporte)** | Toda comunicación en producción debe cifrarse mediante **HTTPS (TLS 1.3)** con cabecera HSTS. |
| **RNF-03** | **Seguridad (Credenciales)** | Las contraseñas se almacenan únicamente con hash **Argon2id** (nunca texto plano). |
| **RNF-04** | **Seguridad (APIs y Archivos)** | Control de acceso por rol (RBAC), validación anti-IDOR, Rate Limiting en login/registro y validación binaria (*magic bytes* `%PDF-`, máx. 10 MB) en adjuntos. |
| **RNF-05** | **Compatibilidad** | Interfaz web responsiva compatible con **Chrome, Edge, Firefox y Brave** en escritorio y móvil. |
| **RNF-06** | **Mantenibilidad** | Arquitectura Monolito Modular en 3 capas con documentación OpenAPI automática. |
| **RNF-07** | **Disponibilidad y Respaldo** | Ambientes separados (desarrollo, pruebas y producción) y copias de seguridad periódicas de PostgreSQL. |

---

## 3. Matriz de Permisos por Rol (RBAC)

| Operación / Recurso | Público | Solucionador | Empresa | Administrador |
| :--- | :---: | :---: | :---: | :---: |
| Consultar retos públicos | ✓ | ✓ | ✓ | ✓ |
| Publicar retos y declarar recompensas | ✗ | ✗ | ✓ | ✓ |
| Enviar propuesta y adjuntar PDF | ✗ | ✓ | ✗ | ✓ |
| Ver propuestas recibidas en un reto | ✗ | Solo propias | Solo de sus retos | ✓ |
| Evaluar propuestas y elegir ganador | ✗ | ✗ | Solo de sus retos | ✓ |
| Registrar nota de entrega de recompensa | ✗ | ✗ | Solo de sus retos | ✓ |
| Consultar bitácora de auditoría (`audit_logs`) | ✗ | ✗ | ✗ | ✓ |
