"""Emergency management API endpoints"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List

from app.database.connection import get_db
from app.schemas import EmergencyCreate, EmergencyResponse, EmergencyUpdate
from app.models import Emergency
from app.services.emergency import EmergencyService
from app.api.dashboard import get_last_disaster_emergencies

router = APIRouter()


@router.post("/", response_model=EmergencyResponse, status_code=status.HTTP_201_CREATED)
async def create_emergency(
    emergency: EmergencyCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create new emergency request"""
    service = EmergencyService(db)
    
    new_emergency = await service.create_emergency(
        patient_name=emergency.patient_name,
        age=emergency.age,
        emergency_type=emergency.emergency_type,
        severity=emergency.severity,
        incident_lat=emergency.incident_latitude,
        incident_lon=emergency.incident_longitude,
        address=emergency.address,
        medical_history=emergency.medical_history,
        allergies=emergency.allergies,
        medications=emergency.current_medications
    )
    
    # Allocate resources
    await service.allocate_resources(new_emergency)
    
    return new_emergency


@router.get("/{emergency_id}", response_model=EmergencyResponse)
async def get_emergency(
    emergency_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get emergency by ID"""
    from sqlalchemy import select
    
    query = select(Emergency).filter(Emergency.id == emergency_id)
    result = await db.execute(query)
    emergency = result.scalar_one_or_none()
    
    if not emergency:
        raise HTTPException(status_code=404, detail="Emergency not found")
    
    return emergency


@router.get("/", response_model=List[EmergencyResponse])
async def list_emergencies(
    db: AsyncSession = Depends(get_db),
    skip: int = 0,
    limit: int = 100
):
    """List all emergencies"""
    from sqlalchemy import select

    if db is None:
        demo_emergencies = get_last_disaster_emergencies()
        if demo_emergencies:
            return demo_emergencies[skip:skip + limit]
        return []
    
    try:
        query = select(Emergency).offset(skip).limit(limit)
        result = await db.execute(query)
        return result.scalars().all()
    except Exception:
        demo_emergencies = get_last_disaster_emergencies()
        if demo_emergencies:
            return demo_emergencies[skip:skip + limit]
        return []


@router.get("/queue", response_model=List[EmergencyResponse])
async def get_emergency_queue(
    db: AsyncSession = Depends(get_db)
):
    """Get emergency queue sorted by priority"""
    service = EmergencyService(db)
    return await service.get_emergency_queue()


@router.patch("/{emergency_id}", response_model=EmergencyResponse)
async def update_emergency(
    emergency_id: int,
    update: EmergencyUpdate,
    db: AsyncSession = Depends(get_db)
):
    """Update emergency"""
    from sqlalchemy import select
    
    query = select(Emergency).filter(Emergency.id == emergency_id)
    result = await db.execute(query)
    emergency = result.scalar_one_or_none()
    
    if not emergency:
        raise HTTPException(status_code=404, detail="Emergency not found")
    
    if update.status:
        emergency.status = update.status
    
    if update.severity:
        emergency.severity = update.severity
    
    if update.medical_history:
        emergency.medical_history = update.medical_history
    
    await db.commit()
    await db.refresh(emergency)
    
    return emergency


@router.post("/{emergency_id}/allocate")
async def allocate_resources(
    emergency_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Manually allocate resources for emergency"""
    from sqlalchemy import select
    
    query = select(Emergency).filter(Emergency.id == emergency_id)
    result = await db.execute(query)
    emergency = result.scalar_one_or_none()
    
    if not emergency:
        raise HTTPException(status_code=404, detail="Emergency not found")
    
    service = EmergencyService(db)
    allocation = await service.allocate_resources(emergency)
    
    return allocation
