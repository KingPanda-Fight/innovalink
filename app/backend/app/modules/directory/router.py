"""Public directory endpoints for Solvers and Companies with area/sector filtering."""

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db
from app.core.models import Challenge, Profile, User

router = APIRouter(prefix="/directory", tags=["Directorio de Talento y Empresas"])


class SolverDirectoryItem(BaseModel):
    """Public profile summary for a solver."""

    id: int
    full_name: str
    specialty: str
    province: str
    bio: str | None = None
    portfolio_url: str | None = None
    avatar_url: str | None = None


class CompanyDirectoryItem(BaseModel):
    """Public profile summary for a PYME company."""

    id: int
    organization_name: str
    sector: str
    province: str
    bio: str | None = None
    logo_url: str | None = None
    challenges_count: int = 0


@router.get("/solvers", response_model=list[SolverDirectoryItem])
def list_solvers(
    area: str | None = Query(default=None, max_length=120),
    q: str | None = Query(default=None, max_length=120),
    db: Session = Depends(get_db),
):
    """List solvers filtered by specialization area or search text."""
    stmt = (
        select(User)
        .join(Profile, User.id == Profile.user_id)
        .options(joinedload(User.profile))
        .where(User.role == "solucionador", User.is_active.is_(True))
    )
    if area and area != "Todas":
        stmt = stmt.where(Profile.sector_or_specialty == area)
    if q:
        stmt = stmt.where(
            User.full_name.ilike(f"%{q}%")
            | Profile.sector_or_specialty.ilike(f"%{q}%")
            | Profile.bio.ilike(f"%{q}%")
        )
    stmt = stmt.order_by(User.id.asc())

    users = db.scalars(stmt).unique().all()
    return [
        SolverDirectoryItem(
            id=u.id,
            full_name=u.full_name,
            specialty=(u.profile.sector_or_specialty or "Desarrollo de Software") if u.profile else "General",
            province=(u.profile.province or "Panamá") if u.profile else "Panamá",
            bio=u.profile.bio if u.profile else None,
            portfolio_url=u.profile.portfolio_url if u.profile else None,
            avatar_url=u.profile.avatar_url if u.profile else None,
        )
        for u in users
    ]


@router.get("/companies", response_model=list[CompanyDirectoryItem])
def list_companies(
    sector: str | None = Query(default=None, max_length=120),
    q: str | None = Query(default=None, max_length=120),
    db: Session = Depends(get_db),
):
    """List companies filtered by industry sector or search text."""
    stmt = (
        select(User)
        .join(Profile, User.id == Profile.user_id)
        .options(joinedload(User.profile))
        .where(User.role == "empresa", User.is_active.is_(True))
    )
    if sector and sector != "Todas":
        stmt = stmt.where(Profile.sector_or_specialty == sector)
    if q:
        stmt = stmt.where(
            Profile.organization_name.ilike(f"%{q}%")
            | Profile.sector_or_specialty.ilike(f"%{q}%")
            | Profile.bio.ilike(f"%{q}%")
        )
    stmt = stmt.order_by(User.id.asc())

    companies = db.scalars(stmt).unique().all()
    counts = dict(
        db.execute(select(Challenge.company_id, func.count(Challenge.id)).group_by(Challenge.company_id)).all()
    )

    return [
        CompanyDirectoryItem(
            id=c.id,
            organization_name=(c.profile.organization_name or c.full_name) if c.profile else c.full_name,
            sector=(c.profile.sector_or_specialty or "Servicios") if c.profile else "Servicios",
            province=(c.profile.province or "Panamá") if c.profile else "Panamá",
            bio=c.profile.bio if c.profile else None,
            logo_url=c.profile.avatar_url if c.profile else None,
            challenges_count=counts.get(c.id, 0),
        )
        for c in companies
    ]
