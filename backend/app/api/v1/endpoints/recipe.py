from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any

from app.api import deps
from app.api.deps import get_db
from app.schemas.recipe import Recipe, RecipeCreate, ScheduledMeal, ScheduledMealCreate
from app.services import recipe as recipe_service

router = APIRouter()

@router.get("/", response_model=List[Recipe])
def read_recipes(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100
) -> List[Recipe]:
    return recipe_service.get_recipes(db, skip=skip, limit=limit)

@router.post("/", response_model=Recipe, status_code=status.HTTP_201_CREATED)
def create_recipe(
    *,
    db: Session = Depends(get_db),
    recipe_in: RecipeCreate,
    current_user = Depends(deps.require_admin)
) -> Recipe:
    return recipe_service.create_recipe(db=db, recipe_in=recipe_in)

@router.get("/meals", response_model=List[ScheduledMeal])
def read_meals(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100
) -> List[ScheduledMeal]:
    return recipe_service.get_scheduled_meals(db, skip=skip, limit=limit)

@router.post("/meals", response_model=ScheduledMeal, status_code=status.HTTP_201_CREATED)
def create_meal(
    *,
    db: Session = Depends(get_db),
    meal_in: ScheduledMealCreate
) -> ScheduledMeal:
    return recipe_service.create_scheduled_meal(db=db, meal_in=meal_in)

@router.get("/meals/{meal_id}/requirements")
def read_meal_requirements(
    *,
    db: Session = Depends(get_db),
    meal_id: int
) -> Dict[str, Any]:
    requirements = recipe_service.get_meal_requirements(db, meal_id=meal_id)
    if not requirements:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Meal not found or has no requirements"
        )
    return requirements

@router.post("/meals/{meal_id}/serve")
def serve_scheduled_meal(
    *,
    db: Session = Depends(get_db),
    meal_id: int
) -> Dict[str, Any]:
    result = recipe_service.serve_meal(db, meal_id=meal_id)
    if not result.get("success"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result.get("message")
        )
    return result

@router.get("/{id}", response_model=Recipe)
def read_recipe(
    *,
    db: Session = Depends(get_db),
    id: int
) -> Recipe:
    recipe = recipe_service.get_recipe(db, recipe_id=id)
    if not recipe:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recipe not found"
        )
    return recipe

@router.delete("/{id}")
def delete_recipe(
    *,
    db: Session = Depends(get_db),
    id: int,
    current_user = Depends(deps.require_admin)
):
    success = recipe_service.delete_recipe(db, recipe_id=id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recipe not found"
        )
    return {"message": "Recipe deleted successfully"}
