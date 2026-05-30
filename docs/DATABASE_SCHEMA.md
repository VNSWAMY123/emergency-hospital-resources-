# Hospital Resource Optimization System - Database Schema

## Entity Relationship Diagram

```
┌─────────────────────────┐
│      Hospital           │
├─────────────────────────┤
│ id (PK)                 │
│ name                    │
│ address                 │
│ latitude / longitude    │
│ total_icu_beds          │
│ total_general_beds      │
│ available_ventilators   │
│ emergency_capacity      │
│ created_at / updated_at │
└────────┬────────────────┘
         │
    ┌────┴────┬────────┐
    │         │        │
    ▼         ▼        ▼
  ┌──┐     ┌───┐   ┌────────┐
  │Bed│   │Doc│   │Emergency│
  └──┘     └───┘   └────────┘
              │         │
              └────┬────┘
                   │
              ┌────▼──────┐
              │ Ambulance  │
              └────────────┘
```

## Tables

### Hospitals
```sql
CREATE TABLE hospitals (
  id INTEGER PRIMARY KEY,
  name VARCHAR UNIQUE NOT NULL,
  address VARCHAR,
  latitude FLOAT,
  longitude FLOAT,
  total_icu_beds INTEGER DEFAULT 20,
  total_general_beds INTEGER DEFAULT 100,
  available_ventilators INTEGER DEFAULT 10,
  phone VARCHAR,
  emergency_capacity INTEGER DEFAULT 50,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Indexes**:
- `idx_hospitals_name`: For quick hospital lookup
- `idx_hospitals_created_at`: For time-based queries

### Ambulances
```sql
CREATE TABLE ambulances (
  id INTEGER PRIMARY KEY,
  registration_number VARCHAR UNIQUE NOT NULL,
  status ENUM('available', 'en_route', 'at_hospital', 'maintenance', 'out_of_service'),
  current_latitude FLOAT,
  current_longitude FLOAT,
  fuel_level FLOAT DEFAULT 100.0,
  equipment JSON,
  paramedics_available INTEGER DEFAULT 2,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Indexes**:
- `idx_ambulances_status`: For finding available ambulances
- `idx_ambulances_registration`: For quick lookup

### Emergencies
```sql
CREATE TABLE emergencies (
  id INTEGER PRIMARY KEY,
  patient_id VARCHAR UNIQUE NOT NULL,
  patient_name VARCHAR,
  age INTEGER,
  emergency_type ENUM(...),
  severity ENUM('critical', 'high', 'medium', 'low'),
  status ENUM('waiting', 'assigned', 'en_route', 'at_hospital', 'completed', 'cancelled'),
  incident_latitude FLOAT,
  incident_longitude FLOAT,
  address VARCHAR,
  medical_history TEXT,
  allergies TEXT,
  current_medications TEXT,
  ambulance_id INTEGER FOREIGN KEY,
  hospital_id INTEGER FOREIGN KEY,
  doctor_id INTEGER FOREIGN KEY,
  bed_id INTEGER FOREIGN KEY,
  created_at TIMESTAMP DEFAULT NOW(),
  ambulance_assigned_at TIMESTAMP,
  picked_up_at TIMESTAMP,
  arrived_hospital_at TIMESTAMP,
  updated_at TIMESTAMP,
  route_distance FLOAT,
  route_duration INTEGER,
  route_polyline TEXT
);
```

**Indexes**:
- `idx_emergencies_status`: For queue queries
- `idx_emergencies_severity`: For priority filtering
- `idx_emergencies_created_at`: For time-based analytics
- `idx_emergencies_hospital_id`: For hospital-specific queries

### Doctors
```sql
CREATE TABLE doctors (
  id INTEGER PRIMARY KEY,
  name VARCHAR,
  specialty ENUM('cardiology', 'neurology', 'trauma', 'emergency', 'general', 'icu', 'pediatric'),
  hospital_id INTEGER FOREIGN KEY,
  is_available BOOLEAN DEFAULT TRUE,
  current_patients INTEGER DEFAULT 0,
  max_patients INTEGER DEFAULT 5,
  shift_start VARCHAR,
  shift_end VARCHAR,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Indexes**:
- `idx_doctors_hospital_id`: For hospital-specific queries
- `idx_doctors_specialty`: For specialty-based queries
- `idx_doctors_is_available`: For availability filtering

### Beds
```sql
CREATE TABLE beds (
  id INTEGER PRIMARY KEY,
  hospital_id INTEGER FOREIGN KEY,
  bed_number VARCHAR,
  bed_type VARCHAR ('general', 'icu', 'isolation'),
  is_available BOOLEAN DEFAULT TRUE,
  patient_id VARCHAR,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Indexes**:
- `idx_beds_hospital_id`: For hospital-specific queries
- `idx_beds_is_available`: For availability filtering
- `idx_beds_bed_type`: For type-specific queries

### Routes
```sql
CREATE TABLE routes (
  id INTEGER PRIMARY KEY,
  emergency_id VARCHAR,
  from_latitude FLOAT,
  from_longitude FLOAT,
  to_latitude FLOAT,
  to_longitude FLOAT,
  distance FLOAT,
  duration INTEGER,
  polyline TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Indexes**:
- `idx_routes_emergency_id`: For route lookup

## Data Relationships

- **Hospital → Beds**: 1:N (One hospital has many beds)
- **Hospital → Doctors**: 1:N (One hospital has many doctors)
- **Hospital → Emergencies**: 1:N (One hospital handles many emergencies)
- **Ambulance → Emergencies**: 1:N (One ambulance serves many emergencies)
- **Doctor → Emergencies**: 1:N (One doctor treats many emergencies)
- **Bed → Emergencies**: 1:N (One bed serves many patients over time)

## Constraints

1. **Unique Constraints**:
   - `hospitals.name` - Hospital names must be unique
   - `ambulances.registration_number` - Registration numbers must be unique
   - `emergencies.patient_id` - Each emergency has unique patient ID

2. **Foreign Key Constraints**:
   - `emergencies.ambulance_id` → `ambulances.id`
   - `emergencies.hospital_id` → `hospitals.id`
   - `emergencies.doctor_id` → `doctors.id`
   - `emergencies.bed_id` → `beds.id`
   - `doctors.hospital_id` → `hospitals.id`
   - `beds.hospital_id` → `hospitals.id`

3. **Check Constraints**:
   - `ambulances.fuel_level` between 0 and 100
   - `doctors.current_patients` <= `doctors.max_patients`
   - `hospitals.total_icu_beds` > 0
