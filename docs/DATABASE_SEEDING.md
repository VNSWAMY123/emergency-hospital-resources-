# Hospital Resource Optimization System - Database Initialization Script

This script seeds the database with sample data for development and testing.

```python
# database/seed.py

import asyncio
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.database.connection import AsyncSessionLocal, Base, engine
from app.models import Hospital, Ambulance, Doctor, Bed, Emergency
from app.services.sample_data import (
    HOSPITALS, AMBULANCES, DOCTORS, generate_emergency_data
)
from datetime import datetime

async def seed_database():
    """Seed database with sample data"""
    
    print("🚀 Starting database seeding...")
    
    # Create tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("✅ Tables created")
    
    # Create session
    async with AsyncSessionLocal() as session:
        try:
            # Add Hospitals
            print("\n🏥 Adding hospitals...")
            hospitals = []
            for hospital_data in HOSPITALS:
                hospital = Hospital(**hospital_data)
                session.add(hospital)
                hospitals.append(hospital)
            await session.flush()
            print(f"✅ Added {len(hospitals)} hospitals")
            
            # Add Ambulances
            print("\n🚑 Adding ambulances...")
            ambulances = []
            for ambulance_data in AMBULANCES:
                ambulance = Ambulance(
                    registration_number=ambulance_data["registration_number"],
                    current_latitude=ambulance_data["current_latitude"],
                    current_longitude=ambulance_data["current_longitude"],
                    fuel_level=ambulance_data["fuel_level"]
                )
                session.add(ambulance)
                ambulances.append(ambulance)
            await session.flush()
            print(f"✅ Added {len(ambulances)} ambulances")
            
            # Add Doctors
            print("\n👨‍⚕️ Adding doctors...")
            doctors = []
            for doctor_data in DOCTORS:
                doctor = Doctor(
                    name=doctor_data["name"],
                    specialty=doctor_data["specialty"],
                    hospital_id=doctor_data["hospital_id"],
                    shift_start=doctor_data.get("shift_start", "09:00"),
                    shift_end=doctor_data.get("shift_end", "17:00")
                )
                session.add(doctor)
                doctors.append(doctor)
            await session.flush()
            print(f"✅ Added {len(doctors)} doctors")
            
            # Add Beds
            print("\n🛏️ Adding beds...")
            beds = []
            for hospital in hospitals:
                # Add ICU beds
                for i in range(1, hospital.total_icu_beds + 1):
                    bed = Bed(
                        hospital_id=hospital.id,
                        bed_number=f"ICU-{i:03d}",
                        bed_type="icu"
                    )
                    session.add(bed)
                    beds.append(bed)
                
                # Add General beds
                for i in range(1, hospital.total_general_beds + 1):
                    bed = Bed(
                        hospital_id=hospital.id,
                        bed_number=f"GEN-{i:03d}",
                        bed_type="general"
                    )
                    session.add(bed)
                    beds.append(bed)
            
            await session.flush()
            total_beds = sum(h.total_icu_beds + h.total_general_beds for h in hospitals)
            print(f"✅ Added {total_beds} beds")
            
            # Add Sample Emergencies
            print("\n🚨 Adding sample emergencies...")
            emergency_data = generate_emergency_data(50)
            for i, emerg_data in enumerate(emergency_data):
                emergency = Emergency(**emerg_data)
                session.add(emergency)
            await session.flush()
            print(f"✅ Added {len(emergency_data)} sample emergencies")
            
            # Commit all
            await session.commit()
            print("\n✅ Database seeding completed successfully!")
            
            # Print statistics
            print("\n📊 Database Statistics:")
            print(f"  Hospitals: {len(hospitals)}")
            print(f"  Ambulances: {len(ambulances)}")
            print(f"  Doctors: {len(doctors)}")
            print(f"  Beds: {total_beds}")
            print(f"  Sample Emergencies: {len(emergency_data)}")
            
        except Exception as e:
            await session.rollback()
            print(f"\n❌ Error seeding database: {e}")
            raise

if __name__ == "__main__":
    asyncio.run(seed_database())
```

## Running the Seed Script

```bash
cd backend

# Option 1: Direct Python execution
python -m database.seed

# Option 2: From within app
python -c "from database.seed import *; import asyncio; asyncio.run(seed_database())"
```

## Sample Data Generated

### 5 Hospitals
- City Central Hospital
- Metropolitan Medical Center
- Harbor View Health System
- Westside Emergency Hospital
- Northeast Trauma Center

### 10 Ambulances
- AMB-001 through AMB-010
- Distributed across city with varying fuel levels

### 18 Doctors
- Various specialties (Cardiology, Trauma, Emergency, ICU, etc.)
- Distributed across hospitals
- Different shift schedules

### Hospital Beds
- ICU Beds: 115 total (20-35 per hospital)
- General Beds: 750 total (100-200 per hospital)
- Total: 865 beds

### 50 Sample Emergencies
- Varied emergency types (cardiac, trauma, stroke, etc.)
- Random severity levels (critical, high, medium, low)
- Geographically distributed around city
- Different medical histories and allergies

## Resetting Database

To reset and re-seed:

```bash
# Drop all tables
python -c "from app.database.connection import engine, Base; import asyncio; asyncio.run(engine.run_sync(Base.metadata.drop_all))"

# Re-seed
python -m database.seed
```

Or via PostgreSQL:

```sql
-- Connect to database
\c hospital_resources

-- Drop all tables
DROP TABLE IF EXISTS routes CASCADE;
DROP TABLE IF EXISTS emergencies CASCADE;
DROP TABLE IF EXISTS beds CASCADE;
DROP TABLE IF EXISTS doctors CASCADE;
DROP TABLE IF EXISTS ambulances CASCADE;
DROP TABLE IF EXISTS hospitals CASCADE;

-- Then run seed script
```

## Data Validation

After seeding, verify:

```bash
# Check database connections
python -c "from app.database.connection import AsyncSessionLocal; import asyncio; print('✅ Database connected')"

# Count records
python -c "
import asyncio
from app.database.connection import AsyncSessionLocal
from app.models import Hospital, Ambulance, Doctor, Bed, Emergency
from sqlalchemy import select, func

async def count():
    async with AsyncSessionLocal() as session:
        for model in [Hospital, Ambulance, Doctor, Bed, Emergency]:
            result = await session.execute(select(func.count(model.id)))
            count = result.scalar()
            print(f'{model.__name__}: {count}')

asyncio.run(count())
"
```
