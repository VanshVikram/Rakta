from sqlalchemy import delete

from app.db.session import SessionLocal
from app.models.entities import District, Hospital


DISTRICTS = [
    {"code": "bengaluru", "name": "Bengaluru"},
    {"code": "mangaluru", "name": "Mangaluru"},
]

HOSPITALS = [
    ("cdsimer", "bengaluru", "CDSIMER", "Shavige Malleshwara Hills, Kumaraswamy Layout, Bengaluru, Karnataka 560078"),
    ("aster_cmi", "bengaluru", "Aster CMI Hospital", "No. 43/2, New Airport Road, NH 44, Sahakar Nagar, Hebbal, Bengaluru, Karnataka 560092"),
    ("manipal_old_airport", "bengaluru", "Manipal Hospital (Old Airport Road)", "98, HAL Airport Road, Kodihalli, Bengaluru, Karnataka 560017"),
    ("apollo_bannerghatta", "bengaluru", "Apollo Hospital (Bannerghatta Road)", "154/11, Opp. IIM Bangalore, Bannerghatta Road, Bengaluru, Karnataka 560076"),
    ("fortis_bannerghatta", "bengaluru", "Fortis Hospital (Bannerghatta Road)", "154/9, Bannerghatta Road, Opp. IIM-B, Bengaluru, Karnataka 560076"),
    ("ramaiah_memorial", "bengaluru", "Ramaiah Memorial Hospital", "MSR Nagar, MSRIT Post, New BEL Road, Bengaluru, Karnataka 560054"),
    ("kmc_attavar", "mangaluru", "KMC Hospital (Attavar)", "Ambedkar Circle, Attavar, Mangaluru, Karnataka 575001"),
    ("aj_hospital", "mangaluru", "A.J. Hospital & Research Centre", "NH-66, Kuntikana, Mangaluru, Karnataka 575004"),
    ("yenepoya_specialty", "mangaluru", "Yenepoya Specialty Hospital", "University Road, Deralakatte, Mangaluru, Karnataka 575018"),
    ("indiana_hospital", "mangaluru", "Indiana Hospital & Heart Institute", "Pumpwell Circle, Kankanady, Mangaluru, Karnataka 575002"),
    ("mangala_hospital", "mangaluru", "Mangala Hospital", "Kadri Road, Hampankatta, Mangaluru, Karnataka 575001"),
]


def run() -> None:
    db = SessionLocal()
    try:
        db.execute(delete(Hospital))
        db.execute(delete(District))

        district_map: dict[str, int] = {}
        for d in DISTRICTS:
            district = District(code=d["code"], name=d["name"])
            db.add(district)
            db.flush()
            district_map[d["code"]] = district.id

        for code, district_code, name, address in HOSPITALS:
            db.add(
                Hospital(
                    hospital_code=code,
                    district_id=district_map[district_code],
                    name=name,
                    address=address,
                    lat=None,
                    lng=None,
                    active=True,
                )
            )
        db.commit()
        print("Seed complete. Hospitals inserted:", len(HOSPITALS))
    finally:
        db.close()


if __name__ == "__main__":
    run()
