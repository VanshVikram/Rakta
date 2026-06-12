import csv
import io
import logging
from datetime import date, datetime

from pydantic import BaseModel as _PydanticBase

import httpx
from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.db.session import get_db
from app.models.entities import Alert, BloodGroup, District, Forecast, Hospital, InventorySnapshot, Transfer
from app.schemas.inventory import InventoryLatestOut, InventoryManualIn, InventoryRow
from app.services.distance_service import get_cached_eta, upsert_eta_cache, cleanup_expired_cache, get_cache_stats, preload_common_routes
from app.schemas.transfer import TransferCreateIn, TransferOut, TransferStatusUpdate

router = APIRouter()
settings = get_settings()
BLOOD_GROUP_SET = {bg.value for bg in BloodGroup}


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "rakta-api"}


@router.get("/districts")
def get_districts(db: Session = Depends(get_db)) -> list[dict]:
    rows = db.scalars(select(District).order_by(District.name.asc())).all()
    return [{"id": r.id, "code": r.code, "name": r.name} for r in rows]


@router.get("/hospitals")
def get_hospitals(district: str | None = Query(default=None), db: Session = Depends(get_db)) -> list[dict]:
    stmt = select(Hospital).join(District, District.id == Hospital.district_id)
    if district:
        stmt = stmt.where(District.code == district)
    rows = db.scalars(stmt.order_by(Hospital.name.asc())).all()
    return [
        {
            "id": r.id,
            "hospital_code": r.hospital_code,
            "name": r.name,
            "district_id": r.district_id,
            "address": r.address,
            "lat": r.lat,
            "lng": r.lng,
        }
        for r in rows
    ]


@router.post("/inventory/manual")
def upload_inventory_manual(payload: InventoryManualIn, db: Session = Depends(get_db)) -> dict:
    units_by_group = {row.blood_group.value: row.units for row in payload.rows}
    existing = db.scalar(
        select(InventorySnapshot).where(
            InventorySnapshot.hospital_id == payload.hospital_id,
            InventorySnapshot.snapshot_date == payload.snapshot_date,
        )
    )
    if existing:
        snap = existing
        snap.created_at = datetime.utcnow()
    else:
        snap = InventorySnapshot(
            hospital_id=payload.hospital_id,
            snapshot_date=payload.snapshot_date,
            created_by_user_id="manual_upload",
        )
        db.add(snap)

    snap.units_a_pos = units_by_group["A+"]
    snap.units_a_neg = units_by_group["A-"]
    snap.units_b_pos = units_by_group["B+"]
    snap.units_b_neg = units_by_group["B-"]
    snap.units_o_pos = units_by_group["O+"]
    snap.units_o_neg = units_by_group["O-"]
    snap.units_ab_pos = units_by_group["AB+"]
    snap.units_ab_neg = units_by_group["AB-"]
    db.commit()
    return {"status": "ok", "hospital_id": payload.hospital_id, "snapshot_date": str(payload.snapshot_date)}


@router.post("/inventory/upload")
async def upload_inventory_csv(
    hospital_id: int = Query(..., ge=1),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
) -> dict:
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are accepted.")

    raw = await file.read()
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError as exc:
        raise HTTPException(status_code=400, detail="CSV must be UTF-8 encoded.") from exc

    reader = csv.DictReader(io.StringIO(text))
    required_cols = {"date", "blood_group", "units"}
    if not reader.fieldnames or set(reader.fieldnames) != required_cols:
        raise HTTPException(
            status_code=400,
            detail="CSV columns must be exactly: date,blood_group,units",
        )

    rows = list(reader)
    if len(rows) != 8:
        raise HTTPException(status_code=400, detail="CSV must contain exactly 8 rows.")

    parsed_rows: list[InventoryRow] = []
    snapshot_date: date | None = None
    seen_groups: set[str] = set()

    for idx, row in enumerate(rows, start=1):
        row_date_raw = (row.get("date") or "").strip()
        group_raw = (row.get("blood_group") or "").strip()
        units_raw = (row.get("units") or "").strip()
        if not row_date_raw or not group_raw or not units_raw:
            raise HTTPException(status_code=400, detail=f"Row {idx}: all fields are required.")

        try:
            row_date = date.fromisoformat(row_date_raw)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=f"Row {idx}: invalid date format.") from exc
        if snapshot_date is None:
            snapshot_date = row_date
        elif row_date != snapshot_date:
            raise HTTPException(status_code=400, detail="All rows must have the same date.")

        if group_raw not in BLOOD_GROUP_SET:
            raise HTTPException(status_code=400, detail=f"Row {idx}: invalid blood group {group_raw}.")
        if group_raw in seen_groups:
            raise HTTPException(status_code=400, detail=f"Duplicate blood group detected: {group_raw}.")
        seen_groups.add(group_raw)

        try:
            units_val = int(units_raw)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=f"Row {idx}: units must be an integer.") from exc
        if units_val < 0:
            raise HTTPException(status_code=400, detail=f"Row {idx}: units must be non-negative.")

        parsed_rows.append(InventoryRow(blood_group=BloodGroup(group_raw), units=units_val))

    if seen_groups != BLOOD_GROUP_SET or snapshot_date is None:
        raise HTTPException(status_code=400, detail="CSV must include all 8 blood groups exactly once.")

    payload = InventoryManualIn(hospital_id=hospital_id, snapshot_date=snapshot_date, rows=parsed_rows)
    return upload_inventory_manual(payload=payload, db=db)


@router.get("/inventory/latest", response_model=InventoryLatestOut)
def get_inventory_latest(hospital_id: int, db: Session = Depends(get_db)) -> InventoryLatestOut:
    row = db.scalar(
        select(InventorySnapshot)
        .where(InventorySnapshot.hospital_id == hospital_id)
        .order_by(InventorySnapshot.snapshot_date.desc())
    )
    if not row:
        raise HTTPException(status_code=404, detail="No inventory snapshot found for hospital.")
    return InventoryLatestOut(
        hospital_id=row.hospital_id,
        snapshot_date=row.snapshot_date,
        units={
            "A+": row.units_a_pos,
            "A-": row.units_a_neg,
            "B+": row.units_b_pos,
            "B-": row.units_b_neg,
            "O+": row.units_o_pos,
            "O-": row.units_o_neg,
            "AB+": row.units_ab_pos,
            "AB-": row.units_ab_neg,
        },
    )


@router.get("/forecasts")
def get_forecasts(district_id: int, db: Session = Depends(get_db)) -> list[dict]:
    rows = db.scalars(
        select(Forecast).where(Forecast.district_id == district_id).order_by(Forecast.forecast_date.asc())
    ).all()
    return [
        {
            "id": r.id,
            "district_id": r.district_id,
            "blood_group": r.blood_group.value,
            "forecast_date": str(r.forecast_date),
            "predicted_units": r.predicted_units,
            "generated_at": r.generated_at.isoformat(),
        }
        for r in rows
    ]


@router.get("/alerts")
def get_alerts(district_id: int, db: Session = Depends(get_db)) -> list[dict]:
    rows = db.scalars(select(Alert).where(Alert.district_id == district_id).order_by(Alert.created_at.desc())).all()
    return [
        {
            "id": r.id,
            "district_id": r.district_id,
            "hospital_id": r.hospital_id,
            "severity": r.severity.value,
            "type": r.alert_type,
            "blood_group": r.blood_group.value,
            "message": r.message,
            "created_at": r.created_at.isoformat(),
        }
        for r in rows
    ]


@router.post("/transfers", response_model=TransferOut)
def create_transfer(payload: TransferCreateIn, db: Session = Depends(get_db)) -> TransferOut:
    transfer = Transfer(**payload.model_dump())
    db.add(transfer)
    db.commit()
    db.refresh(transfer)
    return TransferOut(
        id=transfer.id,
        from_hospital_id=transfer.from_hospital_id,
        to_hospital_id=transfer.to_hospital_id,
        blood_group=transfer.blood_group,
        units=transfer.units,
        status=transfer.status,
    )


@router.get("/transfers")
def get_transfers(hospital_id: int, db: Session = Depends(get_db)) -> list[dict]:
    rows = db.scalars(
        select(Transfer).where(
            (Transfer.from_hospital_id == hospital_id) | (Transfer.to_hospital_id == hospital_id)
        )
    ).all()
    return [
        {
            "id": r.id,
            "from_hospital_id": r.from_hospital_id,
            "to_hospital_id": r.to_hospital_id,
            "blood_group": r.blood_group.value,
            "units": r.units,
            "status": r.status.value,
            "updated_at": r.updated_at.isoformat() if r.updated_at else None,
        }
        for r in rows
    ]


@router.patch("/transfers/{transfer_id}/status", response_model=TransferOut)
def update_transfer_status(
    transfer_id: int, payload: TransferStatusUpdate, db: Session = Depends(get_db)
) -> TransferOut:
    transfer = db.get(Transfer, transfer_id)
    if not transfer:
        raise HTTPException(status_code=404, detail="Transfer not found.")
    
    transfer.status = payload.status
    transfer.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(transfer)
    
    return TransferOut(
        id=transfer.id,
        from_hospital_id=transfer.from_hospital_id,
        to_hospital_id=transfer.to_hospital_id,
        blood_group=transfer.blood_group,
        units=transfer.units,
        status=transfer.status,
    )


def _haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    import math

    r = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return r * c


@router.get("/maps/eta")
async def get_eta(
    from_hospital_id: int = Query(..., ge=1),
    to_hospital_id: int = Query(..., ge=1),
    db: Session = Depends(get_db),
) -> dict:
    if from_hospital_id == to_hospital_id:
        raise HTTPException(status_code=400, detail="from_hospital_id and to_hospital_id must differ.")

    cached = get_cached_eta(db, from_hospital_id=from_hospital_id, to_hospital_id=to_hospital_id)
    if cached:
        return {
            "from_hospital_id": from_hospital_id,
            "to_hospital_id": to_hospital_id,
            "distance_meters": cached.distance_meters,
            "duration_seconds": cached.duration_seconds,
            "source": "cache",
            "provider": cached.provider,
            "expires_at": cached.expires_at.isoformat(),
        }

    from_hospital = db.get(Hospital, from_hospital_id)
    to_hospital = db.get(Hospital, to_hospital_id)
    if not from_hospital or not to_hospital:
        raise HTTPException(status_code=404, detail="Hospital not found.")
    if (
        from_hospital.lat is None
        or from_hospital.lng is None
        or to_hospital.lat is None
        or to_hospital.lng is None
    ):
        raise HTTPException(status_code=400, detail="Both hospitals require lat/lng coordinates.")

    distance_meters: int
    duration_seconds: int
    payload: dict
    provider = "google_distance_matrix"

    if settings.google_distance_matrix_api_key:
        url = "https://maps.googleapis.com/maps/api/distancematrix/json"
        params = {
            "origins": f"{from_hospital.lat},{from_hospital.lng}",
            "destinations": f"{to_hospital.lat},{to_hospital.lng}",
            "mode": "driving",
            "key": settings.google_distance_matrix_api_key,
        }
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.get(url, params=params)
        if response.status_code != 200:
            raise HTTPException(status_code=502, detail="Distance Matrix request failed.")
        payload = response.json()
        try:
            element = payload["rows"][0]["elements"][0]
            distance_meters = int(element["distance"]["value"])
            duration_seconds = int(element["duration"]["value"])
        except (KeyError, IndexError, TypeError, ValueError) as exc:
            raise HTTPException(status_code=502, detail="Invalid Distance Matrix response.") from exc
    else:
        # Local fallback keeps the endpoint runnable if key is not configured.
        provider = "estimated_fallback"
        km = _haversine_km(from_hospital.lat, from_hospital.lng, to_hospital.lat, to_hospital.lng)
        distance_meters = int(km * 1000)
        duration_seconds = int((km / 35.0) * 3600)
        payload = {"method": "haversine", "assumed_speed_kmph": 35.0}

    cached_row = upsert_eta_cache(
        db,
        from_hospital_id=from_hospital_id,
        to_hospital_id=to_hospital_id,
        distance_meters=distance_meters,
        duration_seconds=duration_seconds,
        provider_payload=payload,
    )
    cached_row.provider = provider
    db.commit()
    db.refresh(cached_row)

    maps_deep_link = (
        "https://www.google.com/maps/dir/?api=1"
        f"&origin={from_hospital.lat},{from_hospital.lng}"
        f"&destination={to_hospital.lat},{to_hospital.lng}"
        "&travelmode=driving"
    )
    return {
        "from_hospital_id": from_hospital_id,
        "to_hospital_id": to_hospital_id,
        "distance_meters": distance_meters,
        "duration_seconds": duration_seconds,
        "source": "fresh",
        "provider": provider,
        "maps_deep_link": maps_deep_link,
        "expires_at": cached_row.expires_at.isoformat(),
    }


@router.get("/maps/cache/stats")
def get_distance_cache_stats(db: Session = Depends(get_db)) -> dict:
    """Get statistics about the distance cache."""
    return get_cache_stats(db)


@router.post("/maps/cache/cleanup")
def cleanup_distance_cache(db: Session = Depends(get_db)) -> dict:
    """Remove expired cache entries."""
    deleted_count = cleanup_expired_cache(db)
    return {"deleted_entries": deleted_count, "message": f"Cleaned up {deleted_count} expired cache entries"}


@router.post("/maps/cache/preload")
def preload_distance_cache(
    hospital_ids: list[int] = Query(..., description="List of hospital IDs to preload routes for"),
    db: Session = Depends(get_db),
) -> dict:
    """Preload cache for common hospital routes."""
    result = preload_common_routes(db, hospital_ids)
    return result


@router.get("/maps/route")
async def get_route(
    from_hospital_id: int = Query(..., ge=1),
    to_hospital_id: int = Query(..., ge=1),
    db: Session = Depends(get_db),
) -> dict:
    """
    Proxy OpenRouteService directions server-side to avoid CORS/firewall issues.
    Returns a GeoJSON-like object with a list of [lat, lng] coordinate pairs.
    Falls back to a two-point straight line if ORS is unavailable.
    """
    if from_hospital_id == to_hospital_id:
        raise HTTPException(status_code=400, detail="from_hospital_id and to_hospital_id must differ.")

    from_hospital = db.get(Hospital, from_hospital_id)
    to_hospital = db.get(Hospital, to_hospital_id)
    if not from_hospital or not to_hospital:
        raise HTTPException(status_code=404, detail="Hospital not found.")
    if (
        from_hospital.lat is None
        or from_hospital.lng is None
        or to_hospital.lat is None
        or to_hospital.lng is None
    ):
        raise HTTPException(status_code=400, detail="Both hospitals require lat/lng coordinates.")

    def straight_line_response(reason: str) -> dict:
        return {
            "source": "straight_line",
            "reason": reason,
            "coordinates": [
                [from_hospital.lat, from_hospital.lng],
                [to_hospital.lat, to_hospital.lng],
            ],
        }

    if not settings.openrouteservice_api_key:
        return straight_line_response("no_api_key")

    ors_url = (
        f"https://api.openrouteservice.org/v2/directions/driving-car"
        f"?api_key={settings.openrouteservice_api_key}"
        f"&start={from_hospital.lng},{from_hospital.lat}"
        f"&end={to_hospital.lng},{to_hospital.lat}"
    )

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(ors_url)

        if resp.status_code != 200:
            logging.warning("ORS returned %s: %s", resp.status_code, resp.text[:200])
            return straight_line_response(f"ors_error_{resp.status_code}")

        data = resp.json()
        features = data.get("features", [])
        if not features:
            return straight_line_response("ors_no_features")

        # ORS returns [lng, lat] — convert to [lat, lng] for Leaflet
        coords = features[0]["geometry"]["coordinates"]
        leaflet_coords = [[c[1], c[0]] for c in coords]

        return {
            "source": "openrouteservice",
            "coordinates": leaflet_coords,
        }

    except Exception as exc:
        logging.error("ORS proxy error: %s", exc)
        return straight_line_response("ors_timeout_or_error")


def _units_for_group(row: InventorySnapshot, blood_group: str) -> int:
    if blood_group == "A+":
        return row.units_a_pos
    if blood_group == "A-":
        return row.units_a_neg
    if blood_group == "B+":
        return row.units_b_pos
    if blood_group == "B-":
        return row.units_b_neg
    if blood_group == "O+":
        return row.units_o_pos
    if blood_group == "O-":
        return row.units_o_neg
    if blood_group == "AB+":
        return row.units_ab_pos
    return row.units_ab_neg


@router.get("/recommendations")
async def get_recommendations(
    requester_hospital_id: int = Query(..., ge=1),
    blood_group: str = Query(...),
    units: int = Query(..., ge=1),
    emergency: bool = Query(False),
    db: Session = Depends(get_db),
) -> list[dict]:
    if blood_group not in BLOOD_GROUP_SET:
        raise HTTPException(status_code=400, detail="Invalid blood group.")

    requester = db.get(Hospital, requester_hospital_id)
    if not requester:
        raise HTTPException(status_code=404, detail="Requester hospital not found.")

    latest_rows = db.scalars(select(InventorySnapshot).order_by(InventorySnapshot.snapshot_date.desc())).all()
    latest_by_hospital: dict[int, InventorySnapshot] = {}
    for row in latest_rows:
        if row.hospital_id not in latest_by_hospital:
            latest_by_hospital[row.hospital_id] = row

    base_candidates: list[dict] = []
    for hospital_id, snapshot in latest_by_hospital.items():
        if hospital_id == requester_hospital_id:
            continue
        hospital = db.get(Hospital, hospital_id)
        if not hospital:
            continue
        available = _units_for_group(snapshot, blood_group)
        if available < units:
            continue
        base_candidates.append(
            {
                "hospital": hospital,
                "snapshot_date": str(snapshot.snapshot_date),
                "available_units": available,
                "same_district": hospital.district_id == requester.district_id,
            }
        )

    in_district = [c for c in base_candidates if c["same_district"]]
    selected = in_district if in_district else base_candidates
    used_cross_district = not in_district

    if used_cross_district and not emergency and base_candidates and not in_district:
        # Allowed by policy: cross-district when no in-district donor qualifies.
        pass
    if emergency:
        selected = base_candidates

    enriched: list[dict] = []
    for c in selected:
        to_hospital: Hospital = c["hospital"]
        try:
            eta = await get_eta(
                from_hospital_id=requester_hospital_id,
                to_hospital_id=to_hospital.id,
                db=db,
            )
        except Exception:
            continue
        enriched.append(
            {
                "hospital_id": to_hospital.id,
                "hospital_name": to_hospital.name,
                "hospital_code": to_hospital.hospital_code,
                "district_id": to_hospital.district_id,
                "available_units": c["available_units"],
                "snapshot_date": c["snapshot_date"],
                "distance_meters": eta["distance_meters"],
                "duration_seconds": eta["duration_seconds"],
                "maps_deep_link": eta.get("maps_deep_link"),
                "same_district": c["same_district"],
                "fallback_reason": (
                    "cross_district_emergency"
                    if emergency and not c["same_district"]
                    else "cross_district_no_in_district_match"
                    if used_cross_district and not c["same_district"]
                    else None
                ),
            }
        )

    enriched.sort(key=lambda x: x["duration_seconds"])
    return enriched[:10]


# ── Lead capture ────────────────────────────────────────────────────────────


class LeadIn(_PydanticBase):
    name: str
    hospital: str
    district: str
    email: str
    phone: str
    message: str


_lead_logger = logging.getLogger("rakta.leads")


@router.post("/leads")
def capture_lead(payload: LeadIn) -> dict:
    """Capture a pilot-request lead from the landing page contact form."""
    _lead_logger.info(
        "New pilot lead | name=%s | hospital=%s | district=%s | email=%s",
        payload.name,
        payload.hospital,
        payload.district,
        payload.email,
    )
    return {"ok": True, "message": "Lead received. We will be in touch within 24 hours."}
