"""Challenge publishing and search endpoints (EDT 1.3.3)."""

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.models import Challenge, Reward, User
from app.core.sanitizer import sanitize_text
from app.core.security import require_roles
from app.modules.audit.router import record_audit
from app.modules.challenges.schemas import ChallengeCreateRequest, ChallengeResponse, RewardSummary

router = APIRouter(prefix="/challenges", tags=["Retos de Innovación"])


def _to_challenge_response(ch: Challenge) -> ChallengeResponse:
    profile = ch.company.profile if ch.company else None
    company_name = profile.organization_name if (profile and profile.organization_name) else ch.company.full_name
    reward_data = None
    if ch.reward:
        reward_data = RewardSummary(
            id=ch.reward.id,
            reward_type=ch.reward.reward_type,
            is_fixed_pay=ch.reward.is_fixed_pay,
            amount_balboas=ch.reward.amount_balboas,
            conditions=ch.reward.conditions,
            status=ch.reward.status,
            external_delivery_note=ch.reward.external_delivery_note,
            winner_proposal_id=ch.reward.winner_proposal_id,
        )
    return ChallengeResponse(
        id=ch.id,
        company_id=ch.company_id,
        company_name=company_name,
        company_logo=profile.avatar_url if profile else None,
        company_province=profile.province if profile else None,
        title=ch.title,
        description=ch.description,
        requirements=ch.requirements,
        evaluation_criteria=ch.evaluation_criteria,
        category=ch.category,
        estimated_duration=ch.estimated_duration,
        difficulty=ch.difficulty,
        deadline=ch.deadline,
        status=ch.status,
        created_at=ch.created_at,
        reward=reward_data,
    )


@router.get("", response_model=list[ChallengeResponse])
def list_challenges(
    q: str | None = Query(default=None, max_length=100),
    category: str | None = Query(default=None, max_length=80),
    status_filter: str | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
):
    """List and filter available challenges."""
    stmt = select(Challenge).options(joinedload(Challenge.company).joinedload(User.profile), joinedload(Challenge.reward))
    if q:
        stmt = stmt.where(Challenge.title.ilike(f"%{q}%") | Challenge.description.ilike(f"%{q}%"))
    if category:
        stmt = stmt.where(Challenge.category == category)
    if status_filter:
        stmt = stmt.where(Challenge.status == status_filter)
    stmt = stmt.order_by(Challenge.id.desc())
    return [_to_challenge_response(c) for c in db.scalars(stmt).unique().all()]


@router.get("/{challenge_id}", response_model=ChallengeResponse)
def get_challenge(challenge_id: int, db: Session = Depends(get_db)):
    """Get full detail of a single challenge."""
    stmt = (
        select(Challenge)
        .options(joinedload(Challenge.company).joinedload(User.profile), joinedload(Challenge.reward))
        .where(Challenge.id == challenge_id)
    )
    ch = db.scalar(stmt)
    if not ch:
        raise HTTPException(status_code=404, detail="Reto no encontrado")
    return _to_challenge_response(ch)


@router.post("", response_model=ChallengeResponse, status_code=201)
def create_challenge(
    request: Request,
    payload: ChallengeCreateRequest,
    current_user: User = Depends(require_roles("empresa", "admin")),
    db: Session = Depends(get_db),
):
    """Publish a new challenge with its declared reward (empresa only)."""
    ch = Challenge(
        company_id=current_user.id,
        title=sanitize_text(payload.title),
        description=sanitize_text(payload.description),
        requirements=sanitize_text(payload.requirements),
        evaluation_criteria=sanitize_text(payload.evaluation_criteria),
        category=sanitize_text(payload.category),
        estimated_duration=sanitize_text(payload.estimated_duration),
        difficulty=sanitize_text(payload.difficulty),
        deadline=payload.deadline,
    )
    db.add(ch)
    db.flush()

    reward = Reward(
        challenge_id=ch.id,
        reward_type=payload.reward.reward_type,
        is_fixed_pay=payload.reward.is_fixed_pay,
        amount_balboas=payload.reward.amount_balboas,
        conditions=sanitize_text(payload.reward.conditions),
    )
    db.add(reward)
    db.commit()
    db.refresh(ch)

    ip = request.client.host if request.client else None
    record_audit(db, action="CHALLENGE_CREATED", entity="challenges", entity_id=ch.id, user_id=current_user.id, ip_address=ip)
    return get_challenge(ch.id, db)
