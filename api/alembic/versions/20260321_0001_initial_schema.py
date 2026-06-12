"""initial schema

Revision ID: 20260321_0001
Revises:
Create Date: 2026-03-21 04:10:00.000000
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "20260321_0001"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


blood_group_enum = sa.Enum("A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-", name="bloodgroup")
alert_severity_enum = sa.Enum("safe", "watch", "risk", name="alertseverity")
transfer_status_enum = sa.Enum(
    "requested", "accepted", "dispatched", "received", "closed", name="transferstatus"
)


def upgrade() -> None:
    op.create_table(
        "districts",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("code", sa.String(length=64), nullable=False),
        sa.Column("name", sa.String(length=128), nullable=False),
    )
    op.create_index("ix_districts_code", "districts", ["code"], unique=True)

    op.create_table(
        "hospitals",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("hospital_code", sa.String(length=64), nullable=False),
        sa.Column("district_id", sa.Integer(), sa.ForeignKey("districts.id"), nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("address", sa.Text(), nullable=False),
        sa.Column("lat", sa.Float(), nullable=True),
        sa.Column("lng", sa.Float(), nullable=True),
        sa.Column("active", sa.Boolean(), nullable=False, server_default=sa.true()),
    )
    op.create_index("ix_hospitals_hospital_code", "hospitals", ["hospital_code"], unique=True)
    op.create_index("ix_hospitals_district_id", "hospitals", ["district_id"])

    op.create_table(
        "inventory_snapshots",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("hospital_id", sa.Integer(), sa.ForeignKey("hospitals.id"), nullable=False),
        sa.Column("snapshot_date", sa.Date(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("created_by_user_id", sa.String(length=128), nullable=False),
        sa.Column("units_a_pos", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("units_a_neg", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("units_b_pos", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("units_b_neg", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("units_o_pos", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("units_o_neg", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("units_ab_pos", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("units_ab_neg", sa.Integer(), nullable=False, server_default="0"),
        sa.UniqueConstraint("hospital_id", "snapshot_date", name="uq_hospital_snapshot_day"),
    )
    op.create_index("ix_inventory_snapshots_hospital_id", "inventory_snapshots", ["hospital_id"])
    op.create_index("ix_inventory_snapshots_snapshot_date", "inventory_snapshots", ["snapshot_date"])
    op.create_index("ix_inventory_snapshots_created_at", "inventory_snapshots", ["created_at"])

    op.create_table(
        "forecasts",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("district_id", sa.Integer(), sa.ForeignKey("districts.id"), nullable=False),
        sa.Column("blood_group", blood_group_enum, nullable=False),
        sa.Column("forecast_date", sa.Date(), nullable=False),
        sa.Column("predicted_units", sa.Integer(), nullable=False),
        sa.Column("model_version", sa.String(length=64), nullable=False),
        sa.Column("generated_at", sa.DateTime(), nullable=False),
    )
    op.create_index("ix_forecasts_district_id", "forecasts", ["district_id"])
    op.create_index("ix_forecasts_blood_group", "forecasts", ["blood_group"])
    op.create_index("ix_forecasts_forecast_date", "forecasts", ["forecast_date"])
    op.create_index("ix_forecasts_generated_at", "forecasts", ["generated_at"])

    op.create_table(
        "alerts",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("district_id", sa.Integer(), sa.ForeignKey("districts.id"), nullable=False),
        sa.Column("hospital_id", sa.Integer(), sa.ForeignKey("hospitals.id"), nullable=True),
        sa.Column("blood_group", blood_group_enum, nullable=False),
        sa.Column("severity", alert_severity_enum, nullable=False),
        sa.Column("alert_type", sa.String(length=64), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
    )
    op.create_index("ix_alerts_district_id", "alerts", ["district_id"])
    op.create_index("ix_alerts_hospital_id", "alerts", ["hospital_id"])
    op.create_index("ix_alerts_blood_group", "alerts", ["blood_group"])
    op.create_index("ix_alerts_severity", "alerts", ["severity"])
    op.create_index("ix_alerts_alert_type", "alerts", ["alert_type"])
    op.create_index("ix_alerts_created_at", "alerts", ["created_at"])

    op.create_table(
        "transfers",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("from_hospital_id", sa.Integer(), sa.ForeignKey("hospitals.id"), nullable=False),
        sa.Column("to_hospital_id", sa.Integer(), sa.ForeignKey("hospitals.id"), nullable=False),
        sa.Column("blood_group", blood_group_enum, nullable=False),
        sa.Column("units", sa.Integer(), nullable=False),
        sa.Column("status", transfer_status_enum, nullable=False),
        sa.Column("created_by_user_id", sa.String(length=128), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
    )
    op.create_index("ix_transfers_from_hospital_id", "transfers", ["from_hospital_id"])
    op.create_index("ix_transfers_to_hospital_id", "transfers", ["to_hospital_id"])
    op.create_index("ix_transfers_blood_group", "transfers", ["blood_group"])
    op.create_index("ix_transfers_created_at", "transfers", ["created_at"])

    op.create_table(
        "distance_cache",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("from_hospital_id", sa.Integer(), sa.ForeignKey("hospitals.id"), nullable=False),
        sa.Column("to_hospital_id", sa.Integer(), sa.ForeignKey("hospitals.id"), nullable=False),
        sa.Column("travel_mode", sa.String(length=32), nullable=False),
        sa.Column("distance_meters", sa.Integer(), nullable=False),
        sa.Column("duration_seconds", sa.Integer(), nullable=False),
        sa.Column("provider", sa.String(length=64), nullable=False),
        sa.Column("provider_payload", sa.JSON(), nullable=False),
        sa.Column("fetched_at", sa.DateTime(), nullable=False),
        sa.Column("expires_at", sa.DateTime(), nullable=False),
        sa.UniqueConstraint(
            "from_hospital_id", "to_hospital_id", "travel_mode", name="uq_distance_cache_route"
        ),
    )
    op.create_index("ix_distance_cache_from_hospital_id", "distance_cache", ["from_hospital_id"])
    op.create_index("ix_distance_cache_to_hospital_id", "distance_cache", ["to_hospital_id"])
    op.create_index("ix_distance_cache_fetched_at", "distance_cache", ["fetched_at"])
    op.create_index("ix_distance_cache_expires_at", "distance_cache", ["expires_at"])

    op.create_table(
        "audit_logs",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("actor_user_id", sa.String(length=128), nullable=False),
        sa.Column("action", sa.String(length=64), nullable=False),
        sa.Column("entity_type", sa.String(length=64), nullable=False),
        sa.Column("entity_id", sa.String(length=128), nullable=False),
        sa.Column("details", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
    )
    op.create_index("ix_audit_logs_actor_user_id", "audit_logs", ["actor_user_id"])
    op.create_index("ix_audit_logs_action", "audit_logs", ["action"])
    op.create_index("ix_audit_logs_entity_type", "audit_logs", ["entity_type"])
    op.create_index("ix_audit_logs_entity_id", "audit_logs", ["entity_id"])
    op.create_index("ix_audit_logs_created_at", "audit_logs", ["created_at"])


def downgrade() -> None:
    op.drop_table("audit_logs")
    op.drop_table("distance_cache")
    op.drop_table("transfers")
    op.drop_table("alerts")
    op.drop_table("forecasts")
    op.drop_table("inventory_snapshots")
    op.drop_table("hospitals")
    op.drop_table("districts")
    transfer_status_enum.drop(op.get_bind(), checkfirst=True)
    alert_severity_enum.drop(op.get_bind(), checkfirst=True)
    blood_group_enum.drop(op.get_bind(), checkfirst=True)
