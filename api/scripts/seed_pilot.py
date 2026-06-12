"""Seed pilot data: Bengaluru + Mangaluru districts and key hospitals."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg://postgres:postgres@localhost:5432/rakta",
)

engine = create_engine(DATABASE_URL)

DISTRICTS = [
    {"code": "bengaluru", "name": "Bengaluru"},
    {"code": "mangaluru", "name": "Mangaluru"},
]

HOSPITALS = [
    # Bengaluru
    {
        "hospital_code": "cdsimer",
        "district_code": "bengaluru",
        "name": "CDSIMER Hospital",
        "address": "Davangere, Bengaluru",
        "lat": 12.9716,
        "lng": 77.5946,
    },
    {
        "hospital_code": "nimhans",
        "district_code": "bengaluru",
        "name": "NIMHANS",
        "address": "Hosur Rd, Bengaluru 560029",
        "lat": 12.9404,
        "lng": 77.5940,
    },
    {
        "hospital_code": "victoria_blr",
        "district_code": "bengaluru",
        "name": "Victoria Hospital Bengaluru",
        "address": "Ft. Rd, KR Market, Bengaluru 560002",
        "lat": 12.9698,
        "lng": 77.5740,
    },
    {
        "hospital_code": "bowring",
        "district_code": "bengaluru",
        "name": "Bowring & Lady Curzon Hospital",
        "address": "Shivaji Nagar, Bengaluru 560001",
        "lat": 12.9767,
        "lng": 77.6009,
    },
    {
        "hospital_code": "apollo_blr",
        "district_code": "bengaluru",
        "name": "Apollo Hospitals Bannerghatta",
        "address": "Bannerghatta Rd, Bengaluru 560076",
        "lat": 12.8816,
        "lng": 77.5972,
    },
    {
        "hospital_code": "manipal_blr",
        "district_code": "bengaluru",
        "name": "Manipal Hospitals Old Airport Rd",
        "address": "Old Airport Rd, Bengaluru 560017",
        "lat": 12.9592,
        "lng": 77.6483,
    },
    # Mangaluru
    {
        "hospital_code": "wenlock",
        "district_code": "mangaluru",
        "name": "Wenlock District Hospital",
        "address": "Hoige Bazar, Mangaluru 575001",
        "lat": 12.8685,
        "lng": 74.8426,
    },
    {
        "hospital_code": "kasturba_mng",
        "district_code": "mangaluru",
        "name": "Kasturba Medical College Hospital",
        "address": "Madhav Nagar, Mangaluru 575001",
        "lat": 12.8719,
        "lng": 74.8436,
    },
    {
        "hospital_code": "justice_pinto",
        "district_code": "mangaluru",
        "name": "Father Muller Medical College Hospital",
        "address": "Father Muller Rd, Mangaluru 575002",
        "lat": 12.9003,
        "lng": 74.8499,
    },
    {
        "hospital_code": "ak_hospital",
        "district_code": "mangaluru",
        "name": "AJ Hospital and Research Centre",
        "address": "NH 66, Kuntikana, Mangaluru 575004",
        "lat": 12.8949,
        "lng": 74.8479,
    },
]

with Session(engine) as session:
    # Clear existing data (idempotent seed)
    session.execute(text("DELETE FROM hospitals"))
    session.execute(text("DELETE FROM districts"))
    session.commit()

    # Insert districts
    district_ids: dict[str, int] = {}
    for d in DISTRICTS:
        result = session.execute(
            text("INSERT INTO districts (code, name) VALUES (:code, :name) RETURNING id"),
            d,
        )
        district_ids[d["code"]] = result.scalar_one()

    # Insert hospitals
    for h in HOSPITALS:
        district_id = district_ids[h["district_code"]]
        session.execute(
            text("""
                INSERT INTO hospitals (hospital_code, district_id, name, address, lat, lng, active)
                VALUES (:hospital_code, :district_id, :name, :address, :lat, :lng, true)
            """),
            {
                "hospital_code": h["hospital_code"],
                "district_id": district_id,
                "name": h["name"],
                "address": h["address"],
                "lat": h["lat"],
                "lng": h["lng"],
            },
        )

    session.commit()
    print(f"✓ Seeded {len(DISTRICTS)} districts and {len(HOSPITALS)} hospitals.")
