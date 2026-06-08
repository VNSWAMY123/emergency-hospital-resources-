"""Sample data for seeding the database"""

import random
from datetime import datetime, timedelta
from typing import List, Dict

# Hospital data
HOSPITALS = [
    {
        "name": "Manipal Hospital, Whitefield",
        "address": "Whitefield, Bengaluru",
        "latitude": 12.9698,
        "longitude": 77.7500,
        "total_icu_beds": 45,
        "total_general_beds": 200,
        "available_ventilators": 30,
        "phone": "+91-80-555001",
        "emergency_capacity": 120,
    },
    {
        "name": "Nimhans (NIMHANS)",
        "address": "Hosur Road, Bengaluru",
        "latitude": 12.9399,
        "longitude": 77.5961,
        "total_icu_beds": 30,
        "total_general_beds": 150,
        "available_ventilators": 20,
        "phone": "+91-80-555002",
        "emergency_capacity": 80,
    },
    {
        "name": "Victoria Hospital (BMC)",
        "address": "K R Market, Bengaluru",
        "latitude": 12.9634,
        "longitude": 77.5702,
        "total_icu_beds": 60,
        "total_general_beds": 400,
        "available_ventilators": 40,
        "phone": "+91-80-555003",
        "emergency_capacity": 150,
    },
    {
        "name": "Fortis Hospital, Cunningham Rd",
        "address": "Cunningham Rd, Bengaluru",
        "latitude": 12.9884,
        "longitude": 77.5961,
        "total_icu_beds": 50,
        "total_general_beds": 180,
        "available_ventilators": 35,
        "phone": "+91-80-555004",
        "emergency_capacity": 100,
    },
    {
        "name": "Narayana Health City, Bommasandra",
        "address": "Bommasandra, Bengaluru",
        "latitude": 12.8300,
        "longitude": 77.6744,
        "total_icu_beds": 80,
        "total_general_beds": 500,
        "available_ventilators": 60,
        "phone": "+91-80-555005",
        "emergency_capacity": 200,
    },
]

# Ambulance data
AMBULANCES = [
    {"registration_number": "AMB-001", "current_latitude": 40.7128, "current_longitude": -74.0060, "fuel_level": 85},
    {"registration_number": "AMB-002", "current_latitude": 40.7589, "current_longitude": -73.9851, "fuel_level": 70},
    {"registration_number": "AMB-003", "current_latitude": 40.6892, "current_longitude": -74.0445, "fuel_level": 90},
    {"registration_number": "AMB-004", "current_latitude": 40.7505, "current_longitude": -74.0121, "fuel_level": 65},
    {"registration_number": "AMB-005", "current_latitude": 40.8088, "current_longitude": -73.9678, "fuel_level": 88},
    {"registration_number": "AMB-006", "current_latitude": 40.7300, "current_longitude": -74.0000, "fuel_level": 75},
    {"registration_number": "AMB-007", "current_latitude": 40.7400, "current_longitude": -73.9900, "fuel_level": 92},
    {"registration_number": "AMB-008", "current_latitude": 40.7200, "current_longitude": -74.0100, "fuel_level": 80},
    {"registration_number": "AMB-009", "current_latitude": 40.7600, "current_longitude": -73.9700, "fuel_level": 60},
    {"registration_number": "AMB-010", "current_latitude": 40.6800, "current_longitude": -74.0200, "fuel_level": 95},
]

# Doctor data
DOCTORS = [
    # Central Hospital Doctors
    {"name": "Dr. Sarah Anderson", "specialty": "cardiology", "hospital_id": 1, "shift_start": "08:00", "shift_end": "16:00"},
    {"name": "Dr. Michael Chen", "specialty": "trauma", "hospital_id": 1, "shift_start": "10:00", "shift_end": "18:00"},
    {"name": "Dr. Emily Roberts", "specialty": "emergency", "hospital_id": 1, "shift_start": "08:00", "shift_end": "20:00"},
    {"name": "Dr. James Wilson", "specialty": "neurology", "hospital_id": 1, "shift_start": "09:00", "shift_end": "17:00"},
    {"name": "Dr. Lisa Martinez", "specialty": "icu", "hospital_id": 1, "shift_start": "08:00", "shift_end": "16:00"},
    
    # Metropolitan Center Doctors
    {"name": "Dr. Robert Taylor", "specialty": "general", "hospital_id": 2, "shift_start": "08:00", "shift_end": "16:00"},
    {"name": "Dr. Jennifer Lee", "specialty": "cardiology", "hospital_id": 2, "shift_start": "10:00", "shift_end": "18:00"},
    {"name": "Dr. David Brown", "specialty": "trauma", "hospital_id": 2, "shift_start": "09:00", "shift_end": "17:00"},
    {"name": "Dr. Michelle Davis", "specialty": "emergency", "hospital_id": 2, "shift_start": "08:00", "shift_end": "20:00"},
    
    # Harbor View Doctors
    {"name": "Dr. William Johnson", "specialty": "trauma", "hospital_id": 3, "shift_start": "08:00", "shift_end": "16:00"},
    {"name": "Dr. Angela White", "specialty": "icu", "hospital_id": 3, "shift_start": "09:00", "shift_end": "17:00"},
    {"name": "Dr. Christopher Moore", "specialty": "emergency", "hospital_id": 3, "shift_start": "10:00", "shift_end": "18:00"},
    {"name": "Dr. Patricia Garcia", "specialty": "cardiology", "hospital_id": 3, "shift_start": "08:00", "shift_end": "16:00"},
    
    # Westside Hospital Doctors
    {"name": "Dr. Mark Rodriguez", "specialty": "emergency", "hospital_id": 4, "shift_start": "08:00", "shift_end": "20:00"},
    {"name": "Dr. Karen Thomas", "specialty": "general", "hospital_id": 4, "shift_start": "09:00", "shift_end": "17:00"},
    
    # Northeast Trauma Center Doctors
    {"name": "Dr. Steven Anderson", "specialty": "trauma", "hospital_id": 5, "shift_start": "08:00", "shift_end": "16:00"},
    {"name": "Dr. Rachel Green", "specialty": "neurology", "hospital_id": 5, "shift_start": "10:00", "shift_end": "18:00"},
    {"name": "Dr. Daniel Jackson", "specialty": "icu", "hospital_id": 5, "shift_start": "08:00", "shift_end": "16:00"},
    {"name": "Dr. Amanda Clark", "specialty": "emergency", "hospital_id": 5, "shift_start": "09:00", "shift_end": "21:00"},
]

# Emergency type names
EMERGENCY_TYPES = ["cardiac", "trauma", "stroke", "respiratory", "diabetic", "poisoning", "burn", "other"]
PATIENT_NAMES = [
    "John Smith", "Jane Doe", "Robert Johnson", "Maria Garcia", "David Lee",
    "Sarah Wilson", "Michael Brown", "Emily Martinez", "James Taylor", "Lisa Anderson",
    "William Clark", "Jessica White", "Richard Davis", "Michelle Rodriguez", "Charles Thomas",
    "Angela Jackson", "Matthew Harris", "Patricia Martin", "Mark Thompson", "Barbara Jones"
]


def generate_emergency_data(num_patients: int = 50) -> List[Dict]:
    """Generate sample emergency data"""
    emergencies = []
    base_lat = 40.7500
    base_lon = -74.0000
    
    for i in range(num_patients):
        lat_offset = random.uniform(-0.05, 0.05)
        lon_offset = random.uniform(-0.05, 0.05)
        
        emergency = {
            "patient_id": f"PATIENT-{1000 + i}",
            "patient_name": random.choice(PATIENT_NAMES),
            "age": random.randint(5, 95),
            "emergency_type": random.choice(EMERGENCY_TYPES),
            "severity": random.choice(["critical", "high", "medium", "low"]),
            "status": "waiting",
            "incident_latitude": base_lat + lat_offset,
            "incident_longitude": base_lon + lon_offset,
            "address": f"{random.randint(100, 999)} {random.choice(['Main', 'Oak', 'Elm', 'Maple', 'Pine'])} St",
            "medical_history": random.choice(["Diabetic", "Hypertension", "Asthma", "None", "Heart Disease"]),
            "allergies": random.choice(["Penicillin", "Aspirin", "Latex", "None", "Peanuts"]),
            "current_medications": random.choice(["Aspirin", "Metformin", "Lisinopril", "None", "Metoprolol"]),
        }
        emergencies.append(emergency)
    
    return emergencies


def generate_disaster_scenario(num_patients: int = 100) -> List[Dict]:
    """Generate mass casualty disaster scenario"""
    # Cluster patients around M. Chinnaswamy Stadium, Bengaluru
    disaster_lat = 12.9788
    disaster_lon = 77.5996
    
    emergencies = []
    
    for i in range(num_patients):
        # Patients clustered around disaster (smaller radius)
        lat_offset = random.uniform(-0.01, 0.01)
        lon_offset = random.uniform(-0.01, 0.01)
        
        import uuid
        emergency = {
            "patient_id": f"DISASTER-{uuid.uuid4().hex[:8]}",
            "patient_name": random.choice(PATIENT_NAMES),
            "age": random.randint(5, 95),
            "emergency_type": random.choice(["trauma", "burn", "respiratory"]),  # Disaster-related
            "severity": random.choice(["critical", "high", "critical", "high", "medium"]),  # More severe
            "status": "waiting",
            "incident_latitude": disaster_lat + lat_offset,
            "incident_longitude": disaster_lon + lon_offset,
            "address": "M. Chinnaswamy Stadium, Bengaluru",
            "medical_history": random.choice(["Diabetic", "Hypertension", "Asthma", "None", "Heart Disease"]),
            "allergies": random.choice(["Penicillin", "Aspirin", "Latex", "None", "Peanuts"]),
            "current_medications": random.choice(["Aspirin", "Metformin", "Lisinopril", "None", "Metoprolol"]),
        }
        emergencies.append(emergency)
    
    return emergencies
