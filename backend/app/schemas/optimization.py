from pydantic import BaseModel
from typing import Dict, Any, List, Optional
from datetime import datetime
from app.models.optimization import OptimizationStatus

class OptimizationCandidateBase(BaseModel):
    recipe_id: int
    score: float

class OptimizationCandidate(OptimizationCandidateBase):
    id: int
    run_id: int

    class Config:
        from_attributes = True

class MenuOptimizationRunBase(BaseModel):
    constraints: Dict[str, Any]

class MenuOptimizationRunCreate(MenuOptimizationRunBase):
    pass

class MenuOptimizationRun(MenuOptimizationRunBase):
    id: int
    created_at: datetime
    status: OptimizationStatus
    candidates: List[OptimizationCandidate] = []

    class Config:
        from_attributes = True
