"""Main FastAPI application entry point for InnovaLink."""

from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.core.config import get_settings
from app.core.database import Base, SessionLocal, engine
from app.core.security import limiter
from app.core.seed import seed_initial_data
from app.modules.audit.router import router as audit_router
from app.modules.auth.passkey_router import router as passkey_router
from app.modules.auth.router import router as auth_router
from app.modules.challenges.router import router as challenges_router
from app.modules.directory.router import router as directory_router
from app.modules.evaluations.router import router as evaluations_router
from app.modules.proposals.router import router as proposals_router
from app.modules.rewards.router import router as rewards_router

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize database tables and demo seed on startup."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="API de Innovación Abierta para conectar PYMES locales con talento emergente (OrvexTec).",
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    """Attach OWASP 2025 / ISO 27001 HTTP security headers to all responses."""
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
    response.headers["Content-Security-Policy"] = "default-src 'self'; frame-ancestors 'none'; object-src 'none';"
    if settings.APP_ENV == "production":
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    if request.url.path.startswith("/api/v1/auth"):
        response.headers["Cache-Control"] = "no-store"
    return response


@app.get("/health", tags=["Salud"])
def health_check():
    """Health check endpoint for uptime monitoring."""
    return {"status": "ok", "service": settings.APP_NAME}


API_PREFIX = "/api/v1"
app.include_router(auth_router, prefix=API_PREFIX)
app.include_router(passkey_router, prefix=API_PREFIX)
app.include_router(challenges_router, prefix=API_PREFIX)
app.include_router(directory_router, prefix=API_PREFIX)
app.include_router(proposals_router, prefix=API_PREFIX)
app.include_router(evaluations_router, prefix=API_PREFIX)
app.include_router(rewards_router, prefix=API_PREFIX)
app.include_router(audit_router, prefix=API_PREFIX)
