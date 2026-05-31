"""Services for emergency management and resource allocation"""

from typing import List, Dict, Optional, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from datetime import datetime

from app.models import (
    Emergency, Ambulance, Hospital, Doctor, Bed,
    EmergencyStatus, AmbulanceStatus, EmergencyType
)
from app.algorithms import (
    RouteOptimizer, Node, HospitalResourceAllocation,
    EmergencyPriorityQueue
)


class EmergencyService:
    """Service for managing emergency requests and resource allocation"""

    def __init__(self, db_session: AsyncSession):
        self.db = db_session
        self.priority_queue = EmergencyPriorityQueue()

    async def create_emergency(self, patient_name: str, age: int,
                              emergency_type: str, severity: str,
                              incident_lat: float, incident_lon: float,
                              address: str, medical_history: str = None,
                              allergies: str = None, medications: str = None) -> Emergency:
        """Create new emergency request"""
        
        emergency = Emergency(
            patient_id=f"P-{datetime.now().timestamp()}",
            patient_name=patient_name,
            age=age,
            emergency_type=emergency_type,
            severity=severity,
            status=EmergencyStatus.WAITING,
            incident_latitude=incident_lat,
            incident_longitude=incident_lon,
            address=address,
            medical_history=medical_history,
            allergies=allergies,
            current_medications=medications,
            created_at=datetime.now()
        )
        
        self.db.add(emergency)
        await self.db.commit()
        await self.db.refresh(emergency)
        
        return emergency

    async def get_available_ambulances(self) -> List[Ambulance]:
        """Get all available ambulances"""
        query = select(Ambulance).filter(
            Ambulance.status == AmbulanceStatus.AVAILABLE
        )
        result = await self.db.execute(query)
        return result.scalars().all()

    async def get_available_hospitals(self, incident_lat: float, incident_lon: float) -> List[Dict]:
        """Return enriched hospital dicts required by the new allocation algorithm.
        
        Each dict contains:
            - id, name, lat, lon
            - available_icu_beds / available_general_beds (real‑time)
            - doctors_by_specialty : { specialty → count }
        """
        # ---- fetch hospitals ----
        query = select(Hospital)
        result = await self.db.execute(query)
        hospitals = result.scalars().all()

        enriched = []
        for h in hospitals:
            # ---- available beds per type ----
            icu_q = select(Bed).filter(
                Bed.hospital_id == h.id,
                Bed.is_available == True,
                Bed.bed_type == "icu",
            )
            gen_q = select(Bed).filter(
                Bed.hospital_id == h.id,
                Bed.is_available == True,
                Bed.bed_type == "general",
            )
            icu_res = await self.db.execute(icu_q)
            gen_res = await self.db.execute(gen_q)
            icu_available = len(icu_res.scalars().all())
            gen_available = len(gen_res.scalars().all())

            # ---- doctors per specialty ----
            doc_q = select(Doctor).filter(
                Doctor.hospital_id == h.id,
                Doctor.is_available == True,
            )
            doc_res = await self.db.execute(doc_q)
            doctors = doc_res.scalars().all()
            doctors_by_specialty: Dict[str, int] = {}
            for d in doctors:
                doctors_by_specialty[d.specialty] = doctors_by_specialty.get(d.specialty, 0) + 1

            enriched.append(
                {
                    "id": h.id,
                    "name": h.name,
                    "lat": h.latitude,
                    "lon": h.longitude,
                    "available_icu_beds": icu_available,
                    "available_general_beds": gen_available,
                    "doctors_by_specialty": doctors_by_specialty,
                }
            )

        return enriched

    async def get_available_doctors(self, specialty: str = None) -> List[Doctor]:
        """Get available doctors"""
        query = select(Doctor).filter(Doctor.is_available == True)
        
        if specialty:
            query = query.filter(Doctor.specialty == specialty)
        
        result = await self.db.execute(query)
        return result.scalars().all()

    async def get_available_beds(self, hospital_id: int = None,
                                 bed_type: str = None) -> List[Bed]:
        """Get available beds"""
        query = select(Bed).filter(Bed.is_available == True)
        
        if hospital_id:
            query = query.filter(Bed.hospital_id == hospital_id)
        
        if bed_type:
            query = query.filter(Bed.bed_type == bed_type)
        
        result = await self.db.execute(query)
        return result.scalars().all()

    async def allocate_resources(self, emergency: Emergency) -> Dict:
        """
        Allocate ambulance, hospital, doctor, and bed for an emergency
        
        Returns resource allocation results
        """
        # ---- Pull enriched data for the allocation engine ----
        ambulances = await self.get_available_ambulances()
        doctors = await self.get_available_doctors()          # list of Doctor objects
        beds = await self.get_available_beds()                # list of Bed objects (any type)
        hospitals = await self.get_available_hospitals(
            emergency.incident_latitude, emergency.incident_longitude
        )
        
        if not ambulances or not hospitals or not doctors or not beds:
            return {"status": "failed", "reason": "Insufficient resources"}
        
        # Allocate ambulance
        ambulance_id = HospitalResourceAllocation.allocate_ambulance(
            emergency.id,
            [{"id": a.id, "latitude": a.current_latitude, "longitude": a.current_longitude}
             for a in ambulances],
            emergency.incident_latitude,
            emergency.incident_longitude
        )
        
        # ----- Determine required doctor specialty for this emergency -----
        specialty_map = {
            "cardiac": "cardiology",
            "stroke": "neurology",
            "trauma": "trauma",
            "respiratory": "general",
            "burn": "trauma",
        }
        required_specialty = specialty_map.get(emergency.emergency_type, "general")

        # Allocate hospital
        hospital_id = HospitalResourceAllocation.allocate_hospital(
            emergency.id,
            emergency.severity,
            emergency.incident_latitude,
            emergency.incident_longitude,
            required_specialty,
            hospitals,
        )
        
        # Filter doctors and beds to ONLY those at the chosen hospital
        hospital_doctors = [d for d in doctors if d.hospital_id == hospital_id]
        hospital_beds = [b for b in beds if b.hospital_id == hospital_id]
        
        doctor_id = HospitalResourceAllocation.allocate_doctor(
            emergency.severity,
            required_specialty,
            [{"id": d.id, "specialty": d.specialty, "current_patients": d.current_patients}
             for d in hospital_doctors]
        )
        
        # Allocate bed
        bed_id = HospitalResourceAllocation.allocate_bed(
            "icu" if emergency.severity == "critical" else "general",
            [{"id": b.id, "bed_type": b.bed_type} for b in hospital_beds]
        )
        
        # Calculate route
        ambulance = next((a for a in ambulances if a.id == ambulance_id), None)
        hospital = next((h for h in hospitals if h["id"] == hospital_id), None)
        
        distance = 0.0
        duration = 0
        if ambulance and hospital:
            optimizer = RouteOptimizer([
                Node(1, ambulance.current_latitude, ambulance.current_longitude),
                Node(2, hospital["lat"], hospital["lon"])
            ])
            route = optimizer.find_optimal_route(
                ambulance.current_latitude, ambulance.current_longitude,
                hospital["lat"], hospital["lon"]
            )
            distance = route["distance"]
            duration = route["duration"]
        
        # Update emergency with assignments
        emergency.ambulance_id = ambulance_id
        emergency.hospital_id = hospital_id
        emergency.doctor_id = doctor_id
        emergency.bed_id = bed_id
        emergency.status = EmergencyStatus.ASSIGNED
        emergency.route_distance = distance
        emergency.route_duration = duration
        emergency.ambulance_assigned_at = datetime.now()
        
        await self.db.commit()
        await self.db.refresh(emergency)
        
        return {
            "status": "success",
            "ambulance_id": ambulance_id,
            "hospital_id": hospital_id,
            "doctor_id": doctor_id,
            "bed_id": bed_id,
            "distance": distance,
            "duration": duration
        }

    async def update_emergency_status(self, emergency_id: int, status: str) -> Emergency:
        """Update emergency status"""
        query = select(Emergency).filter(Emergency.id == emergency_id)
        result = await self.db.execute(query)
        emergency = result.scalar_one()
        
        emergency.status = status
        if status == EmergencyStatus.EN_ROUTE:
            emergency.picked_up_at = datetime.now()
        elif status == EmergencyStatus.AT_HOSPITAL:
            emergency.arrived_hospital_at = datetime.now()
        
        await self.db.commit()
        await self.db.refresh(emergency)
        
        return emergency

    async def get_emergency_queue(self) -> List[Emergency]:
        """Get emergencies sorted by priority"""
        query = select(Emergency).filter(
            Emergency.status != EmergencyStatus.COMPLETED
        ).order_by(Emergency.created_at)
        
        result = await self.db.execute(query)
        emergencies = result.scalars().all()
        
        # Sort by severity
        severity_order = {"critical": 4, "high": 3, "medium": 2, "low": 1}
        return sorted(emergencies, 
                     key=lambda e: (-severity_order.get(e.severity, 0), e.created_at))
