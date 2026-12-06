"""SQLAlchemy ORM models covering all 5 WBS modules and audit logging."""

from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


def utc_now() -> datetime:
    """Return timezone-aware UTC timestamp."""
    return datetime.now(timezone.utc)


class User(Base):
    """Registered platform user (empresa, solucionador, or admin)."""

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    role: Mapped[str] = mapped_column(String(30), nullable=False)  # empresa | solucionador | admin
    consent_ley81: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    accepted_ip_terms: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    failed_login_attempts: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    locked_until: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    two_factor_enabled: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    otp_code_hash: Mapped[str | None] = mapped_column(String(255))
    otp_expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    profile: Mapped["Profile | None"] = relationship(back_populates="user", uselist=False, cascade="all, delete-orphan")
    challenges: Mapped[list["Challenge"]] = relationship(back_populates="company")
    proposals: Mapped[list["Proposal"]] = relationship(back_populates="solver")
    passkeys: Mapped[list["PasskeyCredential"]] = relationship(back_populates="user", cascade="all, delete-orphan")


class Profile(Base):
    """Institutional or professional profile linked to a User (EDT 1.3.2)."""

    __tablename__ = "profiles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    organization_name: Mapped[str | None] = mapped_column(String(180))
    sector_or_specialty: Mapped[str | None] = mapped_column(String(150))
    province: Mapped[str] = mapped_column(String(80), default="Coclé")
    bio: Mapped[str | None] = mapped_column(Text)
    portfolio_url: Mapped[str | None] = mapped_column(String(300))
    avatar_url: Mapped[str | None] = mapped_column(String(300))

    user: Mapped["User"] = relationship(back_populates="profile")


class Challenge(Base):
    """Open innovation challenge published by a PYME (EDT 1.3.3)."""

    __tablename__ = "challenges"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    company_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    requirements: Mapped[str] = mapped_column(Text, nullable=False)
    evaluation_criteria: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[str] = mapped_column(String(80), default="Tecnología")
    estimated_duration: Mapped[str] = mapped_column(String(60), default="2 semanas")
    difficulty: Mapped[str] = mapped_column(String(40), default="Intermedio")
    deadline: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    status: Mapped[str] = mapped_column(String(30), default="abierto", nullable=False)  # abierto | en_evaluacion | cerrado
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    company: Mapped["User"] = relationship(back_populates="challenges")
    proposals: Mapped[list["Proposal"]] = relationship(back_populates="challenge", cascade="all, delete-orphan")
    reward: Mapped["Reward | None"] = relationship(back_populates="challenge", uselist=False, cascade="all, delete-orphan")


class Proposal(Base):
    """Solution proposal submitted by a solver for a Challenge (EDT 1.3.4)."""

    __tablename__ = "proposals"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    challenge_id: Mapped[int] = mapped_column(ForeignKey("challenges.id", ondelete="CASCADE"), nullable=False)
    solver_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    attachment_path: Mapped[str | None] = mapped_column(String(300))
    accepted_ip_terms: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    status: Mapped[str] = mapped_column(String(30), default="enviada", nullable=False)  # enviada | en_revision | ganadora | no_seleccionada
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    challenge: Mapped["Challenge"] = relationship(back_populates="proposals")
    solver: Mapped["User"] = relationship(back_populates="proposals")
    evaluations: Mapped[list["Evaluation"]] = relationship(back_populates="proposal", cascade="all, delete-orphan")


class Evaluation(Base):
    """Company evaluation score and feedback for a Proposal (EDT 1.3.5)."""

    __tablename__ = "evaluations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    proposal_id: Mapped[int] = mapped_column(ForeignKey("proposals.id", ondelete="CASCADE"), nullable=False)
    evaluator_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    score: Mapped[float] = mapped_column(Float, nullable=False)
    comments: Mapped[str] = mapped_column(Text, nullable=False)
    is_winner: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    proposal: Mapped["Proposal"] = relationship(back_populates="evaluations")


class Reward(Base):
    """Reward declaration and external delivery tracking for a Challenge (EDT 1.3.6)."""

    __tablename__ = "rewards"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    challenge_id: Mapped[int] = mapped_column(ForeignKey("challenges.id", ondelete="CASCADE"), unique=True, nullable=False)
    reward_type: Mapped[str] = mapped_column(String(40), nullable=False)  # economica | reconocimiento | mixta
    is_fixed_pay: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    amount_balboas: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    conditions: Mapped[str] = mapped_column(Text, nullable=False)
    external_delivery_note: Mapped[str | None] = mapped_column(Text)
    winner_proposal_id: Mapped[int | None] = mapped_column(ForeignKey("proposals.id", ondelete="SET NULL"))
    status: Mapped[str] = mapped_column(String(30), default="declarada", nullable=False)  # declarada | asignada | entregada_externamente

    challenge: Mapped["Challenge"] = relationship(back_populates="reward")


class AuditLog(Base):
    """Immutable audit trail for security events and critical actions."""

    __tablename__ = "audit_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int | None] = mapped_column(Integer, index=True)
    action: Mapped[str] = mapped_column(String(100), nullable=False)
    entity: Mapped[str] = mapped_column(String(80), nullable=False)
    entity_id: Mapped[int | None] = mapped_column(Integer)
    ip_address: Mapped[str | None] = mapped_column(String(64))
    details: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class PasskeyCredential(Base):
    """WebAuthn / FIDO2 Passkey public key credential linked to a User."""

    __tablename__ = "passkey_credentials"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    credential_id: Mapped[str] = mapped_column(String(512), unique=True, nullable=False, index=True)
    public_key: Mapped[str] = mapped_column(Text, nullable=False)
    sign_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    device_name: Mapped[str] = mapped_column(String(120), default="Dispositivo Passkey")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    user: Mapped["User"] = relationship(back_populates="passkeys")


class WebAuthnChallenge(Base):
    """Short-lived single-use cryptographic challenge for WebAuthn ceremonies."""

    __tablename__ = "webauthn_challenges"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    challenge: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    user_id: Mapped[int | None] = mapped_column(Integer, index=True)
    purpose: Mapped[str] = mapped_column(String(30), nullable=False)  # register | login
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
