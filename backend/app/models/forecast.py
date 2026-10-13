from datetime import datetime
from sqlalchemy import Column, Integer, Float, DateTime, ForeignKey, String
from app.db.session import Base
from sqlalchemy.sql import func

class ForecastRecord(Base):
    __tablename__ = "forecast_records"

    id = Column(Integer, primary_key=True, index=True)
    ingredient_id = Column(Integer, ForeignKey("ingredients.id"), nullable=False)
    target_date = Column(DateTime, nullable=False)
    predicted_qty = Column(Float, nullable=False)
    model_used = Column(String, nullable=False)
    created_at = Column(DateTime, server_default=func.now())
