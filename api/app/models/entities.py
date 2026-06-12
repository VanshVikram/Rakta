import enum
from datetime import date, datetime

from sqlalchemy import (
    JSON,
    Boolean,
    Date,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class BloodGroup(str, enum.Enum):
    A_POS = "A+"
    A_NEG = "A-"
    B_POS = "B+"
    B_NEG = "B-"
    O_POS = "O+"
    O_NEG = "O-"
    AB_POS = "AB+"
    AB_NEG = "AB-"


class AlertSeverity(str, enum.Enum):
    SAFE = "safe"
    WATCH = "watch"
    RISK = "risk"


class TransferStatus(str, enum.Enum):
    REQUESTED = "requested"
    ACCEPTED = "accepted"
    DISPATCHED = "dispatched"
    RECEIVED = "received"
    CLOSED = "closed"


class District(Base):
    __tablename__ = "districts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    code: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(128))


class Hospital(Base):
    __tablename__ = "hospitals"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    hospital_code: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    district_id: Mapped[int] = mapped_column(ForeignKey("districts.id"), index=True)
    name: Mapped[str] = mapped_column(String(255))
    address: Mapped[str] = mapped_column(Text())
    lat: Mapped[float | None] = mapped_column(nullable=True)
    lng: Mapped[float | None] = mapped_column(nullable=True)
    active: Mapped[bool] = mapped_column(Boolean, default=True)

    district: Mapped["District"] = relationship()


class InventorySnapshot(Base):
    __tablename__ = "inventory_snapshots"
    __table_args__ = (UniqueConstraint("hospital_id", "snapshot_date", name="uq_hospital_snapshot_day"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    hospital_id: Mapped[int] = mapped_column(ForeignKey("hospitals.id"), index=True)
    snapshot_date: Mapped[date] = mapped_column(Date, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)
    created_by_user_id: Mapped[str] = mapped_column(String(128))
    units_a_pos: Mapped[int] = mapped_column(Integer, default=0)
    units_a_neg: Mapped[int] = mapped_column(Integer, default=0)
    units_b_pos: Mapped[int] = mapped_column(Integer, default=0)
    units_b_neg: Mapped[int] = mapped_column(Integer, default=0)
    units_o_pos: Mapped[int] = mapped_column(Integer, default=0)
    units_o_neg: Mapped[int] = mapped_column(Integer, default=0)
    units_ab_pos: Mapped[int] = mapped_column(Integer, default=0)
    units_ab_neg: Mapped[int] = mapped_column(Integer, default=0)


class Forecast(Base):
    __tablename__ = "forecasts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    district_id: Mapped[int] = mapped_column(ForeignKey("districts.id"), index=True)
    blood_group: Mapped[BloodGroup] = mapped_column(Enum(BloodGroup), index=True)
    forecast_date: Mapped[date] = mapped_column(Date, index=True)
    predicted_units: Mapped[int] = mapped_column(Integer)
    model_version: Mapped[str] = mapped_column(String(64), default="baseline_v1")
    generated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)


class Alert(Base):
    __tablename__ = "alerts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    district_id: Mapped[int] = mapped_column(ForeignKey("districts.id"), index=True)
    hospital_id: Mapped[int | None] = mapped_column(ForeignKey("hospitals.id"), nullable=True, index=True)
    blood_group: Mapped[BloodGroup] = mapped_column(Enum(BloodGroup), index=True)
    severity: Mapped[AlertSeverity] = mapped_column(Enum(AlertSeverity), index=True)
    alert_type: Mapped[str] = mapped_column(String(64), index=True)
    message: Mapped[str] = mapped_column(Text())
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)


class Transfer(Base):
    __tablename__ = "transfers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    from_hospital_id: Mapped[int] = mapped_column(ForeignKey("hospitals.id"), index=True)
    to_hospital_id: Mapped[int] = mapped_column(ForeignKey("hospitals.id"), index=True)
    blood_group: Mapped[BloodGroup] = mapped_column(Enum(BloodGroup), index=True)
    units: Mapped[int] = mapped_column(Integer)
    status: Mapped[TransferStatus] = mapped_column(Enum(TransferStatus), default=TransferStatus.REQUESTED)
    created_by_user_id: Mapped[str] = mapped_column(String(128))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class DistanceCache(Base):
    __tablename__ = "distance_cache"
    __table_args__ = (
        UniqueConstraint(
            "from_hospital_id",
            "to_hospital_id",
            "travel_mode",
            name="uq_distance_cache_route",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    from_hospital_id: Mapped[int] = mapped_column(ForeignKey("hospitals.id"), index=True)
    to_hospital_id: Mapped[int] = mapped_column(ForeignKey("hospitals.id"), index=True)
    travel_mode: Mapped[str] = mapped_column(String(32), default="driving")
    distance_meters: Mapped[int] = mapped_column(Integer)
    duration_seconds: Mapped[int] = mapped_column(Integer)
    provider: Mapped[str] = mapped_column(String(64), default="google_distance_matrix")
    provider_payload: Mapped[dict] = mapped_column(JSON, default=dict)
    fetched_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime, index=True)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    actor_user_id: Mapped[str] = mapped_column(String(128), index=True)
    action: Mapped[str] = mapped_column(String(64), index=True)
    entity_type: Mapped[str] = mapped_column(String(64), index=True)
    entity_id: Mapped[str] = mapped_column(String(128), index=True)
    details: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, index=True)
