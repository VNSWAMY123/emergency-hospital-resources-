# Hospital Resource Optimization System - API Documentation

## Base URL
```
http://localhost:8000/api/v1
```

## Authentication
Currently, the system uses no authentication. In production, implement JWT-based authentication.

---

## Endpoints

### Dashboard Endpoints

#### Get Dashboard Statistics
```
GET /dashboard/stats
```

**Response:**
```json
{
  "total_hospitals": 5,
  "active_ambulances": 8,
  "available_icu_beds": 45,
  "available_doctors": 18,
  "active_emergencies": 3,
  "patients_treated_today": 12
}
```

#### Get All Hospital Resources
```
GET /dashboard/hospital-resources
```

**Response:**
```json
[
  {
    "hospital_id": 1,
    "hospital_name": "City Central Hospital",
    "icu_beds_available": 10,
    "icu_beds_total": 25,
    "general_beds_available": 45,
    "general_beds_total": 150,
    "doctors_available": 8,
    "doctors_total": 12,
    "ventilators_available": 5,
    "ventilators_total": 15,
    "occupancy_percentage": 65.5
  }
]
```

#### Trigger Disaster Scenario
```
POST /dashboard/disaster-scenario
Content-Type: application/json

{
  "num_patients": 100
}
```

**Response:**
```json
{
  "status": "disaster_scenario_activated",
  "total_patients": 100,
  "distribution": {
    "hospital_1": 25,
    "hospital_2": 20,
    "hospital_3": 30,
    "hospital_4": 15,
    "hospital_5": 10
  },
  "message": "100 patients generated and distributed across hospitals"
}
```

---

### Emergency Endpoints

#### Create Emergency
```
POST /emergencies
Content-Type: application/json

{
  "patient_name": "John Doe",
  "age": 45,
  "emergency_type": "cardiac",
  "severity": "critical",
  "incident_latitude": 40.7128,
  "incident_longitude": -74.0060,
  "address": "123 Main St",
  "medical_history": "Diabetic",
  "allergies": "Penicillin",
  "current_medications": "Aspirin"
}
```

**Response:**
```json
{
  "id": 1,
  "patient_id": "P-1234567890",
  "patient_name": "John Doe",
  "age": 45,
  "emergency_type": "cardiac",
  "severity": "critical",
  "status": "assigned",
  "incident_latitude": 40.7128,
  "incident_longitude": -74.0060,
  "address": "123 Main St",
  "ambulance_id": 1,
  "hospital_id": 1,
  "doctor_id": 5,
  "bed_id": 12,
  "route_distance": 2500.5,
  "route_duration": 450,
  "created_at": "2024-12-20T10:30:00",
  "updated_at": "2024-12-20T10:30:00"
}
```

#### Get Emergency Queue
```
GET /emergencies/queue
```

**Response:**
```json
[
  {
    "id": 1,
    "patient_id": "P-123",
    "patient_name": "John Doe",
    "severity": "critical",
    "status": "en_route",
    "ambulance_id": 1,
    "hospital_id": 1
  },
  {
    "id": 2,
    "patient_id": "P-124",
    "patient_name": "Jane Smith",
    "severity": "high",
    "status": "waiting",
    "ambulance_id": null,
    "hospital_id": null
  }
]
```

#### Update Emergency Status
```
PATCH /emergencies/{emergency_id}
Content-Type: application/json

{
  "status": "en_route",
  "severity": "critical"
}
```

#### Allocate Resources
```
POST /emergencies/{emergency_id}/allocate
```

**Response:**
```json
{
  "status": "success",
  "ambulance_id": 1,
  "hospital_id": 1,
  "doctor_id": 5,
  "bed_id": 12,
  "distance": 2500.5,
  "duration": 450
}
```

---

### Hospital Endpoints

#### List Hospitals
```
GET /hospitals
```

#### Get Hospital
```
GET /hospitals/{hospital_id}
```

#### Create Hospital
```
POST /hospitals
Content-Type: application/json

{
  "name": "New Hospital",
  "address": "456 Oak Ave",
  "latitude": 40.7589,
  "longitude": -73.9851,
  "total_icu_beds": 25,
  "total_general_beds": 150,
  "available_ventilators": 15,
  "phone": "+1-555-0101",
  "emergency_capacity": 100
}
```

#### Get Hospital Resources
```
GET /hospitals/{hospital_id}/resources
```

---

### Ambulance Endpoints

#### List Ambulances
```
GET /ambulances?status=available
```

#### Create Ambulance
```
POST /ambulances
Content-Type: application/json

{
  "registration_number": "AMB-011",
  "current_latitude": 40.7128,
  "current_longitude": -74.0060,
  "fuel_level": 85
}
```

#### Update Ambulance
```
PATCH /ambulances/{ambulance_id}
Content-Type: application/json

{
  "current_latitude": 40.7200,
  "current_longitude": -74.0100,
  "fuel_level": 75
}
```

---

### Doctor Endpoints

#### List Doctors
```
GET /doctors?hospital_id=1&specialty=cardiology&available_only=true
```

#### Create Doctor
```
POST /doctors
Content-Type: application/json

{
  "name": "Dr. Smith",
  "specialty": "cardiology",
  "hospital_id": 1,
  "max_patients": 5,
  "shift_start": "09:00",
  "shift_end": "17:00"
}
```

#### Update Doctor
```
PATCH /doctors/{doctor_id}
Content-Type: application/json

{
  "is_available": false,
  "current_patients": 3
}
```

---

### Bed Endpoints

#### List Beds
```
GET /beds?hospital_id=1&available_only=true&bed_type=icu
```

#### Create Bed
```
POST /beds
Content-Type: application/json

{
  "hospital_id": 1,
  "bed_number": "ICU-001",
  "bed_type": "icu"
}
```

#### Assign Bed
```
PATCH /beds/{bed_id}/assign
Content-Type: application/json

{
  "patient_id": "P-123"
}
```

#### Release Bed
```
PATCH /beds/{bed_id}/release
```

---

### Analytics Endpoints

#### Get Emergencies Per Day
```
GET /dashboard/analytics/emergencies-per-day?days=7
```

**Response:**
```json
[
  {"date": "2024-12-14", "count": 5},
  {"date": "2024-12-15", "count": 8},
  {"date": "2024-12-16", "count": 12}
]
```

#### Get Response Times
```
GET /dashboard/analytics/response-times
```

**Response:**
```json
{
  "average_response_time": 12.5,
  "min_response_time": 3.2,
  "max_response_time": 25.8,
  "total_emergencies": 45
}
```

#### Get Ambulance Utilization
```
GET /dashboard/analytics/ambulance-utilization
```

**Response:**
```json
{
  "total_ambulances": 10,
  "available_ambulances": 3,
  "in_use_ambulances": 7,
  "utilization_percentage": 70.0
}
```

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created |
| 400 | Bad Request - Invalid parameters |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Resource conflict (e.g., bed already occupied) |
| 500 | Server Error - Internal server error |

## Error Response Format

```json
{
  "detail": "Error message describing what went wrong"
}
```
