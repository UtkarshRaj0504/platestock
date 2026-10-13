from enum import Enum
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Enum as SQLAlchemyEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base

class MealType(str, Enum):
    BREAKFAST = "breakfast"
    LUNCH = "lunch"
    DINNER = "dinner"
    SNACK = "snack"

class ScheduledMealStatus(str, Enum):
    PLANNED = "planned"
    PREPARED = "prepared"
    CANCELLED = "cancelled"

class Recipe(Base):
    __tablename__ = "recipes"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, unique=True, index=True)
    description = Column(String, nullable=True)
    serving_basis = Column(Integer, nullable=False, default=1)
    dietary_tags = Column(String, nullable=True) # Could be comma-separated or JSON
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    ingredients = relationship("RecipeIngredient", back_populates="recipe")

class RecipeIngredient(Base):
    __tablename__ = "recipe_ingredients"

    id = Column(Integer, primary_key=True, index=True)
    recipe_id = Column(Integer, ForeignKey("recipes.id"), nullable=False)
    ingredient_id = Column(Integer, ForeignKey("ingredients.id"), nullable=False)
    required_qty = Column(Float, nullable=False)
    unit = Column(String, nullable=False)

    recipe = relationship("Recipe", back_populates="ingredients")
    ingredient = relationship("Ingredient")

class ScheduledMeal(Base):
    __tablename__ = "scheduled_meals"

    id = Column(Integer, primary_key=True, index=True)
    meal_date = Column(DateTime, nullable=False, index=True)
    meal_type = Column(SQLAlchemyEnum(MealType), nullable=False)
    expected_diners = Column(Integer, nullable=False, default=1)
    recipe_id = Column(Integer, ForeignKey("recipes.id"), nullable=False)
    status = Column(SQLAlchemyEnum(ScheduledMealStatus), default=ScheduledMealStatus.PLANNED)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    recipe = relationship("Recipe")
