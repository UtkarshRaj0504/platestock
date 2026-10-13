from typing import Optional
from pydantic import BaseModel
from datetime import datetime

class ForecastRecordBase(BaseModel):
    ingredient_id: int
    target_date: datetime
    predicted_qty: float
    model_used: str

class ForecastRecordInDBBase(ForecastRecordBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class ForecastRecord(ForecastRecordInDBBase):
    pass
