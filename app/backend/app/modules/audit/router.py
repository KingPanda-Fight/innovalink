"""Audit logging module for security and traceability."""

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.models import AuditLog
from app.core.security import require_roles

router = APIRouter(prefix="/audit", tags=["Auditoría"])


def record_audit(
    db: Session,
    action: str,
    entity: str,
    entity_id: int | None = None,
    user_id: int | None = None,
    ip_address: str | None = None,
    details: str | None = None,
) -> AuditLog:
    """Persist an immutable audit log entry."""
    entry = AuditLog(
        user_id=user_id,
        action=action,
        entity=entity,
        entity_id=entity_id,
        ip_address=ip_address,
        details=details,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@router.get("")
def list_audit_logs(
    limit: int = 50,
    db: Session = Depends(get_db),
    _admin=Depends(require_roles("admin")),
):
    """List latest audit events (admin only)."""
    rows = db.scalars(select(AuditLog).order_by(AuditLog.id.desc()).limit(min(limit, 200))).all()
    return [
        {
            "id": r.id,
            "user_id": r.user_id,
            "action": r.action,
            "entity": r.entity,
            "entity_id": r.entity_id,
            "ip_address": r.ip_address,
            "details": r.details,
            "created_at": r.created_at,
        }
        for r in rows
    ]
