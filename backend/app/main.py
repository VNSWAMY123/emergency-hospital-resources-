"""Main FastAPI application entry point"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.database.connection import init_db
from app.api import emergencies, ambulances, hospitals, doctors, beds, dashboard

# Lifespan context manager
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("Starting application...")
    try:
        await init_db()
        print("Database initialized successfully")
    except Exception as e:
        print(f"Warning: Database connection failed: {e}")
        print("Running in demo mode without database persistence")
    yield
    # Shutdown
    print("Shutting down application...")


# Create FastAPI app
app = FastAPI(
    title="Hospital Resource Optimization System",
    description="Intelligent Emergency Response & Hospital Resource Management",
    version="1.0.0",
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(emergencies.router, prefix=f"{settings.api_prefix}/emergencies", tags=["emergencies"])
app.include_router(ambulances.router, prefix=f"{settings.api_prefix}/ambulances", tags=["ambulances"])
app.include_router(hospitals.router, prefix=f"{settings.api_prefix}/hospitals", tags=["hospitals"])
app.include_router(doctors.router, prefix=f"{settings.api_prefix}/doctors", tags=["doctors"])
app.include_router(beds.router, prefix=f"{settings.api_prefix}/beds", tags=["beds"])
app.include_router(dashboard.router, prefix=f"{settings.api_prefix}/dashboard", tags=["dashboard"])


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "environment": settings.environment,
        "version": "1.0.0"
    }


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Hospital Resource Optimization System API",
        "docs": "/docs",
        "version": "1.0.0"
    }
