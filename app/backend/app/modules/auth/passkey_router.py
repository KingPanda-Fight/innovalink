"""WebAuthn / FIDO2 Passkey registration and authentication endpoints."""

from datetime import datetime, timedelta, timezone
import json
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session
import webauthn
from webauthn.helpers import base64url_to_bytes, bytes_to_base64url
from webauthn.helpers.structs import AuthenticatorSelectionCriteria, UserVerificationRequirement

from app.core.config import get_settings
from app.core.database import get_db
from app.core.models import PasskeyCredential, User, WebAuthnChallenge
from app.core.sanitizer import sanitize_text
from app.core.security import create_access_token, get_current_user, limiter
from app.modules.audit.router import record_audit
from app.modules.auth.router import _set_auth_cookie, _to_user_response

router = APIRouter(prefix="/auth/passkeys", tags=["Passkeys (WebAuthn / FIDO2)"])
settings = get_settings()


class PasskeyRegisterVerifyRequest(BaseModel):
    """Attestation payload from browser navigator.credentials.create()."""

    credential: dict
    device_name: str = "Passkey del dispositivo"


class PasskeyLoginOptionsRequest(BaseModel):
    """Optional email to scope allowed Passkeys."""

    email: str | None = None


class PasskeyLoginVerifyRequest(BaseModel):
    """Assertion payload from browser navigator.credentials.get()."""

    credential: dict
    challenge: str


def _as_utc(dt: datetime) -> datetime:
    return dt if dt.tzinfo is not None else dt.replace(tzinfo=timezone.utc)


@router.get("")
def list_my_passkeys(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """List registered Passkeys for the authenticated user."""
    rows = db.scalars(select(PasskeyCredential).where(PasskeyCredential.user_id == current_user.id)).all()
    return [{"id": r.id, "device_name": r.device_name, "created_at": r.created_at} for r in rows]


@router.delete("/{passkey_id}")
def delete_my_passkey(
    request: Request,
    passkey_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a registered Passkey owned by the current user."""
    cred = db.get(PasskeyCredential, passkey_id)
    if not cred or cred.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Passkey no encontrada")
    db.delete(cred)
    db.commit()
    ip = request.client.host if request.client else None
    record_audit(db, action="PASSKEY_DELETED", entity="passkey_credentials", entity_id=passkey_id, user_id=current_user.id, ip_address=ip)
    return {"message": "Passkey eliminada"}


@router.post("/register/options")
def passkey_register_options(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Generate WebAuthn registration options for adding a Passkey."""
    existing = db.scalars(select(PasskeyCredential).where(PasskeyCredential.user_id == current_user.id)).all()
    exclude = [
        webauthn.helpers.structs.PublicKeyCredentialDescriptor(id=base64url_to_bytes(c.credential_id))
        for c in existing
    ]

    options = webauthn.generate_registration_options(
        rp_id=settings.WEBAUTHN_RP_ID,
        rp_name=settings.WEBAUTHN_RP_NAME,
        user_id=str(current_user.id).encode("utf-8"),
        user_name=current_user.email,
        user_display_name=current_user.full_name,
        exclude_credentials=exclude,
        authenticator_selection=AuthenticatorSelectionCriteria(
            user_verification=UserVerificationRequirement.PREFERRED,
        ),
    )

    challenge_b64 = bytes_to_base64url(options.challenge)
    db.add(
        WebAuthnChallenge(
            challenge=challenge_b64,
            user_id=current_user.id,
            purpose="register",
            expires_at=datetime.now(timezone.utc) + timedelta(minutes=5),
        )
    )
    db.commit()
    return json.loads(webauthn.options_to_json(options))


@router.post("/register/verify", status_code=201)
def passkey_register_verify(
    request: Request,
    payload: PasskeyRegisterVerifyRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Verify WebAuthn registration attestation and persist the Passkey public key."""
    stmt = (
        select(WebAuthnChallenge)
        .where(WebAuthnChallenge.user_id == current_user.id, WebAuthnChallenge.purpose == "register")
        .order_by(WebAuthnChallenge.id.desc())
    )
    ch_row = db.scalar(stmt)
    if not ch_row or _as_utc(ch_row.expires_at) < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Desafío Passkey expirado o inexistente")

    try:
        verification = webauthn.verify_registration_response(
            credential=payload.credential,
            expected_challenge=base64url_to_bytes(ch_row.challenge),
            expected_origin=settings.WEBAUTHN_ORIGIN,
            expected_rp_id=settings.WEBAUTHN_RP_ID,
        )
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Verificación Passkey fallida") from exc

    cred_id_b64 = bytes_to_base64url(verification.credential_id)
    pub_key_b64 = bytes_to_base64url(verification.credential_public_key)

    db.delete(ch_row)
    db.add(
        PasskeyCredential(
            user_id=current_user.id,
            credential_id=cred_id_b64,
            public_key=pub_key_b64,
            sign_count=verification.sign_count,
            device_name=sanitize_text(payload.device_name)[:120] or "Passkey",
        )
    )
    db.commit()

    ip = request.client.host if request.client else None
    record_audit(db, action="PASSKEY_REGISTERED", entity="passkey_credentials", user_id=current_user.id, ip_address=ip)
    return {"message": "Passkey registrada correctamente"}


@router.post("/login/options")
@limiter.limit("15/minute")
def passkey_login_options(request: Request, payload: PasskeyLoginOptionsRequest, db: Session = Depends(get_db)):
    """Generate WebAuthn authentication options."""
    allow_creds = []
    if payload.email:
        user = db.scalar(select(User).where(User.email == payload.email.lower()))
        if user:
            creds = db.scalars(select(PasskeyCredential).where(PasskeyCredential.user_id == user.id)).all()
            allow_creds = [
                webauthn.helpers.structs.PublicKeyCredentialDescriptor(id=base64url_to_bytes(c.credential_id))
                for c in creds
            ]

    options = webauthn.generate_authentication_options(
        rp_id=settings.WEBAUTHN_RP_ID,
        allow_credentials=allow_creds or None,
        user_verification=UserVerificationRequirement.PREFERRED,
    )
    challenge_b64 = bytes_to_base64url(options.challenge)
    db.add(
        WebAuthnChallenge(
            challenge=challenge_b64,
            user_id=None,
            purpose="login",
            expires_at=datetime.now(timezone.utc) + timedelta(minutes=5),
        )
    )
    db.commit()
    return json.loads(webauthn.options_to_json(options))


@router.post("/login/verify")
@limiter.limit("15/minute")
def passkey_login_verify(
    request: Request,
    response: Response,
    payload: PasskeyLoginVerifyRequest,
    db: Session = Depends(get_db),
):
    """Verify WebAuthn assertion signature and issue JWT."""
    ch_row = db.scalar(
        select(WebAuthnChallenge).where(
            WebAuthnChallenge.challenge == payload.challenge,
            WebAuthnChallenge.purpose == "login",
        )
    )
    if not ch_row or _as_utc(ch_row.expires_at) < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Desafío Passkey inválido o expirado")

    raw_id = payload.credential.get("id") or payload.credential.get("rawId")
    cred = db.scalar(select(PasskeyCredential).where(PasskeyCredential.credential_id == raw_id))
    if not cred:
        raise HTTPException(status_code=401, detail="Passkey no reconocida")

    try:
        verification = webauthn.verify_authentication_response(
            credential=payload.credential,
            expected_challenge=base64url_to_bytes(ch_row.challenge),
            expected_rp_id=settings.WEBAUTHN_RP_ID,
            expected_origin=settings.WEBAUTHN_ORIGIN,
            credential_public_key=base64url_to_bytes(cred.public_key),
            credential_current_sign_count=cred.sign_count,
        )
    except Exception as exc:
        raise HTTPException(status_code=401, detail="Firma Passkey inválida") from exc

    cred.sign_count = verification.new_sign_count
    db.delete(ch_row)
    db.commit()

    user = db.get(User, cred.user_id)
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="Usuario inactivo")

    token = create_access_token(user.id, user.role)
    _set_auth_cookie(response, token)
    ip = request.client.host if request.client else None
    record_audit(db, action="PASSKEY_LOGIN_SUCCESS", entity="users", entity_id=user.id, user_id=user.id, ip_address=ip)
    return {"access_token": token, "token_type": "bearer", "user": _to_user_response(user)}
