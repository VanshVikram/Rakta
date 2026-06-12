from pydantic import BaseModel, Field

from app.models.entities import BloodGroup, TransferStatus


class TransferCreateIn(BaseModel):
    from_hospital_id: int
    to_hospital_id: int
    blood_group: BloodGroup
    units: int = Field(ge=1)
    created_by_user_id: str


class TransferStatusUpdate(BaseModel):
    status: TransferStatus
    updated_by_user_id: str


class TransferOut(BaseModel):
    id: int
    from_hospital_id: int
    to_hospital_id: int
    blood_group: BloodGroup
    units: int
    status: TransferStatus
