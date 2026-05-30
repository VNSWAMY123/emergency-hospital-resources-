"""Doctor management API endpoints"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.database.connection import get_db
from app.schemas import DoctorResponse, DoctorCreate, DoctorUpdate
from app.models import Doctor

router = APIRouter()


@router.post("/", response_model=DoctorResponse, status_code=status.HTTP_201_CREATED)
async def create_doctor(
    doctor: DoctorCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create new doctor"""
    new_doctor = Doctor(
        name=doctor.name,
        specialty=doctor.specialty,
        hospital_id=doctor.hospital_id,
        max_patients=doctor.max_patients,
        shift_start=doctor.shift_start,
        shift_end=doctor.shift_end
    )
    
    db.add(new_doctor)
    await db.commit()
    await db.refresh(new_doctor)
    
    return new_doctor


@router.get("/{doctor_id}", response_model=DoctorResponse)
async def get_doctor(
    doctor_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get doctor by ID"""
    query = select(Doctor).filter(Doctor.id == doctor_id)
    result = await db.execute(query)
    doctor = result.scalar_one_or_none()
    
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    
    return doctor


@router.get("/", response_model=List[DoctorResponse])
async def list_doctors(
    db: AsyncSession = Depends(get_db),
    hospital_id: int = None,
    specialty: str = None,
    available_only: bool = False
):
    """List all doctors"""
    query = select(Doctor)
    
    if hospital_id:
        query = query.filter(Doctor.hospital_id == hospital_id)
    
    if specialty:
        query = query.filter(Doctor.specialty == specialty)
    
    if available_only:
        query = query.filter(Doctor.is_available == True)
    
    result = await db.execute(query)
    return result.scalars().all()


@router.patch("/{doctor_id}", response_model=DoctorResponse)
async def update_doctor(
    doctor_id: int,
    update: DoctorUpdate,
    db: AsyncSession = Depends(get_db)
):
    """Update doctor"""
    query = select(Doctor).filter(Doctor.id == doctor_id)
    result = await db.execute(query)
    doctor = result.scalar_one_or_none()
    
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    
    if update.is_available is not None:
        doctor.is_available = update.is_available
    
    if update.current_patients is not None:
        doctor.current_patients = update.current_patients
    
    await db.commit()
    await db.refresh(doctor)
    
    return doctor
