from datetime import date

from pydantic import BaseModel, Field, field_validator

from app.models.entities import BloodGroup


ALL_BLOOD_GROUPS = {bg.value for bg in BloodGroup}


class InventoryRow(BaseModel):
    blood_group: BloodGroup
    units: int = Field(ge=0)


class InventoryManualIn(BaseModel):
    hospital_id: int
    snapshot_date: date
    rows: list[InventoryRow]

    @field_validator("rows")
    @classmethod
    def validate_all_groups(cls, rows: list[InventoryRow]) -> list[InventoryRow]:
        received = {r.blood_group.value for r in rows}
        if received != ALL_BLOOD_GROUPS:
            raise ValueError("Rows must contain all 8 blood groups exactly once.")
        if len(rows) != 8:
            raise ValueError("Exactly 8 rows are required.")
        return rows


class InventoryLatestOut(BaseModel):
    hospital_id: int
    snapshot_date: date
    units: dict[str, int]
