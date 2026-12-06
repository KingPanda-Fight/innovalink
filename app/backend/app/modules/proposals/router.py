"""Proposal submission and secure PDF attachment endpoints (EDT 1.3.4)."""

import os
import uuid
from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.core.config import get_settings
from app.core.database import get_db
from app.core.models import Challenge, Proposal, User
from app.core.sanitizer import sanitize_text
from app.core.security import get_current_user, require_roles
from app.modules.audit.router import record_audit
from app.modules.proposals.schemas import ProposalCreateRequest, ProposalResponse

router = APIRouter(prefix="/proposals", tags=["Propuestas de Solución"])
settings = get_settings()

PDF_MAGIC = b"%PDF-"


def _to_proposal_response(p: Proposal) -> ProposalResponse:
    return ProposalResponse(
        id=p.id,
        challenge_id=p.challenge_id,
        solver_id=p.solver_id,
        solver_name=p.solver.full_name if p.solver else "Solucionador",
        title=p.title,
        summary=p.summary,
        attachment_path=p.attachment_path,
        status=p.status,
        created_at=p.created_at,
    )


@router.post("", response_model=ProposalResponse, status_code=201)
def submit_proposal(
    request: Request,
    payload: ProposalCreateRequest,
    current_user: User = Depends(require_roles("solucionador", "admin")),
    db: Session = Depends(get_db),
):
    """Submit a solution proposal for an open challenge (solucionador only)."""
    if not payload.accepted_ip_terms:
        raise HTTPException(status_code=400, detail="Debe aceptar los términos de Propiedad Intelectual del reto")

    ch = db.get(Challenge, payload.challenge_id)
    if not ch:
        raise HTTPException(status_code=404, detail="Reto no encontrado")
    if ch.status != "abierto":
        raise HTTPException(status_code=400, detail="El reto ya no admite propuestas")
    if ch.company_id == current_user.id:
        raise HTTPException(status_code=403, detail="Una empresa no puede postular a su propio reto")

    proposal = Proposal(
        challenge_id=ch.id,
        solver_id=current_user.id,
        title=sanitize_text(payload.title),
        summary=sanitize_text(payload.summary),
        accepted_ip_terms=True,
    )
    db.add(proposal)
    db.commit()
    db.refresh(proposal)

    ip = request.client.host if request.client else None
    record_audit(db, action="PROPOSAL_SUBMITTED", entity="proposals", entity_id=proposal.id, user_id=current_user.id, ip_address=ip)
    return _to_proposal_response(proposal)


@router.post("/{proposal_id}/attachment", response_model=ProposalResponse)
async def upload_proposal_attachment(
    proposal_id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Upload a PDF attachment validating magic bytes and size limit."""
    proposal = db.get(Proposal, proposal_id)
    if not proposal:
        raise HTTPException(status_code=404, detail="Propuesta no encontrada")
    if proposal.solver_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="No autorizado para adjuntar archivos a esta propuesta")

    content = await file.read()
    max_bytes = settings.MAX_UPLOAD_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(status_code=400, detail=f"El archivo excede el límite de {settings.MAX_UPLOAD_MB} MB")
    if not content.startswith(PDF_MAGIC):
        raise HTTPException(status_code=400, detail="Solo se permiten archivos PDF válidos")

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    safe_filename = f"{uuid.uuid4().hex}.pdf"
    dest_path = os.path.join(settings.UPLOAD_DIR, safe_filename)
    with open(dest_path, "wb") as out:
        out.write(content)

    proposal.attachment_path = safe_filename
    db.commit()
    db.refresh(proposal)
    return _to_proposal_response(proposal)


@router.get("/mine", response_model=list[ProposalResponse])
def list_my_proposals(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """List proposals submitted by the authenticated solver."""
    stmt = select(Proposal).options(joinedload(Proposal.solver)).where(Proposal.solver_id == current_user.id).order_by(Proposal.id.desc())
    return [_to_proposal_response(p) for p in db.scalars(stmt).all()]


@router.get("/by-challenge/{challenge_id}", response_model=list[ProposalResponse])
def list_challenge_proposals(
    challenge_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List proposals for a challenge (anti-IDOR: only owner company or admin)."""
    ch = db.get(Challenge, challenge_id)
    if not ch:
        raise HTTPException(status_code=404, detail="Reto no encontrado")
    if ch.company_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Solo la empresa creadora del reto puede ver sus propuestas")

    stmt = select(Proposal).options(joinedload(Proposal.solver)).where(Proposal.challenge_id == challenge_id).order_by(Proposal.id.desc())
    return [_to_proposal_response(p) for p in db.scalars(stmt).all()]
