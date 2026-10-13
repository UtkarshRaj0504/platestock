from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime
from app.models.inventory import IngredientCategory, BatchStatus

# Ingredient Schemas
class IngredientBase(BaseModel):
    name: str
    category: IngredientCategory
    unit: str
    min_stock: float = 0.0
    safety_stock: float = 0.0
    cost_reference: float = 0.0
    active: bool = True

class IngredientCreate(IngredientBase):
    pass

class IngredientUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[IngredientCategory] = None
    unit: Optional[str] = None
    min_stock: Optional[float] = None
    safety_stock: Optional[float] = None
    cost_reference: Optional[float] = None
    active: Optional[bool] = None

class IngredientInDBBase(IngredientBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class Ingredient(IngredientInDBBase):
    usable_stock: Optional[float] = 0.0


# Batch Schemas
class IngredientBatchBase(BaseModel):
    ingredient_id: int
    batch_number: str
    received_qty: float
    remaining_qty: float
    receipt_date: Optional[datetime] = None
    expiry_date: Optional[datetime] = None
    unit_cost: float
    status: BatchStatus = BatchStatus.AVAILABLE

class IngredientBatchCreate(IngredientBatchBase):
    pass

class BatchReceipt(BaseModel):
    batch_number: str
    received_qty: float
    remaining_qty: float
    expiry_date: Optional[datetime] = None
    unit_cost: float

class IngredientBatchUpdate(BaseModel):
    remaining_qty: Optional[float] = None
    expiry_date: Optional[datetime] = None
    status: Optional[BatchStatus] = None

class ConsumptionCreate(BaseModel):
    quantity: float

class IngredientBatchInDBBase(IngredientBatchBase):
    id: int
    receipt_date: datetime

    class Config:
        from_attributes = True

class IngredientBatch(IngredientBatchInDBBase):
    pass

class IngredientHistoryBase(BaseModel):
    ingredient_id: int
    type: str
    quantity: float
    date: datetime
    details: Optional[str] = None

class IngredientHistory(IngredientHistoryBase):
    id: int

    class Config:
        from_attributes = True
