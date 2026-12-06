"""Business logic for registration, login, OWASP lockout, random-code 2FA, and profiles."""

from datetime import datetime, timedelta, timezone
import secrets
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.models import Profile, User
from app.core.sanitizer import sanitize_text, validate_password_strength, validate_safe_url
from app.core.security import (
    create_2fa_challenge_token,
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)
from app.modules.audit.router import record_audit
from app.modules.auth.schemas import ProfileUpdateRequest, RegisterRequest

MAX_FAILED_ATTEMPTS = 5
LOCKOUT_MINUTES = 15
OTP_EXPIRE_MINUTES = 5


def _as_utc(dt: datetime | None) -> datetime | None:
    if dt is None:
        return None
    return dt if dt.tzinfo is not None else dt.replace(tzinfo=timezone.utc)


def _generate_otp(db: Session, user: User) -> str:
    """Generate a cryptographically random 6-digit code and store its hash."""
    code = f"{secrets.randbelow(1_000_000):06d}"
    user.otp_code_hash = hash_password(code)
    user.otp_expires_at = datetime.now(timezone.utc) + timedelta(minutes=OTP_EXPIRE_MINUTES)
    db.commit()
    return code


def register_user(db: Session, data: RegisterRequest, ip_address: str | None) -> User:
    """Register a new empresa or solucionador enforcing Ley 81/2019, password strength, and sanitization."""
    if not data.consent_ley81 or not data.accepted_ip_terms:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Debe aceptar la Política de Privacidad (Ley 81 de 2019) y los términos de Propiedad Intelectual",
        )

    validate_password_strength(data.password)

    existing = db.scalar(select(User).where(User.email == data.email.lower()))
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="El correo ya está registrado")

    user = User(
        email=data.email.lower(),
        password_hash=hash_password(data.password),
        full_name=sanitize_text(data.full_name),
        role=data.role,
        consent_ley81=True,
        accepted_ip_terms=True,
    )
    db.add(user)
    db.flush()

    profile = Profile(
        user_id=user.id,
        organization_name=sanitize_text(data.organization_name) if data.organization_name else None,
        province=sanitize_text(data.province),
    )
    db.add(profile)
    db.commit()
    db.refresh(user)

    record_audit(db, action="USER_REGISTER", entity="users", entity_id=user.id, user_id=user.id, ip_address=ip_address)
    return user


def authenticate_user(db: Session, email: str, password: str, ip_address: str | None) -> dict:
    """Validate credentials with account lockout and optional random-code 2FA."""
    user = db.scalar(select(User).where(User.email == email.lower()))
    now = datetime.now(timezone.utc)

    if user and _as_utc(user.locked_until) and _as_utc(user.locked_until) > now:
        record_audit(db, action="LOGIN_BLOCKED_LOCKOUT", entity="users", entity_id=user.id, user_id=user.id, ip_address=ip_address)
        raise HTTPException(
            status_code=status.HTTP_423_LOCKED,
            detail="Cuenta bloqueada temporalmente por múltiples intentos fallidos. Intenta en 15 minutos.",
        )

    if not user or not verify_password(password, user.password_hash):
        if user:
            user.failed_login_attempts += 1
            if user.failed_login_attempts >= MAX_FAILED_ATTEMPTS:
                user.locked_until = now + timedelta(minutes=LOCKOUT_MINUTES)
                record_audit(db, action="ACCOUNT_LOCKED", entity="users", entity_id=user.id, user_id=user.id, ip_address=ip_address)
            db.commit()
        record_audit(db, action="LOGIN_FAILED", entity="users", ip_address=ip_address, details=f"email={email.lower()}")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciales inválidas")

    user.failed_login_attempts = 0
    user.locked_until = None
    db.commit()

    if user.two_factor_enabled:
        code = _generate_otp(db, user)
        challenge_token = create_2fa_challenge_token(user.id)
        record_audit(db, action="2FA_CHALLENGE_ISSUED", entity="users", entity_id=user.id, user_id=user.id, ip_address=ip_address)
        return {"requires_2fa": True, "challenge_token": challenge_token, "demo_code": code, "user": user}

    token = create_access_token(user.id, user.role)
    record_audit(db, action="LOGIN_SUCCESS", entity="users", entity_id=user.id, user_id=user.id, ip_address=ip_address)
    return {"requires_2fa": False, "token": token, "user": user}


def verify_2fa_code(db: Session, challenge_token: str, code: str, ip_address: str | None) -> tuple[User, str]:
    """Verify the single-use random 6-digit 2FA code and issue the final JWT."""
    payload = decode_access_token(challenge_token, expected_type="2fa_pending")
    user = db.get(User, int(payload["sub"]))
    now = datetime.now(timezone.utc)

    if (
        not user
        or not user.otp_code_hash
        or not _as_utc(user.otp_expires_at)
        or _as_utc(user.otp_expires_at) < now
        or not verify_password(code, user.otp_code_hash)
    ):
        record_audit(db, action="2FA_FAILED", entity="users", entity_id=user.id if user else None, ip_address=ip_address)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Código 2FA inválido o expirado")

    user.otp_code_hash = None
    user.otp_expires_at = None
    db.commit()

    token = create_access_token(user.id, user.role)
    record_audit(db, action="2FA_LOGIN_SUCCESS", entity="users", entity_id=user.id, user_id=user.id, ip_address=ip_address)
    return user, token


def toggle_two_factor(db: Session, user: User, enabled: bool, ip_address: str | None) -> User:
    """Enable or disable random-code 2FA for a user."""
    user.two_factor_enabled = enabled
    user.otp_code_hash = None
    user.otp_expires_at = None
    db.commit()
    db.refresh(user)
    record_audit(
        db,
        action="2FA_ENABLED" if enabled else "2FA_DISABLED",
        entity="users",
        entity_id=user.id,
        user_id=user.id,
        ip_address=ip_address,
    )
    return user


def update_user_profile(db: Session, user: User, data: ProfileUpdateRequest) -> User:
    """Update institutional or professional profile fields with sanitization."""
    profile = user.profile or Profile(user_id=user.id)
    updates = data.model_dump(exclude_unset=True)
    if "portfolio_url" in updates:
        updates["portfolio_url"] = validate_safe_url(updates["portfolio_url"])
    if "avatar_url" in updates:
        updates["avatar_url"] = validate_safe_url(updates["avatar_url"])
    for text_field in ("organization_name", "sector_or_specialty", "province", "bio"):
        if text_field in updates and isinstance(updates[text_field], str):
            updates[text_field] = sanitize_text(updates[text_field])

    for field, value in updates.items():
        setattr(profile, field, value)
    db.add(profile)
    db.commit()
    db.refresh(user)
    return user
