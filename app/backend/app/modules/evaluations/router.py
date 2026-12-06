"""Proposal evaluation and winner selection endpoints (EDT 1.3.5)."""

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.models import Challenge, Evaluation, Proposal, Reward, User
from app.core.sanitizer import sanitize_text
from app.core.security import require_roles
from app.modules.audit.router import record_audit

router = APIRouter(prefix="/evaluations", tags=["Evaluación y Selección"])


class EvaluationRequest(BaseModel):
    """Score and feedback submitted by the challenge owner."""

    proposal_id: int
    score: float = Field(ge=0.0, le=100.0)
    comments: str = Field(min_length=5, max_length=2000)
    select_as_winner: bool = False


@router.post("", status_code=201)
def evaluate_proposal(
    request: Request,
    payload: EvaluationRequest,
    current_user: User = Depends(require_roles("empresa", "admin")),
    db: Session = Depends(get_db),
):
    """Evaluate a proposal and optionally select it as winner (closing the challenge)."""
    proposal = db.get(Proposal, payload.proposal_id)
    if not proposal:
        raise HTTPException(status_code=404, detail="Propuesta no encontrada")

    challenge = db.get(Challenge, proposal.challenge_id)
    if not challenge:
        raise HTTPException(status_code=404, detail="Reto asociado no encontrado")
    if challenge.company_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Solo la empresa dueña del reto puede evaluar propuestas")
    if challenge.status == "cerrado":
        raise HTTPException(status_code=400, detail="El reto ya se encuentra cerrado")

    ev = Evaluation(
        proposal_id=proposal.id,
        evaluator_id=current_user.id,
        score=payload.score,
        comments=sanitize_text(payload.comments),
        is_winner=payload.select_as_winner,
    )
    db.add(ev)

    if payload.select_as_winner:
        proposal.status = "ganadora"
        others = db.scalars(select(Proposal).where(Proposal.challenge_id == challenge.id, Proposal.id != proposal.id)).all()
        for other in others:
            other.status = "no_seleccionada"

        challenge.status = "cerrado"
        reward = db.scalar(select(Reward).where(Reward.challenge_id == challenge.id))
        if reward:
            reward.winner_proposal_id = proposal.id
            reward.status = "asignada"
    else:
        proposal.status = "en_revision"
        challenge.status = "en_evaluacion"

    db.commit()
    db.refresh(ev)

    ip = request.client.host if request.client else None
    action = "WINNER_SELECTED" if payload.select_as_winner else "PROPOSAL_EVALUATED"
    record_audit(db, action=action, entity="evaluations", entity_id=ev.id, user_id=current_user.id, ip_address=ip)

    return {
        "evaluation_id": ev.id,
        "proposal_id": proposal.id,
        "challenge_status": challenge.status,
        "proposal_status": proposal.status,
        "is_winner": ev.is_winner,
    }
