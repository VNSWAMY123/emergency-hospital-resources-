"""Ambulance management API endpoints"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.database.connection import get_db
from app.schemas import AmbulanceResponse, AmbulanceCreate, AmbulanceUpdate
from app.models import Ambulance

router = APIRouter()


@router.post("/", response_model=AmbulanceResponse, status_code=status.HTTP_201_CREATED)
async def create_ambulance(
    ambulance: AmbulanceCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create new ambulance"""
    new_ambulance = Ambulance(
        registration_number=ambulance.registration_number,
        current_latitude=ambulance.current_latitude,
        current_longitude=ambulance.current_longitude,
        fuel_level=ambulance.fuel_level
    )
    
    db.add(new_ambulance)
    await db.commit()
    await db.refresh(new_ambulance)
    
    return new_ambulance


@router.get("/{ambulance_id}", response_model=AmbulanceResponse)
async def get_ambulance(
    ambulance_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get ambulance by ID"""
    query = select(Ambulance).filter(Ambulance.id == ambulance_id)
    result = await db.execute(query)
    ambulance = result.scalar_one_or_none()
    
    if not ambulance:
        raise HTTPException(status_code=404, detail="Ambulance not found")
    
    return ambulance


@router.get("/", response_model=List[AmbulanceResponse])
async def list_ambulances(
    db: AsyncSession = Depends(get_db),
    status_filter: str = None
):
    """List all ambulances"""
    query = select(Ambulance)
    
    if status_filter:
        query = query.filter(Ambulance.status == status_filter)
    
    result = await db.execute(query)
    return result.scalars().all()


@router.patch("/{ambulance_id}", response_model=AmbulanceResponse)
async def update_ambulance(
    ambulance_id: int,
    update: AmbulanceUpdate,
    db: AsyncSession = Depends(get_db)
):
    """Update ambulance"""
    query = select(Ambulance).filter(Ambulance.id == ambulance_id)
    result = await db.execute(query)
    ambulance = result.scalar_one_or_none()
    
    if not ambulance:
        raise HTTPException(status_code=404, detail="Ambulance not found")
    
    if update.current_latitude:
        ambulance.current_latitude = update.current_latitude
    
    if update.current_longitude:
        ambulance.current_longitude = update.current_longitude
    
    if update.fuel_level:
        ambulance.fuel_level = update.fuel_level
    
    await db.commit()
    await db.refresh(ambulance)
    
    return ambulance
