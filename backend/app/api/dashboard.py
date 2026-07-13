"""Dashboard analytics API endpoints"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func
from datetime import datetime, timedelta
from typing import List, Optional

from app.database.connection import get_db
from app.schemas import DashboardStats, HospitalResourceStatus, DisasterScenarioStats
from app.models import (
    Emergency, Ambulance, Hospital, Doctor, Bed,
    AmbulanceStatus, EmergencyStatus
)
from app.algorithms import DisasterFlowOptimizer
from app.services.sample_data import HOSPITALS, generate_disaster_scenario

router = APIRouter()

# In-memory fallback so the dashboard can display emergencies in demo mode.
LAST_DISASTER_EMERGENCIES = []


def _to_emergency_record(patient: dict, emergency_id: int) -> dict:
    """Convert generated patient data into an EmergencyResponse-shaped record."""
    return {
        "id": emergency_id,
        "patient_id": patient.get("patient_id", f"DEMO-{emergency_id}"),
        "patient_name": patient.get("patient_name", "Unknown"),
        "age": patient.get("age", 0),
        "emergency_type": patient.get("emergency_type", "other"),
        "severity": patient.get("severity", "low"),
        "status": patient.get("status", "waiting"),
        "incident_latitude": patient.get("incident_latitude", 0.0),
        "incident_longitude": patient.get("incident_longitude", 0.0),
        "address": patient.get("address", "Unknown"),
        "medical_history": patient.get("medical_history"),
        "allergies": patient.get("allergies"),
        "current_medications": patient.get("current_medications"),
        "ambulance_id": None,
        "hospital_id": None,
        "doctor_id": None,
        "bed_id": None,
        "route_distance": None,
        "route_duration": None,
        "created_at": datetime.now(),
        "updated_at": None,
    }


def _cache_disaster_emergencies(patients: list[dict]) -> None:
    """Cache the latest generated disaster emergencies in response shape."""
    global LAST_DISASTER_EMERGENCIES
    LAST_DISASTER_EMERGENCIES = [
        _to_emergency_record(patient, index + 1)
        for index, patient in enumerate(patients)
    ]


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
    db: Optional[AsyncSession] = Depends(get_db)
):
    """Trigger disaster scenario simulation"""

    hospitals = []
    db_available = db is not None

    # Get all hospitals if the database is available; otherwise fall back to demo data.
    if db_available:
        try:
            result = await db.execute(select(Hospital))
            hospitals = result.scalars().all()
        except Exception as exc:
            print(f"Warning: Could not load hospitals from database: {exc}")
            db_available = False

    if not hospitals:
        hospitals = HOSPITALS

    def _hospital_value(hospital, key: str, default=None):
        if isinstance(hospital, dict):
            return hospital.get(key, default)
        return getattr(hospital, key, default)

    hospital_data = [
        {
            "id": _hospital_value(hospital, "id") or index + 1,
            "name": _hospital_value(hospital, "name"),
            "emergency_capacity": _hospital_value(hospital, "emergency_capacity"),
            "lat": _hospital_value(hospital, "latitude"),
            "lon": _hospital_value(hospital, "longitude"),
            "available_icu_beds": _hospital_value(hospital, "available_icu_beds", _hospital_value(hospital, "total_icu_beds", 0)),
            "available_general_beds": _hospital_value(hospital, "available_general_beds", _hospital_value(hospital, "total_general_beds", 0)),
            "available_ventilators": _hospital_value(hospital, "available_ventilators", 0),
            "doctors_by_specialty": _hospital_value(hospital, "doctors_by_specialty", {}),
        }
        for index, hospital in enumerate(hospitals)
    ]
    
    # Generate disaster patients
    disaster_patients = generate_disaster_scenario(num_patients)
    _cache_disaster_emergencies(disaster_patients)
    
    # Use min-cost max-flow to distribute patients optimally
    distribution = DisasterFlowOptimizer.distribute_patients(disaster_patients, hospital_data)
    
    # Store patients in database
    if db_available:
        try:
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
        except Exception as exc:
            print(f"Warning: Could not persist disaster scenario to database: {exc}")
            db_available = False
    
    return {
        "status": "disaster_scenario_activated",
        "total_patients": num_patients,
        "distribution": distribution,
        "message": f"{num_patients} patients generated and distributed across hospitals",
        "demo_mode": not db_available
    }


def get_last_disaster_emergencies():
    """Return the latest disaster patients generated in demo mode."""
    return LAST_DISASTER_EMERGENCIES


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
