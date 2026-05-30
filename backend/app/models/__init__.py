"""Database models for Hospital Resource System"""

from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Enum, Text, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import datetime
import enum

from app.database.connection import Base


class EmergencySeverity(str, enum.Enum):
    """Emergency severity levels"""
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class EmergencyStatus(str, enum.Enum):
    """Emergency status"""
    WAITING = "waiting"
    ASSIGNED = "assigned"
    EN_ROUTE = "en_route"
    AT_HOSPITAL = "at_hospital"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class EmergencyType(str, enum.Enum):
    """Types of emergencies"""
    CARDIAC = "cardiac"
    TRAUMA = "trauma"
    STROKE = "stroke"
    RESPIRATORY = "respiratory"
    DIABETIC = "diabetic"
    POISONING = "poisoning"
    BURN = "burn"
    OTHER = "other"


class DoctorSpecialty(str, enum.Enum):
    """Doctor specialties"""
    CARDIOLOGY = "cardiology"
    NEUROLOGY = "neurology"
    TRAUMA = "trauma"
    EMERGENCY = "emergency"
    GENERAL = "general"
    ICU = "icu"
    PEDIATRIC = "pediatric"


class AmbulanceStatus(str, enum.Enum):
    """Ambulance status"""
    AVAILABLE = "available"
    EN_ROUTE = "en_route"
    AT_HOSPITAL = "at_hospital"
    MAINTENANCE = "maintenance"
    OUT_OF_SERVICE = "out_of_service"


# Models

class Hospital(Base):
    """Hospital model"""
    __tablename__ = "hospitals"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    address = Column(String)
    latitude = Column(Float)
    longitude = Column(Float)
    total_icu_beds = Column(Integer, default=20)
    total_general_beds = Column(Integer, default=100)
    available_ventilators = Column(Integer, default=10)
    phone = Column(String)
    emergency_capacity = Column(Integer, default=50)  # Max emergency patients
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    beds = relationship("Bed", back_populates="hospital")
    doctors = relationship("Doctor", back_populates="hospital")
    emergencies = relationship("Emergency", back_populates="hospital")


class Ambulance(Base):
    """Ambulance model"""
    __tablename__ = "ambulances"

    id = Column(Integer, primary_key=True, index=True)
    registration_number = Column(String, unique=True, index=True)
    status = Column(Enum(AmbulanceStatus), default=AmbulanceStatus.AVAILABLE)
    current_latitude = Column(Float)
    current_longitude = Column(Float)
    fuel_level = Column(Float, default=100.0)  # Percentage
    equipment = Column(JSON, default={"oxygen": True, "defibrillator": True, "stretcher": 2})
    paramedics_available = Column(Integer, default=2)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    emergencies = relationship("Emergency", back_populates="ambulance")


class Emergency(Base):
    """Emergency/Patient model"""
    __tablename__ = "emergencies"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(String, unique=True, index=True)
    patient_name = Column(String)
    age = Column(Integer)
    emergency_type = Column(Enum(EmergencyType), default=EmergencyType.OTHER)
    severity = Column(Enum(EmergencySeverity), default=EmergencySeverity.MEDIUM)
    status = Column(Enum(EmergencyStatus), default=EmergencyStatus.WAITING)
    
    # Location
    incident_latitude = Column(Float)
    incident_longitude = Column(Float)
    address = Column(String)
    
    # Medical info
    medical_history = Column(Text)
    allergies = Column(Text)
    current_medications = Column(Text)
    
    # Assignments
    ambulance_id = Column(Integer, ForeignKey("ambulances.id"), nullable=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"), nullable=True)
    doctor_id = Column(Integer, ForeignKey("doctors.id"), nullable=True)
    bed_id = Column(Integer, ForeignKey("beds.id"), nullable=True)
    
    # Timeline
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    ambulance_assigned_at = Column(DateTime(timezone=True), nullable=True)
    picked_up_at = Column(DateTime(timezone=True), nullable=True)
    arrived_hospital_at = Column(DateTime(timezone=True), nullable=True)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Route info
    route_distance = Column(Float, nullable=True)  # meters
    route_duration = Column(Integer, nullable=True)  # seconds
    route_polyline = Column(Text, nullable=True)  # Encoded polyline

    # Relationships
    ambulance = relationship("Ambulance", back_populates="emergencies")
    hospital = relationship("Hospital", back_populates="emergencies")
    doctor = relationship("Doctor", back_populates="emergencies")
    bed = relationship("Bed", back_populates="emergencies")


class Doctor(Base):
    """Doctor model"""
    __tablename__ = "doctors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    specialty = Column(Enum(DoctorSpecialty), default=DoctorSpecialty.GENERAL)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"))
    is_available = Column(Boolean, default=True)
    current_patients = Column(Integer, default=0)
    max_patients = Column(Integer, default=5)
    shift_start = Column(String, default="09:00")  # 24-hour format
    shift_end = Column(String, default="17:00")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    hospital = relationship("Hospital", back_populates="doctors")
    emergencies = relationship("Emergency", back_populates="doctor")


class Bed(Base):
    """Hospital Bed model"""
    __tablename__ = "beds"

    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"))
    bed_number = Column(String)
    bed_type = Column(String, default="general")  # "general", "icu", "isolation"
    is_available = Column(Boolean, default=True)
    patient_id = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    hospital = relationship("Hospital", back_populates="beds")
    emergencies = relationship("Emergency", back_populates="bed")


class Route(Base):
    """Saved routes for reference"""
    __tablename__ = "routes"

    id = Column(Integer, primary_key=True, index=True)
    emergency_id = Column(String, index=True)
    from_latitude = Column(Float)
    from_longitude = Column(Float)
    to_latitude = Column(Float)
    to_longitude = Column(Float)
    distance = Column(Float)  # meters
    duration = Column(Integer)  # seconds
    polyline = Column(Text)  # Encoded polyline
    created_at = Column(DateTime(timezone=True), server_default=func.now())
