from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime
from app.models.recipe import MealType, ScheduledMealStatus

# Recipe Ingredient Schemas
class RecipeIngredientBase(BaseModel):
    recipe_id: int
    ingredient_id: int
    required_qty: float
    unit: str

class RecipeIngredientItemCreate(BaseModel):
    ingredient_id: int
    required_qty: float
    unit: str

class RecipeIngredientCreate(RecipeIngredientBase):
    pass

class RecipeIngredient(RecipeIngredientBase):
    id: int

    class Config:
        from_attributes = True

# Recipe Schemas
class RecipeBase(BaseModel):
    name: str
    description: Optional[str] = None
    serving_basis: int = 1
    dietary_tags: Optional[str] = None
    active: bool = True

class RecipeCreate(RecipeBase):
    ingredients: List[RecipeIngredientItemCreate] = []


class RecipeUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    serving_basis: Optional[int] = None
    dietary_tags: Optional[str] = None
    active: Optional[bool] = None

class Recipe(RecipeBase):
    id: int
    ingredients: List[RecipeIngredient] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Scheduled Meal Schemas
class ScheduledMealBase(BaseModel):
    meal_date: datetime
    meal_type: MealType
    expected_diners: int = 1
    recipe_id: int
    status: ScheduledMealStatus = ScheduledMealStatus.PLANNED

class ScheduledMealCreate(ScheduledMealBase):
    pass

class ScheduledMealUpdate(BaseModel):
    meal_date: Optional[datetime] = None
    meal_type: Optional[MealType] = None
    expected_diners: Optional[int] = None
    status: Optional[ScheduledMealStatus] = None

class ScheduledMeal(ScheduledMealBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
