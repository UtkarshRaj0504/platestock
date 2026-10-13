from sqlalchemy.orm import Session
from app.models.optimization import MenuOptimizationRun, MenuOptimizationCandidate, OptimizationStatus
from app.models.recipe import Recipe, ScheduledMeal, ScheduledMealStatus, MealType
from app.models.inventory import Ingredient, IngredientBatch, BatchStatus
from app.services.inventory import get_usable_stock, get_expiring_batches
from typing import Dict, Any, List
from datetime import datetime

def run_menu_optimization(
    db: Session,
    meal_date: str,
    meal_type: str,
    diners: int,
    max_budget_per_serving: float = 5.0,
    dietary_filter: str = "all"
) -> Dict[str, Any]:
    """
    Constraint-based heuristic optimizer:
    1. Filters active recipes matching dietary constraints.
    2. Calculates per-serving cost based on reference costs and batch costs.
    3. Identifies expiring ingredients (within 7 days) and rewards candidate recipes that utilize them.
    4. Computes ingredient shortage vs current usable stock.
    5. Calculates weighted multi-objective score:
       Score = 0.4 * (Waste Risk Utilization) + 0.3 * (Budget Adherence) + 0.3 * (Stock Availability)
    """
    recipes = db.query(Recipe).filter(Recipe.active == True).all()
    expiring_batches = get_expiring_batches(db, days=7)
    expiring_ing_ids = set(b.ingredient_id for b in expiring_batches)

    candidates = []

    for recipe in recipes:
        # Check dietary filter
        if dietary_filter.lower() != "all" and recipe.dietary_tags:
            tags = [t.strip().lower() for t in recipe.dietary_tags.split(",")]
            if dietary_filter.lower() not in tags:
                continue

        serving_basis = recipe.serving_basis or 1
        factor = diners / serving_basis

        total_recipe_cost = 0.0
        expiring_ingredients_used = []
        shortages = []
        fully_available = True

        for ing in recipe.ingredients:
            ingredient = db.query(Ingredient).filter(Ingredient.id == ing.ingredient_id).first()
            if not ingredient:
                continue

            needed_qty = ing.required_qty * factor
            usable = get_usable_stock(db, ing.ingredient_id)
            unit_cost = ingredient.cost_reference if ingredient.cost_reference > 0 else 2.0
            item_cost = (ing.required_qty / serving_basis) * unit_cost
            total_recipe_cost += item_cost

            if ing.ingredient_id in expiring_ing_ids:
                expiring_ingredients_used.append(ingredient.name)

            if usable < needed_qty:
                fully_available = False
                shortages.append({
                    "ingredient": ingredient.name,
                    "needed": round(needed_qty, 2),
                    "available": round(usable, 2),
                    "shortage": round(needed_qty - usable, 2),
                    "unit": ing.unit
                })

        cost_per_serving = round(total_recipe_cost, 2)
        total_cost = round(cost_per_serving * diners, 2)

        # 1. Budget Score (0 to 1)
        if cost_per_serving <= max_budget_per_serving:
            budget_score = 1.0 - (cost_per_serving / (max_budget_per_serving * 2))
        else:
            budget_score = max(0.1, 1.0 - ((cost_per_serving - max_budget_per_serving) / max_budget_per_serving))

        # 2. Expiry Risk Reduction Score (0 to 1)
        # More points if recipe uses expiring ingredients
        expiry_score = min(1.0, 0.2 + (0.4 * len(expiring_ingredients_used)))

        # 3. Stock Availability Score (0 to 1)
        stock_score = 1.0 if fully_available else max(0.2, 1.0 - (0.2 * len(shortages)))

        # Weighted Objective Score (0 to 100)
        overall_score = round((0.40 * expiry_score + 0.35 * stock_score + 0.25 * budget_score) * 100, 1)

        feasibility_status = "FEASIBLE_IN_STOCK" if fully_available else "REQUIRES_PROCUREMENT"
        if cost_per_serving > max_budget_per_serving:
            feasibility_status = "OVER_BUDGET"

        candidates.append({
            "recipe_id": recipe.id,
            "recipe_name": recipe.name,
            "dietary_tags": recipe.dietary_tags,
            "score": overall_score,
            "cost_per_serving": cost_per_serving,
            "total_estimated_cost": total_cost,
            "budget_status": "WITHIN_BUDGET" if cost_per_serving <= max_budget_per_serving else "OVER_BUDGET",
            "feasibility": feasibility_status,
            "expiring_ingredients_used": expiring_ingredients_used,
            "shortages": shortages,
            "recommendation_reason": (
                f"Utilizes expiring [{', '.join(expiring_ingredients_used)}] to prevent spoilage. "
                if expiring_ingredients_used else "Balanced staple option. "
            ) + (
                "All ingredients available in stock." if fully_available else f"{len(shortages)} ingredients need reorder."
            )
        })

    # Sort candidates by overall score descending
    candidates.sort(key=lambda x: x["score"], reverse=True)

    return {
        "meal_date": meal_date,
        "meal_type": meal_type,
        "diners": diners,
        "max_budget_per_serving": max_budget_per_serving,
        "dietary_filter": dietary_filter,
        "total_candidates_evaluated": len(candidates),
        "candidates": candidates
    }
