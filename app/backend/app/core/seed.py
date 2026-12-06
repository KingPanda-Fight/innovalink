"""Idempotent initial seed for demo accounts and sample challenges."""

from datetime import datetime, timedelta, timezone
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.models import Challenge, Profile, Reward, User
from app.core.security import hash_password


def seed_initial_data(db: Session) -> None:
    """Populate demo accounts and challenges only when the database is empty."""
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
    empresa = User(
        email="empresa@innovalink.pa",
        password_hash=hash_password("Innova2026!"),
        full_name="Carlos Mendoza",
        role="empresa",
        consent_ley81=True,
        accepted_ip_terms=True,
    )
    solucionador = User(
        email="solucionador@innovalink.pa",
        password_hash=hash_password("Innova2026!"),
        full_name="Eduardo Sánchez",
        role="solucionador",
        consent_ley81=True,
        accepted_ip_terms=True,
    )
    db.add_all([admin, empresa, solucionador])
    db.flush()

    db.add_all(
        [
            Profile(user_id=admin.id, organization_name="OrvexTec", province="Coclé", bio="Administrador de InnovaLink"),
            Profile(user_id=empresa.id, organization_name="AgroCafé Penonomé S.A.", sector_or_specialty="Alimentos y Bebidas", province="Coclé"),
            Profile(user_id=solucionador.id, sector_or_specialty="Desarrollo de Software", province="Coclé"),
        ]
    )

    ch1 = Challenge(
        company_id=empresa.id,
        title="Digitalización de inventario y mermas para cafetería local",
        description="Buscamos una solución web sencilla para registrar entradas de café, leche e insumos diarios y alertar cuando falte stock en Penonomé.",
        requirements="Aplicación web responsiva, exportación a Excel y control por sucursal.",
        evaluation_criteria="Usabilidad (40%), Facilidad de mantenimiento (30%), Viabilidad económica (30%).",
        category="Software",
        deadline=datetime.now(timezone.utc) + timedelta(days=20),
        status="abierto",
    )
    ch2 = Challenge(
        company_id=empresa.id,
        title="Estrategia de trazabilidad QR para productores de Coclé",
        description="Diseño de un flujo con códigos QR para que nuestros clientes conozcan la finca de origen y fecha de tueste de cada lote.",
        requirements="Generación de QR por lote y página pública informativa móvil.",
        evaluation_criteria="Innovación (50%), Experiencia de usuario (50%).",
        category="Transformación Digital",
        deadline=datetime.now(timezone.utc) + timedelta(days=30),
        status="abierto",
    )
    db.add_all([ch1, ch2])
    db.flush()

    db.add_all(
        [
            Reward(
                challenge_id=ch1.id,
                reward_type="economica",
                amount_balboas=350.0,
                conditions="Entrega vía transferencia ACH externa al validar el prototipo funcional.",
            ),
            Reward(
                challenge_id=ch2.id,
                reward_type="mixta",
                amount_balboas=200.0,
                conditions="B/. 200.00 vía Yappy Comercial externo + certificado oficial de innovación.",
            ),
        ]
    )
    db.commit()
