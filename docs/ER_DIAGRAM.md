# Hospital Resource Optimization System - ER Diagram

## Entity Relationship Diagram (Text Format)

```
                        ┌─────────────────────────┐
                        │      Hospital           │
                        ├─────────────────────────┤
                        │ id (PK)                 │
                        │ name                    │
                        │ address                 │
                        │ latitude/longitude      │
                        │ total_icu_beds          │
                        │ total_general_beds      │
                        │ available_ventilators   │
                        │ emergency_capacity      │
                        │ created_at/updated_at   │
                        └────────────┬────────────┘
                                     │
                  ┌──────────────────┼──────────────────┐
                  │                  │                  │
                  │1:N               │1:N               │1:N
                  │                  │                  │
        ┌─────────▼──────┐  ┌────────▼────────┐  ┌─────▼──────────┐
        │      Bed       │  │     Doctor      │  │   Emergency    │
        ├────────────────┤  ├─────────────────┤  ├────────────────┤
        │ id (PK)        │  │ id (PK)         │  │ id (PK)        │
        │ hospital_id    │  │ name            │  │ patient_id     │
        │ bed_number     │  │ specialty       │  │ patient_name   │
        │ bed_type       │  │ hospital_id     │  │ age            │
        │ is_available   │  │ is_available    │  │ emergency_type │
        │ patient_id     │  │ current_patients│  │ severity       │
        │ created_at     │  │ max_patients    │  │ status         │
        └────────────────┘  │ shift_start/end │  │ incident_lat   │
                            │ created_at      │  │ incident_lon   │
                            └────────┬────────┘  │ address        │
                                     │           │ medical_hist   │
                                     │1:N        │ allergies      │
                                     │           │ medications    │
                                     │           │ ambulance_id   │
                                     │           │ hospital_id    │
                                     │           │ doctor_id      │
                                     │           │ bed_id         │
                                     │           │ route_distance │
                                     │           │ route_duration │
                                     │           │ created_at     │
                                     │           └────────┬───────┘
                                     │                    │
                                     └────────────────────┤
                                                          │1:N
                                          ┌───────────────┴──────────┐
                                          │                          │
                                          │1:N                       │1:N
                                          │                          │
                                    ┌─────▼────────────┐    ┌─────────▼─────┐
                                    │    Ambulance     │    │    Route      │
                                    ├──────────────────┤    ├───────────────┤
                                    │ id (PK)          │    │ id (PK)       │
                                    │ registration_num │    │ emergency_id  │
                                    │ status           │    │ from_lat/lon  │
                                    │ current_lat/lon  │    │ to_lat/lon    │
                                    │ fuel_level       │    │ distance      │
                                    │ equipment (JSON) │    │ duration      │
                                    │ paramedics       │    │ polyline      │
                                    │ created_at       │    │ created_at    │
                                    └──────────────────┘    └───────────────┘
```

## Relationships

### One-to-Many (1:N)
- **Hospital → Beds**: One hospital has many beds
- **Hospital → Doctors**: One hospital employs many doctors
- **Hospital → Emergencies**: One hospital admits many emergencies
- **Ambulance → Emergencies**: One ambulance responds to many emergencies
- **Doctor → Emergencies**: One doctor treats many patients
- **Emergency → Route**: One emergency has multiple route records

### Many-to-Many (Implicit)
- **Emergencies ↔ Resources**: Through foreign keys
  - Emergency.ambulance_id → Ambulance.id
  - Emergency.hospital_id → Hospital.id
  - Emergency.doctor_id → Doctor.id
  - Emergency.bed_id → Bed.id

## Cardinality

```
Hospital (1) ──── (N) Bed
Hospital (1) ──── (N) Doctor
Hospital (1) ──── (N) Emergency

Ambulance (1) ──── (N) Emergency
Doctor (1) ──── (N) Emergency
Bed (1) ──── (N) Emergency (over time)
Emergency (1) ──── (N) Route

Emergency (1) ──── (N) Timeline Updates
```

## Key Constraints

### Primary Keys
- `hospitals.id`
- `ambulances.id`
- `emergencies.id`
- `doctors.id`
- `beds.id`
- `routes.id`

### Foreign Keys
```sql
emergencies.ambulance_id → ambulances.id
emergencies.hospital_id → hospitals.id
emergencies.doctor_id → doctors.id
emergencies.bed_id → beds.id

doctors.hospital_id → hospitals.id
beds.hospital_id → hospitals.id

routes.emergency_id → emergencies.patient_id
```

### Unique Constraints
- `hospitals.name`
- `ambulances.registration_number`
- `emergencies.patient_id`

## Query Relationships

### Find Hospital for Emergency
```sql
SELECT h.* FROM hospitals h
WHERE h.id = (SELECT hospital_id FROM emergencies WHERE id = ?)
```

### Find All Resources for Emergency
```sql
SELECT 
  e.id,
  a.registration_number as ambulance,
  h.name as hospital,
  d.name as doctor,
  b.bed_number
FROM emergencies e
LEFT JOIN ambulances a ON e.ambulance_id = a.id
LEFT JOIN hospitals h ON e.hospital_id = h.id
LEFT JOIN doctors d ON e.doctor_id = d.id
LEFT JOIN beds b ON e.bed_id = b.id
WHERE e.id = ?
```

### Find Available Resources
```sql
-- Available Ambulances
SELECT * FROM ambulances WHERE status = 'available'

-- Available Beds by Hospital
SELECT * FROM beds WHERE hospital_id = ? AND is_available = true

-- Available Doctors
SELECT * FROM doctors WHERE hospital_id = ? AND is_available = true
```

### Allocation Status
```sql
SELECT 
  COUNT(*) as total_emergencies,
  SUM(CASE WHEN ambulance_id IS NOT NULL THEN 1 ELSE 0 END) as allocated_ambulances,
  SUM(CASE WHEN doctor_id IS NOT NULL THEN 1 ELSE 0 END) as allocated_doctors,
  SUM(CASE WHEN bed_id IS NOT NULL THEN 1 ELSE 0 END) as allocated_beds
FROM emergencies
WHERE created_at::date = CURRENT_DATE
```
