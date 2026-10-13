from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging
from app.api.v1.router import api_router
from app.core.config import get_settings

settings = get_settings()

app = FastAPI(
    title="Smart Kitchen Inventory API",
    description="Backend API for AI-Powered Smart Inventory Management System for Institutional Kitchens",
    version="1.0.0"
)

# Robust CORS configuration
allowed_origins = [
    settings.FRONTEND_URL,
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")

@app.on_event("startup")
async def startup_event():
    logging.basicConfig(level=settings.LOG_LEVEL)
    logger = logging.getLogger(__name__)
    logger.info("Smart Kitchen Inventory API starting up...")

@app.get("/")
def read_root():
    return {
        "app": "Smart Kitchen Inventory API",
        "status": "online",
        "docs_url": "/docs",
        "api_v1": "/api/v1"
    }
