"""Idempotent initial seed for demo accounts, solver/company directories, and sample challenges."""

from datetime import datetime, timedelta, timezone
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.models import Challenge, Profile, Reward, User
from app.core.security import hash_password


def seed_initial_data(db: Session) -> None:
    """Populate demo accounts, solver/company profiles, and challenges when DB is empty."""
    user_count = db.scalar(select(func.count(User.id))) or 0
    if user_count > 0:
        return

    admin = User(
        email="admin@innovalink.pa",
        password_hash=hash_password("AdminInnova2026!"),
        full_name="Wilmer Morales",
        role="admin",
        consent_ley81=True,
        accepted_ip_terms=True,
    )
    empresa1 = User(
        email="empresa@innovalink.pa",
        password_hash=hash_password("Innova2026!"),
        full_name="Carlos Mendoza",
        role="empresa",
        consent_ley81=True,
        accepted_ip_terms=True,
    )
    empresa2 = User(
        email="contacto@techlogistics.pa",
        password_hash=hash_password("Innova2026!"),
        full_name="Mariela Ortega",
        role="empresa",
        consent_ley81=True,
        accepted_ip_terms=True,
    )
    empresa3 = User(
        email="gerencia@biofrutas.pa",
        password_hash=hash_password("Innova2026!"),
        full_name="Roberto Castillo",
        role="empresa",
        consent_ley81=True,
        accepted_ip_terms=True,
    )

    sol1 = User(
        email="solucionador@innovalink.pa",
        password_hash=hash_password("Innova2026!"),
        full_name="Eduardo Sánchez",
        role="solucionador",
        consent_ley81=True,
        accepted_ip_terms=True,
    )
    sol2 = User(
        email="valeria.ux@utp.ac.pa",
        password_hash=hash_password("Innova2026!"),
        full_name="Valeria Gómez",
        role="solucionador",
        consent_ley81=True,
        accepted_ip_terms=True,
    )
    sol3 = User(
        email="andres.datos@utp.ac.pa",
        password_hash=hash_password("Innova2026!"),
        full_name="Andrés Morales",
        role="solucionador",
        consent_ley81=True,
        accepted_ip_terms=True,
    )
    sol4 = User(
        email="camila.sec@utp.ac.pa",
        password_hash=hash_password("Innova2026!"),
        full_name="Camila Herrera",
        role="solucionador",
        consent_ley81=True,
        accepted_ip_terms=True,
    )

    db.add_all([admin, empresa1, empresa2, empresa3, sol1, sol2, sol3, sol4])
    db.flush()

    db.add_all(
        [
            Profile(
                user_id=admin.id,
                organization_name="OrvexTec",
                province="Coclé",
                bio="Administrador de InnovaLink",
            ),
            Profile(
                user_id=empresa1.id,
                organization_name="AgroCafé Penonomé S.A.",
                sector_or_specialty="Alimentos y Bebidas",
                province="Coclé",
                bio="Productores y tostadores de café de altura en las montañas de Coclé.",
                avatar_url="/images/companies/company-1.jpg",
            ),
            Profile(
                user_id=empresa2.id,
                organization_name="TechLogistics Coclé",
                sector_or_specialty="Tecnología",
                province="Coclé",
                bio="Operador logístico regional enfocado en última milla y trazabilidad de entregas.",
                avatar_url="/images/companies/company-2.jpg",
            ),
            Profile(
                user_id=empresa3.id,
                organization_name="BioFrutas Veraguas",
                sector_or_specialty="Agroindustria",
                province="Veraguas",
                bio="Exportadora de frutas tropicales deshidratadas con estándares de calidad sostenible.",
                avatar_url="/images/companies/company-3.jpg",
            ),
            Profile(
                user_id=sol1.id,
                sector_or_specialty="Desarrollo de Software",
                province="Coclé",
                bio="Desarrollador Full-Stack en Python, FastAPI, PHP y Next.js; automatización de procesos PYME.",
                portfolio_url="https://github.com/KingPanda-Fight",
                avatar_url="/images/solvers/solver-1.jpg",
            ),
            Profile(
                user_id=sol2.id,
                sector_or_specialty="Diseño UX/UI",
                province="Coclé",
                bio="Diseñadora de experiencias digitales responsivas, prototipado en Figma y accesibilidad web.",
                portfolio_url="https://behance.net",
                avatar_url="/images/solvers/solver-2.jpg",
            ),
            Profile(
                user_id=sol3.id,
                sector_or_specialty="Analítica de Datos",
                province="Veraguas",
                bio="Especialista en Power BI, SQL y tableros de ventas e inventarios para comercios locales.",
                portfolio_url="https://linkedin.com",
                avatar_url="/images/solvers/solver-3.jpg",
            ),
            Profile(
                user_id=sol4.id,
                sector_or_specialty="Redes y Ciberseguridad",
                province="Herrera",
                bio="Ingeniera enfocada en seguridad de APIs, hardening de servidores y cumplimiento Ley 81/2019.",
                portfolio_url="https://linkedin.com",
                avatar_url="/images/solvers/solver-4.jpg",
            ),
        ]
    )

    ch1 = Challenge(
        company_id=empresa1.id,
        title="Digitalización de inventario y mermas para cafetería local",
        description="Buscamos una solución web sencilla para registrar entradas de café, leche e insumos diarios y alertar cuando falte stock en Penonomé.",
        requirements="Aplicación web responsiva, exportación a Excel y control por sucursal.",
        evaluation_criteria="Usabilidad (40%), Facilidad de mantenimiento (30%), Viabilidad económica (30%).",
        category="Software",
        estimated_duration="3 semanas",
        difficulty="Intermedio",
        deadline=datetime.now(timezone.utc) + timedelta(days=20),
        status="abierto",
    )
    ch2 = Challenge(
        company_id=empresa2.id,
        title="Estrategia de trazabilidad QR para entregas regionales",
        description="Diseño de un flujo con códigos QR para que nuestros clientes conozcan el estado y ruta de cada paquete en Provincias Centrales.",
        requirements="Generación de QR por lote y página pública informativa móvil.",
        evaluation_criteria="Innovación (50%), Experiencia de usuario (50%).",
        category="Transformación Digital",
        estimated_duration="1 mes",
        difficulty="Avanzado",
        deadline=datetime.now(timezone.utc) + timedelta(days=30),
        status="abierto",
    )
    ch3 = Challenge(
        company_id=empresa3.id,
        title="Tablero de control de calidad y merma en planta deshidratadora",
        description="Necesitamos un dashboard o microsistema para registrar lotes de fruta recibida en Veraguas, humedad y porcentaje de rendimiento.",
        requirements="Registro diario desde tablet/móvil y reporte semanal en PDF o Power BI.",
        evaluation_criteria="Claridad visual (40%), Precisión de datos (40%), Rapidez de uso (20%).",
        category="Tecnología",
        estimated_duration="2 semanas",
        difficulty="Básico",
        deadline=datetime.now(timezone.utc) + timedelta(days=14),
        status="abierto",
    )
    ch4 = Challenge(
        company_id=empresa1.id,
        title="Portal B2B de pedidos mayoristas y alertas de despacho",
        description="AgroCafé Penonomé S.A. requiere digitalizar los pedidos recurrentes de hoteles y cafeterías clientes en Coclé y Panamá, reduciendo errores por WhatsApp y automatizando confirmaciones.",
        requirements="Plataforma web responsiva con catálogo por volumen, historial de pedidos, generación de orden en PDF y panel administrativo.",
        evaluation_criteria="Experiencia de usuario (35%), Arquitectura y seguridad (30%), Cumplimiento de requisitos (25%), Costo de mantenimiento (10%).",
        category="Software",
        estimated_duration="4 semanas",
        difficulty="Intermedio",
        deadline=datetime.now(timezone.utc) + timedelta(days=28),
        status="abierto",
    )
    db.add_all([ch1, ch2, ch3, ch4])
    db.flush()

    db.add_all(
        [
            Reward(
                challenge_id=ch1.id,
                reward_type="economica",
                is_fixed_pay=True,
                amount_balboas=350.0,
                conditions="Paga fija de B/. 350.00 vía transferencia ACH externa al validar el prototipo funcional.",
            ),
            Reward(
                challenge_id=ch2.id,
                reward_type="mixta",
                is_fixed_pay=False,
                amount_balboas=200.0,
                conditions="Base de B/. 200.00 negociable según alcance técnico vía Yappy Comercial externo + certificado oficial.",
            ),
            Reward(
                challenge_id=ch3.id,
                reward_type="reconocimiento",
                is_fixed_pay=False,
                amount_balboas=0.0,
                conditions="Carta de recomendación oficial, pasantía remunerada opcional y publicación en portafolio.",
            ),
            Reward(
                challenge_id=ch4.id,
                reward_type="economica",
                is_fixed_pay=True,
                amount_balboas=500.0,
                conditions="Paga fija de B/. 500.00 vía transferencia ACH externa (50% al aprobar diseño/prototipo y 50% al validar entrega final). Propiedad intelectual cedida al ganador seleccionado.",
            ),
        ]
    )
    db.commit()
