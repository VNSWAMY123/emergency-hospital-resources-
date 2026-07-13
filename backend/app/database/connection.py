"""Database connection and session management"""

from sqlalchemy import create_engine
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from app.config import settings

# Base class for models
Base = declarative_base()

# Create async engine - handle errors gracefully
engine = None
AsyncSessionLocal = None

async def _init_engine():
    """Initialize the async engine"""
    global engine, AsyncSessionLocal
    try:
        engine = create_async_engine(
            settings.database_url.replace("postgresql://", "postgresql+asyncpg://"),
            echo=settings.debug,
            future=True,
        )
        
        # Session factory
        AsyncSessionLocal = async_sessionmaker(
            engine, class_=AsyncSession, expire_on_commit=False
        )
    except Exception as e:
        print(f"Warning: Could not create database engine: {e}")
        engine = None
        AsyncSessionLocal = None


async def init_db():
    """Initialize database tables"""
    await _init_engine()
    if engine is None:
        print("Database not available - running in demo mode")
        return
    
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
    except Exception as e:
        print(f"Warning: Could not initialize database: {e}")


async def get_db():
    """Get database session"""
    if AsyncSessionLocal is None:
        yield None
        return

    async with AsyncSessionLocal() as session:
        yield session
