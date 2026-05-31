"""Pydantic schemas for request/response validation"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class EmergencySeverity(str, Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class EmergencyStatus(str, Enum):
    WAITING = "waiting"
    ASSIGNED = "assigned"
    EN_ROUTE = "en_route"
    AT_HOSPITAL = "at_hospital"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class EmergencyType(str, Enum):
    CARDIAC = "cardiac"
    TRAUMA = "trauma"
    STROKE = "stroke"
    RESPIRATORY = "respiratory"
    DIABETIC = "diabetic"
    POISONING = "poisoning"
    BURN = "burn"
    OTHER = "other"


class DoctorSpecialty(str, Enum):
    CARDIOLOGY = "cardiology"
    NEUROLOGY = "neurology"
    TRAUMA = "trauma"
    EMERGENCY = "emergency"
    GENERAL = "general"
    ICU = "icu"
    PEDIATRIC = "pediatric"


# Hospital Schemas
class HospitalBase(BaseModel):
    name: str
    address: str
    latitude: float
    longitude: float
    total_icu_beds: int = 20
    total_general_beds: int = 100
    available_ventilators: int = 10
    phone: str
    emergency_capacity: int = 50


class HospitalCreate(HospitalBase):
    pass


class HospitalUpdate(BaseModel):
    name: Optional[str] = None
    total_icu_beds: Optional[int] = None
    total_general_beds: Optional[int] = None
    available_ventilators: Optional[int] = None
    emergency_capacity: Optional[int] = None


class HospitalResponse(HospitalBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Ambulance Schemas
class AmbulanceBase(BaseModel):
    registration_number: str
    current_latitude: float
    current_longitude: float
    fuel_level: float = 100.0


class AmbulanceCreate(AmbulanceBase):
    pass


class AmbulanceUpdate(BaseModel):
    current_latitude: Optional[float] = None
    current_longitude: Optional[float] = None
    fuel_level: Optional[float] = None


class AmbulanceResponse(AmbulanceBase):
    id: int
    status: str
    paramedics_available: int
    equipment: dict
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Emergency/Patient Schemas
class EmergencyBase(BaseModel):
    patient_name: str
    age: int
    emergency_type: EmergencyType = EmergencyType.OTHER
    severity: EmergencySeverity = EmergencySeverity.MEDIUM
    incident_latitude: float
    incident_longitude: float
    address: str
    medical_history: Optional[str] = None
    allergies: Optional[str] = None
    current_medications: Optional[str] = None


class EmergencyCreate(EmergencyBase):
    pass


class EmergencyUpdate(BaseModel):
    severity: Optional[EmergencySeverity] = None
    status: Optional[EmergencyStatus] = None
    medical_history: Optional[str] = None


class EmergencyResponse(EmergencyBase):
    id: int
    patient_id: str
    status: EmergencyStatus
    ambulance_id: Optional[int] = None
    hospital_id: Optional[int] = None
    doctor_id: Optional[int] = None
    bed_id: Optional[int] = None
    route_distance: Optional[float] = None
    route_duration: Optional[int] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Doctor Schemas
class DoctorBase(BaseModel):
    name: str
    specialty: DoctorSpecialty = DoctorSpecialty.GENERAL
    hospital_id: int
    max_patients: int = 5
    shift_start: str = "09:00"
    shift_end: str = "17:00"


class DoctorCreate(DoctorBase):
    pass


class DoctorUpdate(BaseModel):
    is_available: Optional[bool] = None
    current_patients: Optional[int] = None


class DoctorResponse(DoctorBase):
    id: int
    is_available: bool
    current_patients: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Bed Schemas
class BedBase(BaseModel):
    bed_number: str
    bed_type: str = "general"
    hospital_id: int


class BedCreate(BedBase):
    pass


class BedResponse(BedBase):
    id: int
    is_available: bool
    patient_id: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Dashboard Response Schemas
class DashboardStats(BaseModel):
    total_hospitals: int
    active_ambulances: int
    available_icu_beds: int
    available_doctors: int
    active_emergencies: int
    patients_treated_today: int


class HospitalResourceStatus(BaseModel):
    hospital_id: int
    hospital_name: str
    icu_beds_available: int
    icu_beds_total: int
    general_beds_available: int
    general_beds_total: int
    doctors_available: int
    doctors_total: int
    ventilators_available: int
    ventilators_total: int
    occupancy_percentage: float


class ResourceAllocationResult(BaseModel):
    patient_id: str
    ambulance_id: int
    hospital_id: int
    doctor_id: int
    bed_id: int
    estimated_travel_time: int  # seconds
    distance: float  # meters


class DisasterScenarioStats(BaseModel):
    total_patients: int
    patients_by_hospital: dict
    resource_utilization: dict
    hospital_overload_warnings: List[str]
