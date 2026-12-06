"""End-to-end integration tests for InnovaLink API (V-Model verification)."""

from datetime import datetime, timedelta, timezone
import os
import tempfile

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import Base, get_db
from app.main import app

TEST_DB_FILE = os.path.join(tempfile.gettempdir(), "innovalink_pytest.db")
if os.path.exists(TEST_DB_FILE):
    os.remove(TEST_DB_FILE)

engine = create_engine(f"sqlite:///{TEST_DB_FILE}", connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base.metadata.create_all(bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


def test_full_open_innovation_lifecycle():
    """Verify registration (Ley 81), challenge creation, proposal, RBAC, evaluation, winner & reward."""
    # 1. Health check & security headers
    health = client.get("/health")
    assert health.status_code == 200
    assert health.headers["x-content-type-options"] == "nosniff"
    assert health.headers["x-frame-options"] == "DENY"

    # 2. Reject registration without Ley 81 consent
    bad_reg = client.post(
        "/api/v1/auth/register",
        json={
            "email": "fail@pyme.pa",
            "password": "PasswordSegura123!",
            "full_name": "Sin Consentimiento",
            "role": "empresa",
            "consent_ley81": False,
            "accepted_ip_terms": True,
        },
    )
    assert bad_reg.status_code == 400

    # 3. Register PYME and Solucionador
    r_emp = client.post(
        "/api/v1/auth/register",
        json={
            "email": "cafeteria@cocle.pa",
            "password": "PasswordSegura123!",
            "full_name": "Carlos Ruiz",
            "role": "empresa",
            "organization_name": "Café Penonomé S.A.",
            "province": "Coclé",
            "consent_ley81": True,
            "accepted_ip_terms": True,
        },
    )
    assert r_emp.status_code == 201

    r_sol = client.post(
        "/api/v1/auth/register",
        json={
            "email": "estudiante@utp.ac.pa",
            "password": "PasswordSegura123!",
            "full_name": "Ana Pérez",
            "role": "solucionador",
            "province": "Veraguas",
            "consent_ley81": True,
            "accepted_ip_terms": True,
        },
    )
    assert r_sol.status_code == 201

    # 4. Login both users
    emp_token = client.post("/api/v1/auth/login", json={"email": "cafeteria@cocle.pa", "password": "PasswordSegura123!"}).json()["access_token"]
    sol_token = client.post("/api/v1/auth/login", json={"email": "estudiante@utp.ac.pa", "password": "PasswordSegura123!"}).json()["access_token"]

    emp_headers = {"Authorization": f"Bearer {emp_token}"}
    sol_headers = {"Authorization": f"Bearer {sol_token}"}

    # 5. Solucionador cannot publish challenge (RBAC 403)
    deadline = (datetime.now(timezone.utc) + timedelta(days=15)).isoformat()
    challenge_payload = {
        "title": "Sistema de control de inventario para cafetería",
        "description": "Necesitamos digitalizar el control de mermas e insumos diarios en sucursal de Penonomé.",
        "requirements": "Aplicación web responsiva con alertas de stock mínimo.",
        "evaluation_criteria": "Usabilidad 40%, costo operativo 30%, viabilidad técnica 30%.",
        "category": "Software",
        "deadline": deadline,
        "reward": {
            "reward_type": "economica",
            "amount_balboas": 350.0,
            "conditions": "Pago externo vía transferencia ACH al entregar el prototipo funcional.",
        },
    }
    forbidden_ch = client.post("/api/v1/challenges", json=challenge_payload, headers=sol_headers)
    assert forbidden_ch.status_code == 403

    # 6. Empresa publishes challenge
    ch_res = client.post("/api/v1/challenges", json=challenge_payload, headers=emp_headers)
    assert ch_res.status_code == 201
    ch_id = ch_res.json()["id"]
    assert ch_res.json()["reward"]["amount_balboas"] == 350.0

    # 7. Solucionador submits proposal + invalid vs valid PDF attachment
    prop_res = client.post(
        "/api/v1/proposals",
        json={
            "challenge_id": ch_id,
            "title": "Propuesta Inventario Ágil con Alertas",
            "summary": "Solución web ligera en PostgreSQL con alertas automáticas y panel de mermas diarias.",
            "accepted_ip_terms": True,
        },
        headers=sol_headers,
    )
    assert prop_res.status_code == 201
    prop_id = prop_res.json()["id"]

    # Reject non-PDF file (magic bytes check)
    bad_file = client.post(
        f"/api/v1/proposals/{prop_id}/attachment",
        files={"file": ("virus.exe", b"MZ-not-a-pdf", "application/octet-stream")},
        headers=sol_headers,
    )
    assert bad_file.status_code == 400

    # Accept valid PDF file
    good_file = client.post(
        f"/api/v1/proposals/{prop_id}/attachment",
        files={"file": ("propuesta.pdf", b"%PDF-1.4 contenido valido", "application/pdf")},
        headers=sol_headers,
    )
    assert good_file.status_code == 200
    assert good_file.json()["attachment_path"].endswith(".pdf")

    # 8. Anti-IDOR: Solucionador cannot list all proposals of the challenge
    idor_check = client.get(f"/api/v1/proposals/by-challenge/{ch_id}", headers=sol_headers)
    assert idor_check.status_code == 403

    # 9. Empresa evaluates and selects winner -> closes challenge & assigns reward
    eval_res = client.post(
        "/api/v1/evaluations",
        json={
            "proposal_id": prop_id,
            "score": 95.5,
            "comments": "Excelente propuesta, clara y ajustada al presupuesto de nuestra PYME.",
            "select_as_winner": True,
        },
        headers=emp_headers,
    )
    assert eval_res.status_code == 201
    assert eval_res.json()["challenge_status"] == "cerrado"
    assert eval_res.json()["proposal_status"] == "ganadora"

    # 10. Empresa records external reward delivery
    deliv_res = client.patch(
        f"/api/v1/rewards/by-challenge/{ch_id}/deliver",
        json={"external_delivery_note": "Transferencia ACH Banco General #88412 realizada el 05/12/2026."},
        headers=emp_headers,
    )
    assert deliv_res.status_code == 200
    assert deliv_res.json()["status"] == "entregada_externamente"

    # 11. Public directory endpoints (solvers & companies)
    solvers_res = client.get("/api/v1/directory/solvers")
    assert solvers_res.status_code == 200
    assert len(solvers_res.json()) >= 1

    companies_res = client.get("/api/v1/directory/companies")
    assert companies_res.status_code == 200
    assert len(companies_res.json()) >= 1
