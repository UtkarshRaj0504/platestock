from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional, Dict, Any
from app.models.inventory import Ingredient, IngredientBatch, BatchStatus, IngredientHistory
from app.schemas.inventory import IngredientCreate, IngredientUpdate, IngredientBatchCreate
from datetime import datetime, timedelta

def get_usable_stock(db: Session, ingredient_id: int) -> float:
    return db.query(func.sum(IngredientBatch.remaining_qty)).filter(
        IngredientBatch.ingredient_id == ingredient_id,
        IngredientBatch.status == BatchStatus.AVAILABLE
    ).scalar() or 0.0

def create_ingredient(db: Session, ingredient_in: IngredientCreate) -> Ingredient:
    db_ingredient = Ingredient(**ingredient_in.model_dump())
    db.add(db_ingredient)
    db.commit()
    db.refresh(db_ingredient)
    db_ingredient.usable_stock = 0.0
    return db_ingredient

def get_ingredients(db: Session, skip: int = 0, limit: int = 100) -> List[Ingredient]:
    ingredients = db.query(Ingredient).filter(Ingredient.active == True).offset(skip).limit(limit).all()
    for ing in ingredients:
        ing.usable_stock = get_usable_stock(db, ing.id)
    return ingredients

def get_ingredient(db: Session, ingredient_id: int) -> Optional[Ingredient]:
    ing = db.query(Ingredient).filter(Ingredient.id == ingredient_id).first()
    if ing:
        ing.usable_stock = get_usable_stock(db, ing.id)
    return ing

def update_ingredient(db: Session, ingredient_id: int, ingredient_in: IngredientUpdate) -> Optional[Ingredient]:
    ing = db.query(Ingredient).filter(Ingredient.id == ingredient_id).first()
    if not ing:
        return None
    update_data = ingredient_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(ing, field, value)
    db.commit()
    db.refresh(ing)
    ing.usable_stock = get_usable_stock(db, ing.id)
    return ing

def get_ingredient_batches(db: Session, ingredient_id: int) -> List[IngredientBatch]:
    return db.query(IngredientBatch).filter(
        IngredientBatch.ingredient_id == ingredient_id
    ).order_by(
        IngredientBatch.expiry_date.asc().nullslast(),
        IngredientBatch.receipt_date.asc()
    ).all()

def get_all_batches(db: Session, status: Optional[str] = None) -> List[IngredientBatch]:
    query = db.query(IngredientBatch)
    if status:
        query = query.filter(IngredientBatch.status == status)
    return query.order_by(
        IngredientBatch.expiry_date.asc().nullslast(),
        IngredientBatch.receipt_date.asc()
    ).all()

def receive_stock(db: Session, ingredient_id: int, batch_in: IngredientBatchCreate) -> IngredientBatch:
    # Ensure remaining_qty equals received_qty if not explicitly set
    batch_data = batch_in.model_dump()
    if "remaining_qty" not in batch_data or batch_data["remaining_qty"] is None:
        batch_data["remaining_qty"] = batch_data["received_qty"]
    
    db_batch = IngredientBatch(**batch_data)
    db.add(db_batch)
    db.flush()

    db_history = IngredientHistory(
        ingredient_id=ingredient_id,
        type="receipt",
        quantity=batch_in.received_qty,
        details=f"Received batch {batch_in.batch_number} (₹{batch_in.unit_cost}/unit)"

    )
    db.add(db_history)
    db.commit()
    db.refresh(db_batch)
    return db_batch

def consume_stock(db: Session, ingredient_id: int, quantity: float, notes: Optional[str] = None) -> bool:
    # Find all available batches ordered by FEFO (First-Expired-First-Out)
    batches = db.query(IngredientBatch).filter(
        IngredientBatch.ingredient_id == ingredient_id,
        IngredientBatch.status == BatchStatus.AVAILABLE,
        IngredientBatch.remaining_qty > 0
    ).order_by(
        IngredientBatch.expiry_date.asc().nullslast(),
        IngredientBatch.receipt_date.asc()
    ).all()

    total_available = sum(b.remaining_qty for b in batches)
    if total_available < quantity:
        return False

    remaining_to_deduct = quantity
    batches_affected = []

    for batch in batches:
        if remaining_to_deduct <= 0:
            break

        if batch.remaining_qty <= remaining_to_deduct:
            deducted = batch.remaining_qty
            batch.remaining_qty = 0.0
            batch.status = BatchStatus.DEPLETED
            remaining_to_deduct -= deducted
            batches_affected.append(f"{batch.batch_number} ({deducted})")
        else:
            batch.remaining_qty -= remaining_to_deduct
            batches_affected.append(f"{batch.batch_number} ({remaining_to_deduct})")
            remaining_to_deduct = 0.0
            break

    detail_str = f"FEFO consumption across batches: {', '.join(batches_affected)}"
    if notes:
        detail_str += f" | {notes}"

    db_history = IngredientHistory(
        ingredient_id=ingredient_id,
        type="consumption",
        quantity=quantity,
        details=detail_str
    )
    db.add(db_history)
    db.commit()
    return True

def get_ingredient_history(db: Session, ingredient_id: int) -> List[IngredientHistory]:
    return db.query(IngredientHistory).filter(
        IngredientHistory.ingredient_id == ingredient_id
    ).order_by(IngredientHistory.date.desc()).all()

def get_expiring_batches(db: Session, days: int = 7) -> List[IngredientBatch]:
    expiry_limit = datetime.now() + timedelta(days=days)
    return db.query(IngredientBatch).filter(
        IngredientBatch.status == BatchStatus.AVAILABLE,
        IngredientBatch.remaining_qty > 0,
        IngredientBatch.expiry_date != None,
        IngredientBatch.expiry_date <= expiry_limit
    ).order_by(IngredientBatch.expiry_date.asc()).all()

def qr_lookup(db: Session, code: str) -> Optional[Dict[str, Any]]:
    # Supports "ING-5", "BATCH-12", or pure integer ID
    code_upper = code.strip().upper()
    if code_upper.startswith("ING-"):
        ing_id = int(code_upper.replace("ING-", ""))
        ing = get_ingredient(db, ing_id)
        if ing:
            return {"type": "ingredient", "data": ing}
    elif code_upper.startswith("BATCH-"):
        batch_id = int(code_upper.replace("BATCH-", ""))
        batch = db.query(IngredientBatch).filter(IngredientBatch.id == batch_id).first()
        if batch:
            return {"type": "batch", "data": batch, "ingredient": get_ingredient(db, batch.ingredient_id)}
    elif code.isdigit():
        ing = get_ingredient(db, int(code))
        if ing:
            return {"type": "ingredient", "data": ing}
    return None
