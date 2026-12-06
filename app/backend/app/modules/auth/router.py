"""Authentication and profile API endpoints (EDT 1.3.2)."""

from fastapi import APIRouter, Depends, Request, Response
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.models import User
from app.core.security import get_current_user, limiter
from app.modules.auth.schemas import LoginRequest, ProfileUpdateRequest, RegisterRequest, UserResponse
from app.modules.auth.service import authenticate_user, register_user, update_user_profile

router = APIRouter(prefix="/auth", tags=["Autenticación y Perfiles"])
settings = get_settings()


def _to_user_response(user: User) -> UserResponse:
    p = user.profile
    return UserResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        organization_name=p.organization_name if p else None,
        sector_or_specialty=p.sector_or_specialty if p else None,
        province=p.province if p else None,
        bio=p.bio if p else None,
        portfolio_url=p.portfolio_url if p else None,
        avatar_url=p.avatar_url if p else None,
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
    """Authenticate user, returning JWT and setting HttpOnly cookie."""
    ip = request.client.host if request.client else None
    user, token = authenticate_user(db, payload.email, payload.password, ip)
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        samesite="lax",
        secure=settings.APP_ENV == "production",
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )
    return {"access_token": token, "token_type": "bearer", "user": _to_user_response(user)}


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
