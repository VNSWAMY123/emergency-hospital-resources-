"""Hospital management API endpoints"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.database.connection import get_db
from app.schemas import HospitalResponse, HospitalCreate, HospitalUpdate, HospitalResourceStatus
from app.models import Hospital, Bed, Doctor

router = APIRouter()


@router.post("/", response_model=HospitalResponse, status_code=status.HTTP_201_CREATED)
async def create_hospital(
    hospital: HospitalCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create new hospital"""
    new_hospital = Hospital(
        name=hospital.name,
        address=hospital.address,
        latitude=hospital.latitude,
        longitude=hospital.longitude,
        total_icu_beds=hospital.total_icu_beds,
        total_general_beds=hospital.total_general_beds,
        available_ventilators=hospital.available_ventilators,
        phone=hospital.phone,
        emergency_capacity=hospital.emergency_capacity
    )
    
    db.add(new_hospital)
    await db.commit()
    await db.refresh(new_hospital)
    
    return new_hospital


@router.get("/{hospital_id}", response_model=HospitalResponse)
async def get_hospital(
    hospital_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get hospital by ID"""
    query = select(Hospital).filter(Hospital.id == hospital_id)
    result = await db.execute(query)
    hospital = result.scalar_one_or_none()
    
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found")
    
    return hospital


@router.get("/", response_model=List[HospitalResponse])
async def list_hospitals(
    db: AsyncSession = Depends(get_db)
):
    """List all hospitals"""
    query = select(Hospital)
    result = await db.execute(query)
    return result.scalars().all()


@router.get("/{hospital_id}/resources", response_model=HospitalResourceStatus)
async def get_hospital_resources(
    hospital_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get hospital resource status"""
    query = select(Hospital).filter(Hospital.id == hospital_id)
    result = await db.execute(query)
    hospital = result.scalar_one_or_none()
    
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found")
    
    # Get available beds
    query = select(Bed).filter(
        Bed.hospital_id == hospital_id,
        Bed.is_available == True
    )
    result = await db.execute(query)
    beds = result.scalars().all()
    available_icu = sum(1 for b in beds if b.bed_type == "icu")
    available_general = sum(1 for b in beds if b.bed_type == "general")
    
    # Get available doctors
    query = select(Doctor).filter(
        Doctor.hospital_id == hospital_id,
        Doctor.is_available == True
    )
    result = await db.execute(query)
    doctors = result.scalars().all()
    
    occupancy = ((hospital.total_icu_beds - available_icu + 
                 hospital.total_general_beds - available_general) / 
                (hospital.total_icu_beds + hospital.total_general_beds)) * 100
    
    return HospitalResourceStatus(
        hospital_id=hospital.id,
        hospital_name=hospital.name,
        icu_beds_available=available_icu,
        icu_beds_total=hospital.total_icu_beds,
        general_beds_available=available_general,
        general_beds_total=hospital.total_general_beds,
        doctors_available=len(doctors),
        doctors_total=len(doctors),  # Should count all doctors
        ventilators_available=hospital.available_ventilators,
        ventilators_total=hospital.available_ventilators,
        occupancy_percentage=occupancy
    )


@router.patch("/{hospital_id}", response_model=HospitalResponse)
async def update_hospital(
    hospital_id: int,
    update: HospitalUpdate,
    db: AsyncSession = Depends(get_db)
):
    """Update hospital"""
    query = select(Hospital).filter(Hospital.id == hospital_id)
    result = await db.execute(query)
    hospital = result.scalar_one_or_none()
    
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found")
    
    if update.name:
        hospital.name = update.name
    
    if update.total_icu_beds:
        hospital.total_icu_beds = update.total_icu_beds
    
    if update.total_general_beds:
        hospital.total_general_beds = update.total_general_beds
    
    if update.available_ventilators:
        hospital.available_ventilators = update.available_ventilators
    
    if update.emergency_capacity:
        hospital.emergency_capacity = update.emergency_capacity
    
    await db.commit()
    await db.refresh(hospital)
    
    return hospital
