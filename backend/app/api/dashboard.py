"""Dashboard analytics API endpoints"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func
from datetime import datetime, timedelta
from typing import List

from app.database.connection import get_db
from app.schemas import DashboardStats, HospitalResourceStatus, DisasterScenarioStats
from app.models import (
    Emergency, Ambulance, Hospital, Doctor, Bed,
    AmbulanceStatus, EmergencyStatus
)
from app.algorithms import DisasterFlowOptimizer
from app.services.sample_data import generate_disaster_scenario

router = APIRouter()


@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats(db: AsyncSession = Depends(get_db)):
    """Get real-time dashboard statistics"""
    
    # Total hospitals
    result = await db.execute(select(func.count(Hospital.id)))
    total_hospitals = result.scalar() or 0
    
    # Active ambulances
    result = await db.execute(select(func.count(Ambulance.id)).filter(
        Ambulance.status == AmbulanceStatus.AVAILABLE
    ))
    active_ambulances = result.scalar() or 0
    
    # Available ICU beds
    result = await db.execute(select(func.count(Bed.id)).filter(
        and_(Bed.bed_type == "icu", Bed.is_available == True)
    ))
    available_icu_beds = result.scalar() or 0
    
    # Available doctors
    result = await db.execute(select(func.count(Doctor.id)).filter(
        Doctor.is_available == True
    ))
    available_doctors = result.scalar() or 0
    
    # Active emergencies
    result = await db.execute(select(func.count(Emergency.id)).filter(
        Emergency.status != EmergencyStatus.COMPLETED
    ))
    active_emergencies = result.scalar() or 0
    
    # Patients treated today
    today = datetime.now().date()
    result = await db.execute(select(func.count(Emergency.id)).filter(
        and_(
            Emergency.status == EmergencyStatus.COMPLETED,
            func.date(Emergency.arrived_hospital_at) == today
        )
    ))
    patients_treated_today = result.scalar() or 0
    
    return DashboardStats(
        total_hospitals=total_hospitals,
        active_ambulances=active_ambulances,
        available_icu_beds=available_icu_beds,
        available_doctors=available_doctors,
        active_emergencies=active_emergencies,
        patients_treated_today=patients_treated_today
    )


@router.get("/hospital-resources", response_model=List[HospitalResourceStatus])
async def get_all_hospital_resources(db: AsyncSession = Depends(get_db)):
    """Get resource status for all hospitals"""
    
    # Get all hospitals
    result = await db.execute(select(Hospital))
    hospitals = result.scalars().all()
    
    resources_list = []
    
    for hospital in hospitals:
        # Get available beds
        result = await db.execute(select(Bed).filter(
            and_(Bed.hospital_id == hospital.id, Bed.is_available == True)
        ))
        beds = result.scalars().all()
        available_icu = sum(1 for b in beds if b.bed_type == "icu")
        available_general = sum(1 for b in beds if b.bed_type == "general")
        
        # Get available doctors
        result = await db.execute(select(Doctor).filter(
            Doctor.hospital_id == hospital.id
        ))
        all_doctors = result.scalars().all()
        
        result = await db.execute(select(Doctor).filter(
            and_(Doctor.hospital_id == hospital.id, Doctor.is_available == True)
        ))
        available_docs = result.scalars().all()
        
        occupancy = ((hospital.total_icu_beds - available_icu + 
                     hospital.total_general_beds - available_general) / 
                    (hospital.total_icu_beds + hospital.total_general_beds)) * 100
        
        resources_list.append(HospitalResourceStatus(
            hospital_id=hospital.id,
            hospital_name=hospital.name,
            icu_beds_available=available_icu,
            icu_beds_total=hospital.total_icu_beds,
            general_beds_available=available_general,
            general_beds_total=hospital.total_general_beds,
            doctors_available=len(available_docs),
            doctors_total=len(all_doctors),
            ventilators_available=hospital.available_ventilators,
            ventilators_total=hospital.available_ventilators,
            occupancy_percentage=occupancy
        ))
    
    return resources_list


@router.post("/disaster-scenario")
async def trigger_disaster_scenario(
    num_patients: int = 100,
    db: AsyncSession = Depends(get_db)
):
    """Trigger disaster scenario simulation"""
    
    # Get all hospitals
    result = await db.execute(select(Hospital))
    hospitals = result.scalars().all()
    
    # Generate disaster patients
    disaster_patients = generate_disaster_scenario(num_patients)
    
    # Get hospital capacity info
    hospital_data = [
        {
            "id": h.id,
            "name": h.name,
            "emergency_capacity": h.emergency_capacity,
            "lat": h.latitude,
            "lon": h.longitude
        }
        for h in hospitals
    ]
    
    # Use min-cost max-flow to distribute patients optimally
    distribution = DisasterFlowOptimizer.distribute_patients(disaster_patients, hospital_data)
    
    # Store patients in database
    for patient_data in disaster_patients:
        emergency = Emergency(
            patient_id=patient_data["patient_id"],
            patient_name=patient_data["patient_name"],
            age=patient_data["age"],
            emergency_type=patient_data["emergency_type"],
            severity=patient_data["severity"],
            status=EmergencyStatus.WAITING,
            incident_latitude=patient_data["incident_latitude"],
            incident_longitude=patient_data["incident_longitude"],
            address=patient_data["address"],
            medical_history=patient_data["medical_history"],
            allergies=patient_data["allergies"],
            current_medications=patient_data["current_medications"],
            created_at=datetime.now()
        )
        db.add(emergency)
    
    await db.commit()
    
    return {
        "status": "disaster_scenario_activated",
        "total_patients": num_patients,
        "distribution": distribution,
        "message": f"{num_patients} patients generated and distributed across hospitals"
    }


@router.get("/analytics/emergencies-per-day")
async def get_emergencies_per_day(
    days: int = 7,
    db: AsyncSession = Depends(get_db)
):
    """Get emergency requests per day for last N days"""
    
    data = []
    for day_offset in range(days, 0, -1):
        date = (datetime.now() - timedelta(days=day_offset)).date()
        
        result = await db.execute(select(func.count(Emergency.id)).filter(
            func.date(Emergency.created_at) == date
        ))
        count = result.scalar() or 0
        
        data.append({"date": str(date), "count": count})
    
    return data


@router.get("/analytics/response-times")
async def get_response_times(db: AsyncSession = Depends(get_db)):
    """Get average response times"""
    
    # Get completed emergencies with timing info
    result = await db.execute(select(Emergency).filter(
        and_(
            Emergency.status == EmergencyStatus.COMPLETED,
            Emergency.ambulance_assigned_at.isnot(None),
            Emergency.arrived_hospital_at.isnot(None)
        )
    ))
    emergencies = result.scalars().all()
    
    if not emergencies:
        return {"average_response_time": 0, "min_response_time": 0, "max_response_time": 0}
    
    response_times = [
        (e.arrived_hospital_at - e.ambulance_assigned_at).total_seconds() / 60
        for e in emergencies
    ]
    
    return {
        "average_response_time": sum(response_times) / len(response_times),
        "min_response_time": min(response_times),
        "max_response_time": max(response_times),
        "total_emergencies": len(emergencies)
    }


@router.get("/analytics/ambulance-utilization")
async def get_ambulance_utilization(db: AsyncSession = Depends(get_db)):
    """Get ambulance utilization metrics"""
    
    result = await db.execute(select(Ambulance))
    ambulances = result.scalars().all()
    
    available = sum(1 for a in ambulances if a.status == AmbulanceStatus.AVAILABLE)
    
    return {
        "total_ambulances": len(ambulances),
        "available_ambulances": available,
        "in_use_ambulances": len(ambulances) - available,
        "utilization_percentage": ((len(ambulances) - available) / len(ambulances) * 100) if ambulances else 0
    }
