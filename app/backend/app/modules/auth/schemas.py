"""Pydantic schemas for authentication and user profiles."""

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
    organization_name: str | None = None
    sector_or_specialty: str | None = None
    province: str | None = None
    bio: str | None = None
    portfolio_url: str | None = None
    avatar_url: str | None = None
