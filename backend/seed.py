import asyncio
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from app.models import Hospital, Ambulance, Doctor, Bed
from app.services.sample_data import HOSPITALS, AMBULANCES, DOCTORS
from app.config import settings
import random

from sqlalchemy import text

async def seed_db():
    engine = create_async_engine(
        settings.database_url.replace("postgresql://", "postgresql+asyncpg://"),
        echo=False,
    )
    AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession)
    
    async with AsyncSessionLocal() as session:
        # Check if already seeded
        res = await session.execute(text("SELECT COUNT(*) FROM hospitals"))
        if res.scalar() > 0:
            print("Database already seeded!")
            return

        print("Seeding hospitals...")
        for h_data in HOSPITALS:
            h = Hospital(**h_data)
            session.add(h)
        await session.flush()
        
        # Get hospitals back for beds
        res = await session.execute(text("SELECT id, total_icu_beds, total_general_beds FROM hospitals"))
        hospitals = res.fetchall()

        print("Seeding beds...")
        for h_id, icu, gen in hospitals:
            for _ in range(icu):
                session.add(Bed(hospital_id=h_id, bed_type="icu", is_available=True))
            for _ in range(gen):
                session.add(Bed(hospital_id=h_id, bed_type="general", is_available=True))

        print("Seeding doctors...")
        for d_data in DOCTORS:
            session.add(Doctor(**d_data, is_available=True, current_patients=random.randint(0, 5)))

        print("Seeding ambulances...")
        for a_data in AMBULANCES:
            session.add(Ambulance(**a_data, status="available"))

        await session.commit()
        print("Database seeded successfully!")

if __name__ == "__main__":
    asyncio.run(seed_db())
