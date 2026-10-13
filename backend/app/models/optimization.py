from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON, Enum as SQLAlchemyEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from enum import Enum
from app.db.session import Base

class OptimizationStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"

class MenuOptimizationRun(Base):
    __tablename__ = "menu_optimization_runs"

    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime, server_default=func.now())
    constraints = Column(JSON, nullable=False)
    status = Column(SQLAlchemyEnum(OptimizationStatus), default=OptimizationStatus.PENDING)

    candidates = relationship("MenuOptimizationCandidate", back_populates="run")

class MenuOptimizationCandidate(Base):
    __tablename__ = "menu_optimization_candidates"

    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(Integer, ForeignKey("menu_optimization_runs.id"), nullable=False)
    recipe_id = Column(Integer, ForeignKey("recipes.id"), nullable=False)
    score = Column(Float, nullable=False)

    run = relationship("MenuOptimizationRun", back_populates="candidates")
    recipe = relationship("Recipe")
