"""Bed management API endpoints"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.database.connection import get_db
from app.schemas import BedResponse, BedCreate
from app.models import Bed

router = APIRouter()


@router.post("/", response_model=BedResponse, status_code=status.HTTP_201_CREATED)
async def create_bed(
    bed: BedCreate,
    db: AsyncSession = Depends(get_db)
):
    """Create new bed"""
    new_bed = Bed(
        hospital_id=bed.hospital_id,
        bed_number=bed.bed_number,
        bed_type=bed.bed_type
    )
    
    db.add(new_bed)
    await db.commit()
    await db.refresh(new_bed)
    
    return new_bed


@router.get("/{bed_id}", response_model=BedResponse)
async def get_bed(
    bed_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get bed by ID"""
    query = select(Bed).filter(Bed.id == bed_id)
    result = await db.execute(query)
    bed = result.scalar_one_or_none()
    
    if not bed:
        raise HTTPException(status_code=404, detail="Bed not found")
    
    return bed


@router.get("/", response_model=List[BedResponse])
async def list_beds(
    db: AsyncSession = Depends(get_db),
    hospital_id: int = None,
    available_only: bool = False,
    bed_type: str = None
):
    """List beds"""
    query = select(Bed)
    
    if hospital_id:
        query = query.filter(Bed.hospital_id == hospital_id)
    
    if available_only:
        query = query.filter(Bed.is_available == True)
    
    if bed_type:
        query = query.filter(Bed.bed_type == bed_type)
    
    result = await db.execute(query)
    return result.scalars().all()


@router.patch("/{bed_id}/assign")
async def assign_bed(
    bed_id: int,
    patient_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Assign bed to patient"""
    query = select(Bed).filter(Bed.id == bed_id)
    result = await db.execute(query)
    bed = result.scalar_one_or_none()
    
    if not bed:
        raise HTTPException(status_code=404, detail="Bed not found")
    
    if not bed.is_available:
        raise HTTPException(status_code=409, detail="Bed not available")
    
    bed.patient_id = patient_id
    bed.is_available = False
    
    await db.commit()
    await db.refresh(bed)
    
    return {"status": "success", "bed_id": bed.id, "patient_id": patient_id}


@router.patch("/{bed_id}/release")
async def release_bed(
    bed_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Release bed from patient"""
    query = select(Bed).filter(Bed.id == bed_id)
    result = await db.execute(query)
    bed = result.scalar_one_or_none()
    
    if not bed:
        raise HTTPException(status_code=404, detail="Bed not found")
    
    bed.patient_id = None
    bed.is_available = True
    
    await db.commit()
    await db.refresh(bed)
    
    return {"status": "success", "bed_id": bed.id}
