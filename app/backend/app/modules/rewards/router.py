"""Reward tracking endpoints for external delivery recording (EDT 1.3.6)."""

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.models import Challenge, Reward, User
from app.core.sanitizer import sanitize_text
from app.core.security import require_roles
from app.modules.audit.router import record_audit

router = APIRouter(prefix="/rewards", tags=["Recompensas"])


class RewardDeliveryUpdate(BaseModel):
    """External delivery confirmation note (no online payment gateway)."""

    external_delivery_note: str = Field(min_length=5, max_length=1500)


@router.patch("/by-challenge/{challenge_id}/deliver")
def mark_reward_delivered(
    request: Request,
    challenge_id: int,
    payload: RewardDeliveryUpdate,
    current_user: User = Depends(require_roles("empresa", "admin")),
    db: Session = Depends(get_db),
):
    """Record external delivery of a reward after winner selection."""
    challenge = db.get(Challenge, challenge_id)
    if not challenge:
        raise HTTPException(status_code=404, detail="Reto no encontrado")
    if challenge.company_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="No autorizado para actualizar esta recompensa")

    reward = db.scalar(select(Reward).where(Reward.challenge_id == challenge_id))
    if not reward or not reward.winner_proposal_id:
        raise HTTPException(status_code=400, detail="El reto aún no tiene propuesta ganadora asignada")

    reward.external_delivery_note = sanitize_text(payload.external_delivery_note)
    reward.status = "entregada_externamente"
    db.commit()

    ip = request.client.host if request.client else None
    record_audit(db, action="REWARD_DELIVERED", entity="rewards", entity_id=reward.id, user_id=current_user.id, ip_address=ip)
    return {"challenge_id": challenge_id, "status": reward.status, "external_delivery_note": reward.external_delivery_note}
