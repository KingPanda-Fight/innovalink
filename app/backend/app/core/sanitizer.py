"""Input sanitization and validation helpers aligned with OWASP Top 10 (2025)."""

import re
from urllib.parse import urlparse
from fastapi import HTTPException, status

_CONTROL_CHARS_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
_HTML_TAG_RE = re.compile(r"<[^>]+>")
_DANGEROUS_SCHEME_RE = re.compile(r"(javascript|vbscript|data)\s*:", re.IGNORECASE)


def sanitize_text(value: str) -> str:
    """Strip control characters, HTML/script tags, and dangerous URI schemes."""
    cleaned = _CONTROL_CHARS_RE.sub("", value).strip()
    cleaned = _HTML_TAG_RE.sub("", cleaned)
    cleaned = _DANGEROUS_SCHEME_RE.sub("", cleaned)
    return cleaned


def validate_safe_url(url: str | None) -> str | None:
    """Allow only safe http(s) URLs or local /images/ paths (prevents XSS/SSRF)."""
    if not url:
        return None
    val = url.strip()
    if val.startswith("/images/"):
        if ".." in val:
            raise HTTPException(status_code=400, detail="Ruta de imagen inválida")
        return val

    parsed = urlparse(val)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise HTTPException(status_code=400, detail="URL inválida: solo se permiten enlaces http/https")
    host = (parsed.hostname or "").lower()
    if host in ("localhost", "127.0.0.1", "0.0.0.0", "169.254.169.254") or host.startswith("10.") or host.startswith("192.168."):
        raise HTTPException(status_code=400, detail="URL hacia red interna no permitida")
    return val


def validate_password_strength(password: str) -> None:
    """Enforce baseline password complexity (OWASP A07)."""
    if len(password) < 8:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="La contraseña debe tener al menos 8 caracteres")
    if not re.search(r"[A-Z]", password) or not re.search(r"[a-z]", password) or not re.search(r"\d", password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La contraseña debe incluir al menos una mayúscula, una minúscula y un número",
        )
