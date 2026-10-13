from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from app.models.recipe import Recipe, RecipeIngredient, ScheduledMeal, ScheduledMealStatus
from app.models.inventory import Ingredient
from app.schemas.recipe import RecipeCreate, RecipeUpdate, ScheduledMealCreate, ScheduledMealUpdate
from app.services.inventory import consume_stock

# Recipe CRUD
def create_recipe(db: Session, recipe_in: RecipeCreate) -> Recipe:
    db_recipe = Recipe(
        name=recipe_in.name,
        description=recipe_in.description,
        serving_basis=recipe_in.serving_basis,
        dietary_tags=recipe_in.dietary_tags,
        active=recipe_in.active
    )
    db.add(db_recipe)
    db.flush()

    for ing in recipe_in.ingredients:
        db_ing = RecipeIngredient(
            recipe_id=db_recipe.id,
            ingredient_id=ing.ingredient_id,
            required_qty=ing.required_qty,
            unit=ing.unit
        )
        db.add(db_ing)

    db.commit()
    db.refresh(db_recipe)
    return db_recipe

def get_recipes(db: Session, skip: int = 0, limit: int = 100) -> List[Recipe]:
    return db.query(Recipe).filter(Recipe.active == True).offset(skip).limit(limit).all()

def get_recipe(db: Session, recipe_id: int) -> Optional[Recipe]:
    return db.query(Recipe).filter(Recipe.id == recipe_id).first()

def delete_recipe(db: Session, recipe_id: int) -> bool:
    recipe = db.query(Recipe).filter(Recipe.id == recipe_id).first()
    if not recipe:
        return False
    # Soft delete
    recipe.active = False
    db.commit()
    return True

# Scheduled Meal CRUD
def create_scheduled_meal(db: Session, meal_in: ScheduledMealCreate) -> ScheduledMeal:
    db_meal = ScheduledMeal(**meal_in.model_dump())
    db.add(db_meal)
    db.commit()
    db.refresh(db_meal)
    return db_meal

def get_scheduled_meals(db: Session, skip: int = 0, limit: int = 100) -> List[ScheduledMeal]:
    return db.query(ScheduledMeal).order_by(ScheduledMeal.meal_date.desc()).offset(skip).limit(limit).all()

def get_scheduled_meal(db: Session, meal_id: int) -> Optional[ScheduledMeal]:
    return db.query(ScheduledMeal).filter(ScheduledMeal.id == meal_id).first()

def get_meal_requirements(db: Session, meal_id: int) -> Dict[str, Any]:
    meal = get_scheduled_meal(db, meal_id)
    if not meal:
        return {}

    recipe = get_recipe(db, meal.recipe_id)
    if not recipe:
        return {}

    factor = meal.expected_diners / recipe.serving_basis
    requirements = []

    from app.services.inventory import get_usable_stock

    for ing in recipe.ingredients:
        ingredient = db.query(Ingredient).filter(Ingredient.id == ing.ingredient_id).first()
        ing_name = ingredient.name if ingredient else f"Ingredient #{ing.ingredient_id}"
        required_qty = round(ing.required_qty * factor, 2)
        usable_stock = get_usable_stock(db, ing.ingredient_id) if ingredient else 0.0

        requirements.append({
            "ingredient_id": ing.ingredient_id,
            "ingredient_name": ing_name,
            "required_qty": required_qty,
            "unit": ing.unit,
            "usable_stock": usable_stock,
            "shortage": max(0.0, round(required_qty - usable_stock, 2))
        })

    return {
        "meal_id": meal.id,
        "meal_date": meal.meal_date.isoformat(),
        "meal_type": meal.meal_type.value if hasattr(meal.meal_type, 'value') else str(meal.meal_type),
        "recipe_name": recipe.name,
        "expected_diners": meal.expected_diners,
        "items": requirements
    }

def serve_meal(db: Session, meal_id: int) -> Dict[str, Any]:
    meal = get_scheduled_meal(db, meal_id)
    if not meal:
        return {"success": False, "message": "Meal not found"}
    if meal.status == ScheduledMealStatus.PREPARED:
        return {"success": False, "message": "Meal has already been prepared/served"}

    req_data = get_meal_requirements(db, meal_id)
    items = req_data.get("items", [])

    # Verify if enough stock exists for all items
    shortages = [item for item in items if item["shortage"] > 0]
    if shortages:
        return {
            "success": False,
            "message": f"Cannot serve meal due to shortages: {', '.join([s['ingredient_name'] for s in shortages])}"
        }

    # Deduct each ingredient using FEFO
    for item in items:
        consume_stock(
            db,
            ingredient_id=item["ingredient_id"],
            quantity=item["required_qty"],
            notes=f"Served meal #{meal.id} ({meal.recipe.name if meal.recipe else 'Meal'})"
        )

    meal.status = ScheduledMealStatus.PREPARED
    db.commit()
    return {"success": True, "message": f"Meal #{meal.id} marked as prepared. Stock successfully deducted via FEFO."}
