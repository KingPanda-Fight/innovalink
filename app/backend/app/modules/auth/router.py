"""Authentication, 2FA, and profile API endpoints (EDT 1.3.2)."""

from fastapi import APIRouter, Depends, Request, Response
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.models import User
from app.core.security import get_current_user, limiter
from app.modules.auth.schemas import (
    AccountUpdateRequest,
    LoginRequest,
    PasswordChangeRequest,
    PasswordResetConfirmRequest,
    PasswordResetRequest,
    ProfileUpdateRequest,
    RegisterRequest,
    TwoFactorToggleRequest,
    TwoFactorVerifyRequest,
    UserResponse,
)
from app.modules.auth.service import (
    authenticate_user,
    register_user,
    toggle_two_factor,
    update_user_profile,
    verify_2fa_code,
)

router = APIRouter(prefix="/auth", tags=["Autenticación, 2FA y Perfiles"])
settings = get_settings()


def _to_user_response(user: User) -> UserResponse:
    p = user.profile
    return UserResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        two_factor_enabled=user.two_factor_enabled,
        organization_name=p.organization_name if p else None,
        sector_or_specialty=p.sector_or_specialty if p else None,
        province=p.province if p else None,
        bio=p.bio if p else None,
        portfolio_url=p.portfolio_url if p else None,
        avatar_url=p.avatar_url if p else None,
    )


def _set_auth_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        samesite="lax",
        secure=settings.APP_ENV == "production",
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )


@router.post("/register", response_model=UserResponse, status_code=201)
@limiter.limit("10/minute")
def register(request: Request, payload: RegisterRequest, db: Session = Depends(get_db)):
    """Register a new empresa or solucionador."""
    ip = request.client.host if request.client else None
    user = register_user(db, payload, ip)
    return _to_user_response(user)


@router.post("/login")
@limiter.limit("10/minute")
def login(request: Request, response: Response, payload: LoginRequest, db: Session = Depends(get_db)):
    """Authenticate user; returns JWT or 2FA challenge if enabled."""
    ip = request.client.host if request.client else None
    result = authenticate_user(db, payload.email, payload.password, ip)

    if result["requires_2fa"]:
        body = {
            "requires_2fa": True,
            "challenge_token": result["challenge_token"],
            "message": "Se ha generado un código aleatorio de 6 dígitos para completar el inicio de sesión.",
        }
        if settings.APP_ENV != "production":
            body["demo_code"] = result["demo_code"]
        return body

    _set_auth_cookie(response, result["token"])
    return {
        "requires_2fa": False,
        "access_token": result["token"],
        "token_type": "bearer",
        "user": _to_user_response(result["user"]),
    }


@router.post("/login/2fa")
@limiter.limit("10/minute")
def login_verify_2fa(
    request: Request,
    response: Response,
    payload: TwoFactorVerifyRequest,
    db: Session = Depends(get_db),
):
    """Complete login by verifying the random 6-digit 2FA code."""
    ip = request.client.host if request.client else None
    user, token = verify_2fa_code(db, payload.challenge_token, payload.code, ip)
    _set_auth_cookie(response, token)
    return {"access_token": token, "token_type": "bearer", "user": _to_user_response(user)}


@router.post("/2fa/toggle", response_model=UserResponse)
def set_2fa_status(
    request: Request,
    payload: TwoFactorToggleRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Enable or disable random-code 2FA for the current user."""
    ip = request.client.host if request.client else None
    updated = toggle_two_factor(db, current_user, payload.enabled, ip)
    return _to_user_response(updated)


@router.post("/logout")
def logout(response: Response):
    """Clear authentication cookie."""
    response.delete_cookie("access_token")
    return {"message": "Sesión cerrada"}


@router.get("/me", response_model=UserResponse)
def me(current_user: User = Depends(get_current_user)):
    """Return current authenticated user profile."""
    return _to_user_response(current_user)


@router.put("/me/profile", response_model=UserResponse)
def update_profile(
    payload: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update current user's profile."""
    updated = update_user_profile(db, current_user, payload)
    return _to_user_response(updated)


@router.put("/me/account", response_model=UserResponse)
def update_account(
    request: Request,
    payload: AccountUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update user full name and email."""
    from fastapi import HTTPException
    from sqlalchemy import select
    from app.core.sanitizer import sanitize_text
    from app.modules.audit.router import record_audit

    new_email = payload.email.lower()
    if new_email != current_user.email:
        exists = db.scalar(select(User).where(User.email == new_email, User.id != current_user.id))
        if exists:
            raise HTTPException(status_code=409, detail="Ese correo ya está en uso")
        current_user.email = new_email

    current_user.full_name = sanitize_text(payload.full_name)
    db.commit()
    db.refresh(current_user)
    ip = request.client.host if request.client else None
    record_audit(db, action="ACCOUNT_UPDATED", entity="users", entity_id=current_user.id, user_id=current_user.id, ip_address=ip)
    return _to_user_response(current_user)


@router.post("/me/password")
def change_password(
    request: Request,
    payload: PasswordChangeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Change user password verifying current password and OWASP strength."""
    from fastapi import HTTPException
    from app.core.sanitizer import validate_password_strength
    from app.core.security import hash_password, verify_password
    from app.modules.audit.router import record_audit

    if not verify_password(payload.current_password, current_user.password_hash):
        raise HTTPException(status_code=400, detail="La contraseña actual es incorrecta")
    validate_password_strength(payload.new_password)
    current_user.password_hash = hash_password(payload.new_password)
    db.commit()
    ip = request.client.host if request.client else None
    record_audit(db, action="PASSWORD_CHANGED", entity="users", entity_id=current_user.id, user_id=current_user.id, ip_address=ip)
    return {"message": "Contraseña actualizada correctamente"}


@router.post("/password-reset/request")
@limiter.limit("5/minute")
def request_password_reset(
    request: Request,
    payload: PasswordResetRequest,
    db: Session = Depends(get_db),
):
    """Issue a temporary 6-digit recovery code for forgotten password."""
    from sqlalchemy import select
    from app.modules.audit.router import record_audit
    from app.modules.auth.service import _generate_otp

    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    ip = request.client.host if request.client else None
    if not user:
        return {"message": "Si el correo existe, se generó un código de recuperación."}

    code = _generate_otp(db, user)
    record_audit(db, action="PASSWORD_RESET_REQUESTED", entity="users", entity_id=user.id, user_id=user.id, ip_address=ip)
    body = {"message": "Código de recuperación generado. Revisa tu correo."}
    if settings.APP_ENV != "production":
        body["demo_code"] = code
    return body


@router.post("/password-reset/confirm")
@limiter.limit("5/minute")
def confirm_password_reset(
    request: Request,
    payload: PasswordResetConfirmRequest,
    db: Session = Depends(get_db),
):
    """Verify recovery code and set a new password."""
    from datetime import datetime, timezone
    from fastapi import HTTPException
    from sqlalchemy import select
    from app.core.sanitizer import validate_password_strength
    from app.core.security import hash_password, verify_password
    from app.modules.audit.router import record_audit
    from app.modules.auth.service import _as_utc

    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    now = datetime.now(timezone.utc)
    if (
        not user
        or not user.otp_code_hash
        or not _as_utc(user.otp_expires_at)
        or _as_utc(user.otp_expires_at) < now
        or not verify_password(payload.code, user.otp_code_hash)
    ):
        raise HTTPException(status_code=400, detail="Código de recuperación inválido o expirado")

    validate_password_strength(payload.new_password)
    user.password_hash = hash_password(payload.new_password)
    user.otp_code_hash = None
    user.otp_expires_at = None
    user.failed_login_attempts = 0
    user.locked_until = None
    db.commit()

    ip = request.client.host if request.client else None
    record_audit(db, action="PASSWORD_RESET_COMPLETED", entity="users", entity_id=user.id, user_id=user.id, ip_address=ip)
    return {"message": "Contraseña restablecida correctamente. Ya puedes iniciar sesión."}
