from enum import Enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Enum as SQLAlchemyEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base

class IngredientCategory(str, Enum):
    PRODUCE = "produce"
    MEAT = "meat"
    DAIRY = "dairy"
    PANTRY = "pantry"
    GENERAL = "general"

class BatchStatus(str, Enum):
    AVAILABLE = "available"
    DEPLETED = "depleted"
    EXPIRED = "expired"

class Ingredient(Base):
    __tablename__ = "ingredients"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, unique=True, index=True)
    category = Column(SQLAlchemyEnum(IngredientCategory), nullable=False)
    unit = Column(String, nullable=False)
    min_stock = Column(Float, nullable=False, default=0.0)
    safety_stock = Column(Float, nullable=False, default=0.0)
    cost_reference = Column(Float, nullable=False, default=0.0)
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    batches = relationship("IngredientBatch", back_populates="ingredient")

class IngredientBatch(Base):
    __tablename__ = "ingredient_batches"

    id = Column(Integer, primary_key=True, index=True)
    ingredient_id = Column(Integer, ForeignKey("ingredients.id"), nullable=False)
    batch_number = Column(String, nullable=False, index=True)
    received_qty = Column(Float, nullable=False)
    remaining_qty = Column(Float, nullable=False)
    receipt_date = Column(DateTime, default=func.now())
    expiry_date = Column(DateTime, nullable=True)
    unit_cost = Column(Float, nullable=False)
    status = Column(SQLAlchemyEnum(BatchStatus), default=BatchStatus.AVAILABLE, nullable=False)

    ingredient = relationship("Ingredient", back_populates="batches")

class IngredientHistory(Base):
    __tablename__ = "ingredient_history"

    id = Column(Integer, primary_key=True, index=True)
    ingredient_id = Column(Integer, ForeignKey("ingredients.id"), nullable=False)
    type = Column(String, nullable=False) # 'receipt' or 'consumption'
    quantity = Column(Float, nullable=False)
    date = Column(DateTime, default=func.now())
    details = Column(String, nullable=True) # e.g. batch number

    ingredient = relationship("Ingredient")

