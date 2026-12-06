# Capítulo I: Generalidades de la Empresa (OrvexTec)

**Proyecto:** InnovaLink: Plataforma de retos de innovación abierta para empresas y talento emergente  
**Organización:** OrvexTec – Orvex Technologies  
**Ubicación:** Las Lomas, Penonomé, Provincia de Coclé, República de Panamá  

---

## 1.1 Antecedentes de la Empresa

**OrvexTec (Orvex Technologies)** surge como una iniciativa tecnológica orientada al desarrollo de soluciones digitales, consultoría en transformación digital y plataformas colaborativas para pequeñas y medianas empresas (PYMES) en las Provincias Centrales de Panamá (principalmente Coclé y Veraguas). Tras identificar la brecha existente entre las necesidades de innovación operativa de los comercios locales y el talento emergente disponible en universidades y profesionales independientes, la Dirección de Innovación y Desarrollo impulsa el proyecto **InnovaLink** en alianza estratégica con la Vicepresidencia de Tecnología de **Orizon**.

## 1.2 Identificación de la Empresa

| Campo | Descripción |
| :--- | :--- |
| **Razón / Nombre comercial** | OrvexTec – Orvex Technologies |
| **Tipo de empresa** | Privada – Sector Tecnología, Desarrollo de Software e Innovación Digital |
| **Área ejecutora** | Departamento de Innovación y Desarrollo |
| **Patrocinador interno** | Carlos Mendoza – Director de Innovación (OrvexTec) |
| **Patrocinador principal** | Kevin Sánchez – Gerente de Transformación Digital (Orizon) |
| **Gerente del proyecto** | Wilmer Morales |
| **Equipo técnico asignado** | Eduardo Sánchez, Elian Montenegro |

## 1.3 Misión y Visión

### Misión
Desarrollar soluciones tecnológicas accesibles, seguras y escalables que impulsen la competitividad de las pequeñas y medianas empresas panameñas, conectando sus desafíos reales con el talento emergente mediante plataformas digitales de innovación abierta.

### Visión
Consolidarse como el referente regional en las Provincias Centrales de Panamá en el desarrollo de software empresarial y ecosistemas digitales colaborativos que integren a la empresa privada, la academia y los profesionales independientes.

## 1.4 Estructura Organizacional (Organigrama)

```mermaid
flowchart TD
    VP_TEC["Vicepresidencia de Tecnología (Orizon)<br/>Kevin Sánchez – Patrocinador Principal"] --> PM["Gerente / Administrador de Proyecto<br/>Wilmer Morales"]
    VP_INN["Vicepresidencia de Innovación y Estrategia (OrvexTec)<br/>Carlos Mendoza – Director de Innovación"] --> PM

    PM --> DEV1["Equipo de Desarrollo (Backend / BD / Seguridad)<br/>Eduardo Sánchez"]
    PM --> DEV2["Equipo de Desarrollo (Middleware / UI / Manuales)<br/>Elian Montenegro"]
    PM --> APOYO["Equipo de Apoyo Externo<br/>Abogado · Empresas PYME · Usuarios de Prueba · Marketing"]
```

## 1.5 Localización del Proyecto

### 1.5.1 Descripción del Entorno Actual
El centro de operaciones seleccionado en el Estudio Técnico (Propuesta 1) se ubica en **Las Lomas, Penonomé, Coclé**, en un local comercial de **100 m² (planta alta)** acondicionado para albergar **5 puestos de desarrollo** y **1 estación administrativa**, con sala de reuniones, climatización controlada (`20 °C – 23 °C`), acometida eléctrica independiente con polo a tierra y conectividad empresarial de fibra óptica con IP fija.

### 1.5.2 Mapa Organizacional Tecnológico (Diagnóstico Base y Objetivo)

```mermaid
flowchart LR
    ISP["Internet Empresarial Tigo<br/>(IP Fija)"] --> FW["Router / Firewall Empresarial<br/>(Soporte VLAN)"]
    FW --> SW["Switch Gigabit 24 Puertos<br/>TP-Link TL-SG1024 (Cat6)"]
    SW --> AP["Access Point Wi-Fi 6<br/>TP-Link EAP610 (PoE)"]
    SW --> DEV["5 Estaciones de Desarrollo<br/>HP Pro Mini 400 G9 (Core i5, 16GB, 512GB)"]
    SW --> PRN["Impresora Láser Red<br/>Brother DCP-L2640DW"]
    AP --> ADM["Laptop Administrativa<br/>Lenovo IdeaPad (Ryzen 5, 16GB, 512GB)"]
    UPS["2x UPS Forza 750VA (AVR)"] -. "Respaldo Eléctrico" .-> FW
    UPS -. "Respaldo Eléctrico" .-> DEV
```

| Recurso Tecnológico | Estado / Especificación | Función en el Área |
| :--- | :--- | :--- |
| **Estaciones de trabajo (5)** | Intel Core i5, 16 GB RAM, 512 GB SSD NVMe, Win 11 Pro | Codificación, pruebas locales, BD y documentación. |
| **Estación administrativa (1)** | Laptop Ryzen 5, 16 GB RAM, 512 GB SSD | Gestión de proyecto (MS Project), reuniones y seguimiento. |
| **Red y Seguridad Física** | Router/Firewall + Switch 24p + Wi-Fi 6 + Cableado Cat6 + 2 UPS 750VA | Segmentación de red, conectividad estable y protección eléctrica. |
| **Software Base** | Python 3.13 (FastAPI), Node.js / Next.js, PostgreSQL 16, Docker, Git, Microsoft 365 | Pila de desarrollo, versionado, gestión documental y productividad. |
