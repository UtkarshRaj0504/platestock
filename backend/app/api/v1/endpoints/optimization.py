from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Dict, Any
from pydantic import BaseModel
from datetime import datetime

from app.api.deps import get_db
from app.services import optimization as optimization_service
from app.models.recipe import ScheduledMeal, ScheduledMealStatus, MealType

router = APIRouter()

class OptimizationRequest(BaseModel):
    meal_date: str
    meal_type: str = "lunch"
    diners: int = 150
    max_budget_per_serving: float = 4.0
    dietary_filter: str = "all"

class ScheduleCandidateRequest(BaseModel):
    recipe_id: int
    meal_date: str
    meal_type: str
    expected_diners: int

@router.post("/run")
def run_optimization(
    request: OptimizationRequest,
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    return optimization_service.run_menu_optimization(
        db=db,
        meal_date=request.meal_date,
        meal_type=request.meal_type,
        diners=request.diners,
        max_budget_per_serving=request.max_budget_per_serving,
        dietary_filter=request.dietary_filter
    )

@router.post("/schedule-candidate", status_code=status.HTTP_201_CREATED)
def schedule_optimized_candidate(
    request: ScheduleCandidateRequest,
    db: Session = Depends(get_db)
):
    try:
        parsed_date = datetime.strptime(request.meal_date, "%Y-%m-%d")
    except Exception:
        parsed_date = datetime.now()

    meal = ScheduledMeal(
        recipe_id=request.recipe_id,
        meal_date=parsed_date,
        meal_type=MealType(request.meal_type.lower()) if request.meal_type.lower() in [m.value for m in MealType] else MealType.LUNCH,
        expected_diners=request.expected_diners,
        status=ScheduledMealStatus.PLANNED
    )
    db.add(meal)
    db.commit()
    db.refresh(meal)

    return {
        "success": True,
        "meal_id": meal.id,
        "message": f"Successfully approved and scheduled recipe #{request.recipe_id} for {request.meal_date} ({request.meal_type})"
    }
