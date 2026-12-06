"""Pydantic schemas for authentication, 2FA, and user profiles."""

from typing import Literal
from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    """Registration payload requiring Ley 81/2019 and IP terms consent."""

    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=150)
    role: Literal["empresa", "solucionador"]
    organization_name: str | None = Field(default=None, max_length=180)
    province: str = Field(default="Coclé", max_length=80)
    consent_ley81: bool
    accepted_ip_terms: bool


class LoginRequest(BaseModel):
    """Credentials payload for authentication."""

    email: EmailStr
    password: str


class TwoFactorVerifyRequest(BaseModel):
    """Verification payload for random 6-digit 2FA code."""

    challenge_token: str
    code: str = Field(min_length=6, max_length=6, pattern=r"^\d{6}$")


class TwoFactorToggleRequest(BaseModel):
    """Enable or disable random-code 2FA on the authenticated account."""

    enabled: bool


class AccountUpdateRequest(BaseModel):
    """Update account email and display name."""

    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr


class PasswordChangeRequest(BaseModel):
    """Change password requiring current password verification."""

    current_password: str
    new_password: str = Field(min_length=8, max_length=128)


class PasswordResetRequest(BaseModel):
    """Request a 6-digit recovery code for forgotten password."""

    email: EmailStr


class PasswordResetConfirmRequest(BaseModel):
    """Confirm password reset using 6-digit code and new password."""

    email: EmailStr
    code: str = Field(min_length=6, max_length=6, pattern=r"^\d{6}$")
    new_password: str = Field(min_length=8, max_length=128)


class ProfileUpdateRequest(BaseModel):
    """Profile update fields."""

    organization_name: str | None = Field(default=None, max_length=180)
    sector_or_specialty: str | None = Field(default=None, max_length=150)
    province: str | None = Field(default=None, max_length=80)
    bio: str | None = Field(default=None, max_length=2000)
    portfolio_url: str | None = Field(default=None, max_length=300)
    avatar_url: str | None = Field(default=None, max_length=300)


class UserResponse(BaseModel):
    """Public user representation (never exposes password hash)."""

    id: int
    email: EmailStr
    full_name: str
    role: str
    two_factor_enabled: bool = False
    organization_name: str | None = None
    sector_or_specialty: str | None = None
    province: str | None = None
    bio: str | None = None
    portfolio_url: str | None = None
    avatar_url: str | None = None
