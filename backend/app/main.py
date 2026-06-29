from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.core.database import engine, Base
from app.core.config import settings
from app.models import *  # noqa: ensure models are registered

from app.api.routes.auth import router as auth_router
from app.api.routes.leads import router as leads_router
from app.api.routes.ai import router as ai_router
from app.api.routes.analytics import router as analytics_router
from app.api.routes.crm import router as crm_router
from app.api.routes.admin_notif import admin_router, notif_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield


app = FastAPI(
    title="AcquireAI API",
    description="🤖 Autonomous Customer Acquisition Platform – Agentic AI & Emerging Tech",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    lifespan=lifespan,
)

# Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(GZipMiddleware)

# Static uploads
os.makedirs("/app/uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="/app/uploads"), name="uploads")

# Routes
app.include_router(auth_router,      prefix="/api/auth",          tags=["Authentication"])
app.include_router(leads_router,     prefix="/api/leads",         tags=["Leads"])
app.include_router(ai_router,        prefix="/api/ai",            tags=["AI Agent"])
app.include_router(analytics_router, prefix="/api/analytics",     tags=["Analytics"])
app.include_router(crm_router,       prefix="/api/crm",           tags=["CRM"])
app.include_router(admin_router,     prefix="/api/admin",         tags=["Admin"])
app.include_router(notif_router,     prefix="/api/notifications", tags=["Notifications"])


@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "healthy", "service": "AcquireAI API", "version": "1.0.0"}
