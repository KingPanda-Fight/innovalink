"""Business logic for registration, login, and profile management."""

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.models import Profile, User
from app.core.security import create_access_token, hash_password, verify_password
from app.modules.audit.router import record_audit
from app.modules.auth.schemas import ProfileUpdateRequest, RegisterRequest


def register_user(db: Session, data: RegisterRequest, ip_address: str | None) -> User:
    """Register a new empresa or solucionador enforcing Ley 81/2019 consent."""
    if not data.consent_ley81 or not data.accepted_ip_terms:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Debe aceptar la Política de Privacidad (Ley 81 de 2019) y los términos de Propiedad Intelectual",
        )

    existing = db.scalar(select(User).where(User.email == data.email.lower()))
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="El correo ya está registrado")

    user = User(
        email=data.email.lower(),
        password_hash=hash_password(data.password),
        full_name=data.full_name.strip(),
        role=data.role,
        consent_ley81=True,
        accepted_ip_terms=True,
    )
    db.add(user)
    db.flush()

    profile = Profile(
        user_id=user.id,
        organization_name=data.organization_name,
        province=data.province,
    )
    db.add(profile)
    db.commit()
    db.refresh(user)

    record_audit(db, action="USER_REGISTER", entity="users", entity_id=user.id, user_id=user.id, ip_address=ip_address)
    return user


def authenticate_user(db: Session, email: str, password: str, ip_address: str | None) -> tuple[User, str]:
    """Validate credentials and issue a signed JWT."""
    user = db.scalar(select(User).where(User.email == email.lower()))
    if not user or not verify_password(password, user.password_hash):
        record_audit(db, action="LOGIN_FAILED", entity="users", ip_address=ip_address, details=f"email={email.lower()}")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciales inválidas")

    token = create_access_token(user.id, user.role)
    record_audit(db, action="LOGIN_SUCCESS", entity="users", entity_id=user.id, user_id=user.id, ip_address=ip_address)
    return user, token


def update_user_profile(db: Session, user: User, data: ProfileUpdateRequest) -> User:
    """Update institutional or professional profile fields."""
    profile = user.profile or Profile(user_id=user.id)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)
    db.add(profile)
    db.commit()
    db.refresh(user)
    return user
