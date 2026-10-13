from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from typing import Dict, Any, List

from app.api import deps
from app.models.inventory import Ingredient, IngredientBatch, BatchStatus, IngredientHistory
from app.models.recipe import ScheduledMeal, Recipe
from app.models.waste import WasteRecord
from app.models.forecast import ForecastRecord

router = APIRouter()

@router.get("/summary")
def get_dashboard_summary(db: Session = Depends(deps.get_db)) -> Dict[str, Any]:
    now = datetime.now()
    seven_days = now + timedelta(days=7)

    # 1. Total active ingredients
    total_ingredients = db.query(Ingredient).filter(Ingredient.active == True).count()

    # 2. Batches
    active_batches = db.query(IngredientBatch).filter(
        IngredientBatch.status == BatchStatus.AVAILABLE,
        IngredientBatch.remaining_qty > 0
    ).count()

    # 3. Expiring batches within 7 days
    expiring_batches_query = db.query(IngredientBatch).join(Ingredient).filter(
        IngredientBatch.status == BatchStatus.AVAILABLE,
        IngredientBatch.remaining_qty > 0,
        IngredientBatch.expiry_date != None,
        IngredientBatch.expiry_date <= seven_days
    ).order_by(IngredientBatch.expiry_date.asc())
    
    expiring_batches_count = expiring_batches_query.count()
    expiring_items = []
    for b in expiring_batches_query.limit(5).all():
        expiring_items.append({
            "id": b.id,
            "batch_number": b.batch_number,
            "ingredient_id": b.ingredient_id,
            "ingredient_name": b.ingredient.name if b.ingredient else "Unknown",
            "remaining_qty": b.remaining_qty,
            "unit": b.ingredient.unit if b.ingredient else "units",
            "expiry_date": b.expiry_date.isoformat() if b.expiry_date else None,
            "days_left": (b.expiry_date - now).days if b.expiry_date else 0,
            "cost_at_risk": round(b.remaining_qty * b.unit_cost, 2)
        })

    # 4. Low stock ingredients
    ingredients = db.query(Ingredient).filter(Ingredient.active == True).all()
    low_stock_count = 0
    low_stock_items = []

    for ing in ingredients:
        usable = db.query(func.sum(IngredientBatch.remaining_qty)).filter(
            IngredientBatch.ingredient_id == ing.id,
            IngredientBatch.status == BatchStatus.AVAILABLE
        ).scalar() or 0.0

        threshold = ing.min_stock if ing.min_stock > 0 else ing.safety_stock
        if usable <= threshold:
            low_stock_count += 1
            if len(low_stock_items) < 5:
                low_stock_items.append({
                    "id": ing.id,
                    "name": ing.name,
                    "category": ing.category.value if hasattr(ing.category, 'value') else str(ing.category),
                    "usable_stock": usable,
                    "min_stock": ing.min_stock,
                    "safety_stock": ing.safety_stock,
                    "unit": ing.unit
                })

    # 5. Waste totals
    waste_records = db.query(WasteRecord).all()
    total_waste_value = 0.0
    for w in waste_records:
        batch = db.query(IngredientBatch).filter(IngredientBatch.id == w.batch_id).first()
        unit_cost = batch.unit_cost if batch else 1.0
        total_waste_value += w.quantity * unit_cost

    # 6. Upcoming meals (next 7 days)
    upcoming_meals_query = db.query(ScheduledMeal).join(Recipe).filter(
        ScheduledMeal.meal_date >= now - timedelta(days=1),
        ScheduledMeal.meal_date <= seven_days
    ).order_by(ScheduledMeal.meal_date.asc())
    
    upcoming_meals_count = upcoming_meals_query.count()
    upcoming_meals = []
    for m in upcoming_meals_query.limit(4).all():
        upcoming_meals.append({
            "id": m.id,
            "recipe_id": m.recipe_id,
            "recipe_name": m.recipe.name if m.recipe else "Meal",
            "meal_type": m.meal_type.value if hasattr(m.meal_type, 'value') else str(m.meal_type),
            "meal_date": m.meal_date.strftime("%Y-%m-%d"),
            "expected_diners": m.expected_diners,
            "status": m.status.value if hasattr(m.status, 'value') else str(m.status)
        })

    # 7. Recent movements
    recent_history = db.query(IngredientHistory).join(Ingredient).order_by(
        IngredientHistory.date.desc()
    ).limit(6).all()
    
    recent_movements = []
    for h in recent_history:
        recent_movements.append({
            "id": h.id,
            "ingredient_name": h.ingredient.name if h.ingredient else "Unknown",
            "type": h.type,
            "quantity": h.quantity,
            "unit": h.ingredient.unit if h.ingredient else "kg",
            "date": h.date.strftime("%Y-%m-%d %H:%M"),
            "details": h.details
        })

    # 8. Consumption trends for charts (last 7 days)
    # Query history group by day or provide aggregate
    consumption_data = []
    day_names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    for i in range(6, -1, -1):
        target_day = now - timedelta(days=i)
        start = target_day.replace(hour=0, minute=0, second=0, microsecond=0)
        end = target_day.replace(hour=23, minute=59, second=59, microsecond=999999)
        day_qty = db.query(func.sum(IngredientHistory.quantity)).filter(
            IngredientHistory.type == "consumption",
            IngredientHistory.date >= start,
            IngredientHistory.date <= end
        ).scalar() or 0.0
        
        consumption_data.append({
            "name": day_names[target_day.weekday()],
            "date": target_day.strftime("%b %d"),
            "consumption": round(float(day_qty), 1)
        })

    return {
        "totalIngredients": total_ingredients,
        "activeBatches": active_batches,
        "expiringBatches": expiring_batches_count,
        "lowStockIngredients": low_stock_count,
        "totalWasteValue": round(total_waste_value, 2),
        "upcomingMealsCount": upcoming_meals_count,
        "expiringItems": expiring_items,
        "lowStockItems": low_stock_items,
        "upcomingMeals": upcoming_meals,
        "recentMovements": recent_movements,
        "consumptionTrends": consumption_data
    }
