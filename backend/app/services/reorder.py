from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.models.inventory import Ingredient, IngredientBatch, BatchStatus
from app.models.recipe import ScheduledMeal, Recipe
from sqlalchemy import func

def get_usable_stock(db: Session, ingredient_id: int) -> float:
    return db.query(func.sum(IngredientBatch.remaining_qty)).filter(
        IngredientBatch.ingredient_id == ingredient_id,
        IngredientBatch.status == BatchStatus.AVAILABLE
    ).scalar() or 0.0

def get_forecast_demand(db: Session) -> Dict[int, float]:
    demand_map = {}
    scheduled_meals = db.query(ScheduledMeal).all()

    for meal in scheduled_meals:
        recipe = db.query(Recipe).filter(Recipe.id == meal.recipe_id).first()
        if not recipe or not recipe.serving_basis:
            continue

        factor = meal.expected_diners / recipe.serving_basis
        for ing in recipe.ingredients:
            ingredient_id = ing.ingredient_id
            required_qty = ing.required_qty * factor
            demand_map[ingredient_id] = demand_map.get(ingredient_id, 0.0) + required_qty

    return demand_map

def get_reorder_recommendations(db: Session) -> List[Dict[str, Any]]:
    ingredients = db.query(Ingredient).filter(Ingredient.active == True).all()
    forecast_demand = get_forecast_demand(db)

    recommendations = []

    for ing in ingredients:
        usable_stock = get_usable_stock(db, ing.id)
        demand = round(forecast_demand.get(ing.id, 0.0), 2)
        threshold = ing.min_stock if ing.min_stock > 0 else ing.safety_stock

        # Suggested quantity = max(0, forecast demand + required safety stock − usable stock)
        shortage = max(0.0, round(demand + ing.safety_stock - usable_stock, 2))

        # Reorder triggered if usable_stock <= threshold or shortage > 0
        if usable_stock <= threshold or shortage > 0:
            suggested_qty = shortage if shortage > 0 else round(ing.safety_stock * 1.5, 2)
            unit_cost = ing.cost_reference if ing.cost_reference > 0 else 5.0
            estimated_cost = round(suggested_qty * unit_cost, 2)

            if usable_stock <= 0:
                urgency = "CRITICAL"
                reason = f"Stock depleted (0 {ing.unit}). Immediate order needed to cover {demand} {ing.unit} demand."
            elif usable_stock < threshold * 0.5:
                urgency = "HIGH"
                reason = f"Stock ({usable_stock} {ing.unit}) is critically below safety threshold ({threshold} {ing.unit})."
            elif shortage > 0:
                urgency = "MEDIUM"
                reason = f"Current stock ({usable_stock} {ing.unit}) cannot fulfill upcoming planned demand ({demand} {ing.unit}) + safety buffer."
            else:
                urgency = "LOW"
                reason = f"Stock ({usable_stock} {ing.unit}) has breached minimum buffer ({threshold} {ing.unit})."

            recommendations.append({
                "ingredient_id": ing.id,
                "ingredient_name": ing.name,
                "category": ing.category.value if hasattr(ing.category, 'value') else str(ing.category),
                "usable_stock": usable_stock,
                "safety_stock": ing.safety_stock,
                "planned_demand": demand,
                "suggested_qty": suggested_qty,
                "unit": ing.unit,
                "unit_cost": unit_cost,
                "estimated_cost": estimated_cost,
                "urgency": urgency,
                "reason": reason,
                "lead_time_days": 2
            })

    # Sort by urgency: CRITICAL first, then HIGH, MEDIUM, LOW
    urgency_order = {"CRITICAL": 0, "HIGH": 1, "MEDIUM": 2, "LOW": 3}
    recommendations.sort(key=lambda x: urgency_order.get(x["urgency"], 4))
    return recommendations
