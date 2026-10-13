import os
import sys
from datetime import datetime, timedelta

# Ensure python path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), ".")))

from app.db.session import engine, SessionLocal
from app.models.user import User
from app.core.security import get_password_hash
from app.models.inventory import Ingredient, IngredientBatch, BatchStatus, IngredientCategory, IngredientHistory
from app.models.recipe import Recipe, RecipeIngredient, ScheduledMeal, MealType, ScheduledMealStatus
from app.models.waste import WasteRecord, WasteReason, WasteRiskAssessment, RiskLevel
from app.models.forecast import ForecastRecord

def seed_all():
    db = SessionLocal()
    print("Clearing existing inventory and recipe demo data...")
    try:
        db.query(ForecastRecord).delete()
        db.query(WasteRecord).delete()
        db.query(WasteRiskAssessment).delete()
        db.query(ScheduledMeal).delete()
        db.query(RecipeIngredient).delete()
        db.query(Recipe).delete()
        db.query(IngredientHistory).delete()
        db.query(IngredientBatch).delete()
        db.query(Ingredient).delete()
        db.commit()
    except Exception as e:
        db.rollback()
        print("Note on cleanup:", e)

    # 1. Ensure Users Exist
    print("Checking users...")
    admin = db.query(User).filter(User.email == "admin@kitchen.local").first()
    if not admin:
        admin = User(
            name="Chef Sharma (Admin)",
            email="admin@kitchen.local",
            hashed_password=get_password_hash("admin123dev"),
            role="admin",
            is_active=True
        )
        db.add(admin)

    staff = db.query(User).filter(User.email == "staff@kitchen.local").first()
    if not staff:
        staff = User(
            name="Ramesh Kumar (Staff)",
            email="staff@kitchen.local",
            hashed_password=get_password_hash("staff123dev"),
            role="staff",
            is_active=True
        )
        db.add(staff)
    db.commit()

    # 2. Seed Ingredients
    print("Seeding ingredients...")
    ingredients_data = [
        {"name": "Basmati Rice", "category": IngredientCategory.PANTRY, "unit": "kg", "min_stock": 50.0, "safety_stock": 40.0, "cost_reference": 1.80},
        {"name": "Whole Wheat Atta", "category": IngredientCategory.PANTRY, "unit": "kg", "min_stock": 40.0, "safety_stock": 30.0, "cost_reference": 1.20},
        {"name": "Toor Dal (Lentils)", "category": IngredientCategory.PANTRY, "unit": "kg", "min_stock": 25.0, "safety_stock": 20.0, "cost_reference": 2.50},
        {"name": "Sunflower Cooking Oil", "category": IngredientCategory.PANTRY, "unit": "L", "min_stock": 20.0, "safety_stock": 15.0, "cost_reference": 3.20},
        {"name": "Red Onions", "category": IngredientCategory.PRODUCE, "unit": "kg", "min_stock": 30.0, "safety_stock": 20.0, "cost_reference": 0.80},
        {"name": "Fresh Tomatoes", "category": IngredientCategory.PRODUCE, "unit": "kg", "min_stock": 25.0, "safety_stock": 15.0, "cost_reference": 1.10},
        {"name": "Fresh Potatoes", "category": IngredientCategory.PRODUCE, "unit": "kg", "min_stock": 30.0, "safety_stock": 20.0, "cost_reference": 0.60},
        {"name": "Full Cream Milk", "category": IngredientCategory.DAIRY, "unit": "L", "min_stock": 30.0, "safety_stock": 20.0, "cost_reference": 1.40},
        {"name": "Fresh Paneer", "category": IngredientCategory.DAIRY, "unit": "kg", "min_stock": 12.0, "safety_stock": 10.0, "cost_reference": 4.50},
        {"name": "Ginger-Garlic Paste", "category": IngredientCategory.PANTRY, "unit": "kg", "min_stock": 6.0, "safety_stock": 4.0, "cost_reference": 3.00},
        {"name": "Green Peas", "category": IngredientCategory.PRODUCE, "unit": "kg", "min_stock": 10.0, "safety_stock": 8.0, "cost_reference": 1.90},
        {"name": "Kitchen Spices & Masala", "category": IngredientCategory.PANTRY, "unit": "kg", "min_stock": 4.0, "safety_stock": 2.0, "cost_reference": 6.00},
    ]

    ing_map = {}
    for item in ingredients_data:
        ing = Ingredient(**item)
        db.add(ing)
        db.flush()
        ing_map[item["name"]] = ing
    db.commit()

    # 3. Seed Batches (Fresh, Expiring Soon, Expired, Depleted)
    print("Seeding batches...")
    now = datetime.now()
    batches_data = [
        # Basmati Rice: healthy stock
        {"ing": "Basmati Rice", "batch_no": "BR-2026-001", "rec": 100.0, "rem": 85.0, "days_ago": 10, "exp_days": 180, "cost": 1.75, "status": BatchStatus.AVAILABLE},
        {"ing": "Basmati Rice", "batch_no": "BR-2026-002", "rec": 50.0, "rem": 50.0, "days_ago": 2, "exp_days": 210, "cost": 1.80, "status": BatchStatus.AVAILABLE},

        # Whole Wheat Atta: moderate stock
        {"ing": "Whole Wheat Atta", "batch_no": "WWA-2026-01", "rec": 80.0, "rem": 45.0, "days_ago": 12, "exp_days": 90, "cost": 1.20, "status": BatchStatus.AVAILABLE},

        # Toor Dal: low stock to trigger reorder!
        {"ing": "Toor Dal (Lentils)", "batch_no": "TD-2026-001", "rec": 40.0, "rem": 12.0, "days_ago": 20, "exp_days": 120, "cost": 2.45, "status": BatchStatus.AVAILABLE},

        # Sunflower Oil: healthy stock
        {"ing": "Sunflower Cooking Oil", "batch_no": "SO-2026-01", "rec": 40.0, "rem": 28.0, "days_ago": 15, "exp_days": 365, "cost": 3.10, "status": BatchStatus.AVAILABLE},

        # Red Onions: healthy stock
        {"ing": "Red Onions", "batch_no": "RO-2026-008", "rec": 70.0, "rem": 55.0, "days_ago": 5, "exp_days": 25, "cost": 0.80, "status": BatchStatus.AVAILABLE},

        # Fresh Tomatoes: EXPIRING IN 2 DAYS! (Triggers waste warning & menu optimization)
        {"ing": "Fresh Tomatoes", "batch_no": "FT-2026-012", "rec": 30.0, "rem": 18.0, "days_ago": 4, "exp_days": 2, "cost": 1.10, "status": BatchStatus.AVAILABLE},
        {"ing": "Fresh Tomatoes", "batch_no": "FT-2026-013", "rec": 20.0, "rem": 20.0, "days_ago": 1, "exp_days": 8, "cost": 1.15, "status": BatchStatus.AVAILABLE},

        # Fresh Potatoes: good stock
        {"ing": "Fresh Potatoes", "batch_no": "FP-2026-003", "rec": 80.0, "rem": 65.0, "days_ago": 8, "exp_days": 40, "cost": 0.60, "status": BatchStatus.AVAILABLE},

        # Full Cream Milk: EXPIRING TOMORROW! (1 day left)
        {"ing": "Full Cream Milk", "batch_no": "MILK-2026-09", "rec": 40.0, "rem": 15.0, "days_ago": 2, "exp_days": 1, "cost": 1.40, "status": BatchStatus.AVAILABLE},
        {"ing": "Full Cream Milk", "batch_no": "MILK-2026-10", "rec": 30.0, "rem": 30.0, "days_ago": 0, "exp_days": 4, "cost": 1.40, "status": BatchStatus.AVAILABLE},

        # Fresh Paneer: EXPIRING IN 3 DAYS!
        {"ing": "Fresh Paneer", "batch_no": "PAN-2026-04", "rec": 20.0, "rem": 14.0, "days_ago": 3, "exp_days": 3, "cost": 4.50, "status": BatchStatus.AVAILABLE},

        # Ginger-Garlic Paste: low stock!
        {"ing": "Ginger-Garlic Paste", "batch_no": "GGP-2026-01", "rec": 10.0, "rem": 2.5, "days_ago": 18, "exp_days": 60, "cost": 3.00, "status": BatchStatus.AVAILABLE},

        # Green Peas: healthy stock
        {"ing": "Green Peas", "batch_no": "GP-2026-002", "rec": 25.0, "rem": 18.0, "days_ago": 6, "exp_days": 30, "cost": 1.90, "status": BatchStatus.AVAILABLE},

        # Spices: healthy stock
        {"ing": "Kitchen Spices & Masala", "batch_no": "SP-2026-01", "rec": 8.0, "rem": 6.5, "days_ago": 25, "exp_days": 300, "cost": 6.00, "status": BatchStatus.AVAILABLE},
    ]

    batch_map = {}
    for b in batches_data:
        ing_obj = ing_map[b["ing"]]
        db_batch = IngredientBatch(
            ingredient_id=ing_obj.id,
            batch_number=b["batch_no"],
            received_qty=b["rec"],
            remaining_qty=b["rem"],
            receipt_date=now - timedelta(days=b["days_ago"]),
            expiry_date=now + timedelta(days=b["exp_days"]),
            unit_cost=b["cost"],
            status=b["status"]
        )
        db.add(db_batch)
        db.flush()
        batch_map[b["batch_no"]] = db_batch

        # Add movement history
        db.add(IngredientHistory(
            ingredient_id=ing_obj.id,
            type="receipt",
            quantity=b["rec"],
            date=now - timedelta(days=b["days_ago"]),
            details=f"Received delivery batch {b['batch_no']}"
        ))
        if b["rec"] > b["rem"]:
            db.add(IngredientHistory(
                ingredient_id=ing_obj.id,
                type="consumption",
                quantity=b["rec"] - b["rem"],
                date=now - timedelta(days=max(1, b["days_ago"] - 2)),
                details=f"FEFO Kitchen preparation consumption ({b['batch_no']})"
            ))
    db.commit()

    # 4. Seed Recipes
    print("Seeding recipes...")
    recipes_def = [
        {
            "name": "Jeera Rice & Dal Tadka",
            "description": "Fragrant cumin rice paired with yellow toor dal tempered with garlic, tomatoes and spices.",
            "serving_basis": 1,
            "dietary_tags": "Vegetarian, Vegan, Gluten-Free",
            "ingredients": [
                {"ing": "Basmati Rice", "qty": 0.08, "unit": "kg"},
                {"ing": "Toor Dal (Lentils)", "qty": 0.05, "unit": "kg"},
                {"ing": "Red Onions", "qty": 0.03, "unit": "kg"},
                {"ing": "Fresh Tomatoes", "qty": 0.03, "unit": "kg"},
                {"ing": "Sunflower Cooking Oil", "qty": 0.015, "unit": "L"},
                {"ing": "Kitchen Spices & Masala", "qty": 0.005, "unit": "kg"},
            ]
        },
        {
            "name": "Paneer Butter Masala & Phulka",
            "description": "Rich cottage cheese in tomato-onion butter gravy served with hot whole-wheat flatbreads.",
            "serving_basis": 1,
            "dietary_tags": "Vegetarian, High-Protein",
            "ingredients": [
                {"ing": "Fresh Paneer", "qty": 0.07, "unit": "kg"},
                {"ing": "Whole Wheat Atta", "qty": 0.08, "unit": "kg"},
                {"ing": "Fresh Tomatoes", "qty": 0.05, "unit": "kg"},
                {"ing": "Red Onions", "qty": 0.04, "unit": "kg"},
                {"ing": "Full Cream Milk", "qty": 0.03, "unit": "L"},
                {"ing": "Sunflower Cooking Oil", "qty": 0.02, "unit": "L"},
                {"ing": "Kitchen Spices & Masala", "qty": 0.008, "unit": "kg"},
            ]
        },
        {
            "name": "Aloo Gobi Matar & Roti",
            "description": "Spiced potato and green peas sabzi served with whole wheat roti.",
            "serving_basis": 1,
            "dietary_tags": "Vegetarian, Vegan, Budget-Friendly",
            "ingredients": [
                {"ing": "Fresh Potatoes", "qty": 0.10, "unit": "kg"},
                {"ing": "Green Peas", "qty": 0.04, "unit": "kg"},
                {"ing": "Whole Wheat Atta", "qty": 0.08, "unit": "kg"},
                {"ing": "Red Onions", "qty": 0.03, "unit": "kg"},
                {"ing": "Fresh Tomatoes", "qty": 0.03, "unit": "kg"},
                {"ing": "Sunflower Cooking Oil", "qty": 0.015, "unit": "L"},
                {"ing": "Kitchen Spices & Masala", "qty": 0.006, "unit": "kg"},
            ]
        },
        {
            "name": "Hyderabadi Vegetable Biryani & Raita",
            "description": "Layered aromatic basmati rice cooked with mixed vegetables, served with chilled raita.",
            "serving_basis": 1,
            "dietary_tags": "Vegetarian, Festive",
            "ingredients": [
                {"ing": "Basmati Rice", "qty": 0.09, "unit": "kg"},
                {"ing": "Fresh Potatoes", "qty": 0.04, "unit": "kg"},
                {"ing": "Green Peas", "qty": 0.03, "unit": "kg"},
                {"ing": "Red Onions", "qty": 0.04, "unit": "kg"},
                {"ing": "Fresh Tomatoes", "qty": 0.03, "unit": "kg"},
                {"ing": "Full Cream Milk", "qty": 0.04, "unit": "L"},
                {"ing": "Sunflower Cooking Oil", "qty": 0.02, "unit": "L"},
                {"ing": "Kitchen Spices & Masala", "qty": 0.01, "unit": "kg"},
            ]
        }
    ]

    recipe_map = {}
    for r in recipes_def:
        db_r = Recipe(
            name=r["name"],
            description=r["description"],
            serving_basis=r["serving_basis"],
            dietary_tags=r["dietary_tags"],
            active=True
        )
        db.add(db_r)
        db.flush()
        recipe_map[r["name"]] = db_r

        for ing in r["ingredients"]:
            db.add(RecipeIngredient(
                recipe_id=db_r.id,
                ingredient_id=ing_map[ing["ing"]].id,
                required_qty=ing["qty"],
                unit=ing["unit"]
            ))
    db.commit()

    # 5. Seed Scheduled Meals
    print("Seeding scheduled meals...")
    meals_def = [
        {"recipe": "Jeera Rice & Dal Tadka", "date": now.replace(hour=12, minute=30), "type": MealType.LUNCH, "diners": 160, "status": ScheduledMealStatus.PLANNED},
        {"recipe": "Aloo Gobi Matar & Roti", "date": now.replace(hour=19, minute=30), "type": MealType.DINNER, "diners": 150, "status": ScheduledMealStatus.PLANNED},
        {"recipe": "Paneer Butter Masala & Phulka", "date": (now + timedelta(days=1)).replace(hour=12, minute=30), "type": MealType.LUNCH, "diners": 175, "status": ScheduledMealStatus.PLANNED},
        {"recipe": "Hyderabadi Vegetable Biryani & Raita", "date": (now - timedelta(days=1)).replace(hour=13, minute=0), "type": MealType.LUNCH, "diners": 180, "status": ScheduledMealStatus.PREPARED},
    ]

    for m in meals_def:
        db.add(ScheduledMeal(
            recipe_id=recipe_map[m["recipe"]].id,
            meal_date=m["date"],
            meal_type=m["type"],
            expected_diners=m["diners"],
            status=m["status"]
        ))
    db.commit()

    # 6. Seed Waste Records
    print("Seeding waste records...")
    db.add(WasteRecord(
        batch_id=batch_map["FT-2026-012"].id,
        quantity=3.5,
        reason=WasteReason.SPOILED,
        notes="Bruised delivery culled during pre-wash"
    ))
    db.add(WasteRecord(
        batch_id=batch_map["MILK-2026-09"].id,
        quantity=2.0,
        reason=WasteReason.EXPIRED,
        notes="Sour milk container rejected"
    ))
    db.commit()

    # 7. Generate baseline forecasts and waste risk assessments
    print("Running initial forecasting pipeline...")
    from app.services.forecast import generate_forecasts_for_all
    generate_forecasts_for_all(db)

    print("Running initial waste risk assessment...")
    from app.services.waste import assess_batch_waste_risks
    assess_batch_waste_risks(db)

    db.close()
    print("========================================")
    print("DEMO DATA SEEDED SUCCESSFULLY!")
    print("Login credentials:")
    print("  Admin / Manager : admin@kitchen.local / admin123dev")
    print("  Kitchen Staff   : staff@kitchen.local / staff123dev")
    print("========================================")

if __name__ == "__main__":
    seed_all()
