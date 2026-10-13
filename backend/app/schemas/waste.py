from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from app.models.waste import WasteReason, RiskLevel

class WasteRecordBase(BaseModel):
    batch_id: int
    quantity: float
    reason: WasteReason
    notes: Optional[str] = None

class WasteRecordCreate(WasteRecordBase):
    pass

class WasteRecord(WasteRecordBase):
    id: int
    recorded_at: datetime
    class Config:
        from_attributes = True

class WasteRiskAssessmentBase(BaseModel):
    ingredient_id: int
    risk_level: RiskLevel
    notes: Optional[str] = None

class WasteRiskAssessmentCreate(WasteRiskAssessmentBase):
    pass

class WasteRiskAssessment(WasteRiskAssessmentBase):
    id: int
    assessed_at: datetime
    class Config:
        from_attributes = True
