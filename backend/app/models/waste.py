from enum import Enum
from datetime import datetime
from sqlalchemy import Column, Integer, Float, DateTime, ForeignKey, Enum as SQLAlchemyEnum, String
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base

class WasteReason(str, Enum):
    SPOILED = "spoiled"
    EXPIRED = "expired"
    DAMAGED = "damaged"
    OTHER = "other"

class RiskLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"

class WasteRecord(Base):
    __tablename__ = "waste_records"

    id = Column(Integer, primary_key=True, index=True)
    batch_id = Column(Integer, ForeignKey("ingredient_batches.id"), nullable=False)
    quantity = Column(Float, nullable=False)
    reason = Column(SQLAlchemyEnum(WasteReason), nullable=False)
    recorded_at = Column(DateTime, server_default=func.now())
    notes = Column(String, nullable=True)

    batch = relationship("IngredientBatch")

class WasteRiskAssessment(Base):
    __tablename__ = "waste_risk_assessments"

    id = Column(Integer, primary_key=True, index=True)
    ingredient_id = Column(Integer, ForeignKey("ingredients.id"), nullable=False)
    risk_level = Column(SQLAlchemyEnum(RiskLevel), nullable=False)
    assessed_at = Column(DateTime, server_default=func.now())
    notes = Column(String, nullable=True)

    ingredient = relationship("Ingredient")
