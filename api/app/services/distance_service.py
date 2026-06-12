from datetime import datetime, timedelta, timezone

from sqlalchemy import select, delete
from sqlalchemy.orm import Session

from app.models.entities import DistanceCache

CACHE_TTL_DAYS = 30


def get_cached_eta(
    db: Session, from_hospital_id: int, to_hospital_id: int, travel_mode: str = "driving"
) -> DistanceCache | None:
    stmt = select(DistanceCache).where(
        DistanceCache.from_hospital_id == from_hospital_id,
        DistanceCache.to_hospital_id == to_hospital_id,
        DistanceCache.travel_mode == travel_mode,
    )
    row = db.scalar(stmt)
    if row and row.expires_at > datetime.now(timezone.utc):
        return row
    return None


def upsert_eta_cache(
    db: Session,
    *,
    from_hospital_id: int,
    to_hospital_id: int,
    distance_meters: int,
    duration_seconds: int,
    provider_payload: dict,
    travel_mode: str = "driving",
) -> DistanceCache:
    now = datetime.now(timezone.utc)
    expires = now + timedelta(days=CACHE_TTL_DAYS)
    row = db.scalar(
        select(DistanceCache).where(
            DistanceCache.from_hospital_id == from_hospital_id,
            DistanceCache.to_hospital_id == to_hospital_id,
            DistanceCache.travel_mode == travel_mode,
        )
    )
    if not row:
        row = DistanceCache(
            from_hospital_id=from_hospital_id,
            to_hospital_id=to_hospital_id,
            travel_mode=travel_mode,
            distance_meters=distance_meters,
            duration_seconds=duration_seconds,
            provider_payload=provider_payload,
            fetched_at=now,
            expires_at=expires,
        )
        db.add(row)
    else:
        row.distance_meters = distance_meters
        row.duration_seconds = duration_seconds
        row.provider_payload = provider_payload
        row.fetched_at = now
        row.expires_at = expires

    db.commit()
    db.refresh(row)
    return row


def cleanup_expired_cache(db: Session) -> int:
    """Remove expired cache entries and return count of deleted records."""
    stmt = delete(DistanceCache).where(DistanceCache.expires_at <= datetime.now(timezone.utc))
    result = db.execute(stmt)
    db.commit()
    return result.rowcount


def get_cache_stats(db: Session) -> dict:
    """Get statistics about the distance cache."""
    total_entries = db.scalar(select(DistanceCache).count()) or 0
    expired_entries = db.scalar(
        select(DistanceCache).where(DistanceCache.expires_at <= datetime.now(timezone.utc)).count()
    ) or 0
    
    return {
        "total_entries": total_entries,
        "expired_entries": expired_entries,
        "active_entries": total_entries - expired_entries,
        "cache_ttl_days": CACHE_TTL_DAYS,
    }


def preload_common_routes(db: Session, hospital_ids: list[int]) -> dict:
    """Preload cache for common hospital routes (all pairs)."""
    from app.models.entities import Hospital
    
    hospitals = db.execute(
        select(Hospital).where(Hospital.id.in_(hospital_ids))
    ).scalars().all()
    
    preloaded_count = 0
    for i, from_hosp in enumerate(hospitals):
        for to_hosp in hospitals[i+1:]:  # Avoid duplicates
            # Check if already cached
            existing = get_cached_eta(db, from_hosp.id, to_hosp.id)
            if existing:
                continue
                
            # Use haversine as fallback for preloading
            km = _haversine_km(from_hosp.lat, from_hosp.lng, to_hosp.lat, to_hosp.lng)
            distance_meters = int(km * 1000)
            duration_seconds = int((km / 35.0) * 3600)  # 35 km/h average speed
            
            upsert_eta_cache(
                db,
                from_hospital_id=from_hosp.id,
                to_hospital_id=to_hosp.id,
                distance_meters=distance_meters,
                duration_seconds=duration_seconds,
                provider_payload={"method": "haversine_preload"},
            )
            preloaded_count += 1
    
    return {"preloaded_routes": preloaded_count}


def _haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Calculate distance between two points using haversine formula."""
    import math
    
    if None in (lat1, lng1, lat2, lng2):
        return 0.0
    
    r = 6371.0  # Earth radius in km
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return r * c
