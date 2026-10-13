from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional, Any, Dict
from app.api import deps
from app.services import inventory as inventory_service
from app.schemas.inventory import (
    Ingredient,
    IngredientCreate,
    IngredientUpdate,
    BatchReceipt,
    IngredientBatch,
    IngredientBatchCreate,
    ConsumptionCreate,
    IngredientHistory,
)

router = APIRouter()

@router.get("/", response_model=List[Ingredient])
def read_ingredients(
    db: Session = Depends(deps.get_db), skip: int = 0, limit: int = 100
):
    return inventory_service.get_ingredients(db, skip=skip, limit=limit)

@router.post("/", response_model=Ingredient)
def create_ingredient(
    *, db: Session = Depends(deps.get_db), ingredient_in: IngredientCreate,
    current_user = Depends(deps.require_admin)
):
    return inventory_service.create_ingredient(db, ingredient_in=ingredient_in)

@router.get("/batches/all", response_model=List[IngredientBatch])
def read_all_batches(
    db: Session = Depends(deps.get_db), status: Optional[str] = None
):
    return inventory_service.get_all_batches(db, status=status)

@router.get("/batches/expiring", response_model=List[IngredientBatch])
def read_expiring_batches(
    db: Session = Depends(deps.get_db), days: int = 7
):
    return inventory_service.get_expiring_batches(db, days=days)

@router.get("/qr/{code}")
def lookup_qr(
    *, db: Session = Depends(deps.get_db), code: str
):
    result = inventory_service.qr_lookup(db, code=code)
    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No record found for code: {code}"
        )
    return result

@router.get("/{id}", response_model=Ingredient)
def read_ingredient(
    *, db: Session = Depends(deps.get_db), id: int
):
    ingredient = inventory_service.get_ingredient(db, ingredient_id=id)
    if not ingredient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ingredient not found"
        )
    return ingredient

@router.put("/{id}", response_model=Ingredient)
def update_ingredient(
    *, db: Session = Depends(deps.get_db), id: int, ingredient_in: IngredientUpdate,
    current_user = Depends(deps.require_admin)
):
    ingredient = inventory_service.update_ingredient(db, ingredient_id=id, ingredient_in=ingredient_in)
    if not ingredient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ingredient not found"
        )
    return ingredient

@router.get("/{id}/batches", response_model=List[IngredientBatch])
def read_ingredient_batches(
    *, db: Session = Depends(deps.get_db), id: int
):
    return inventory_service.get_ingredient_batches(db, ingredient_id=id)

@router.post("/{id}/receipt", response_model=IngredientBatch)
def receive_stock(
    *,
    db: Session = Depends(deps.get_db),
    id: int,
    receipt_in: BatchReceipt
):
    batch_create = IngredientBatchCreate(
        ingredient_id=id,
        batch_number=receipt_in.batch_number,
        received_qty=receipt_in.received_qty,
        remaining_qty=receipt_in.remaining_qty,
        expiry_date=receipt_in.expiry_date,
        unit_cost=receipt_in.unit_cost
    )
    return inventory_service.receive_stock(db, ingredient_id=id, batch_in=batch_create)

@router.post("/{id}/consume")
def consume_stock(
    *,
    db: Session = Depends(deps.get_db),
    id: int,
    consumption_in: ConsumptionCreate
):
    success = inventory_service.consume_stock(
        db,
        ingredient_id=id,
        quantity=consumption_in.quantity,
        notes="Logged via kitchen consumption portal"
    )
    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not consume requested quantity (insufficient usable stock across available batches)",
        )
    return {"message": "Stock consumed successfully via FEFO"}

@router.get("/{id}/history", response_model=List[IngredientHistory])
def get_ingredient_history(
    *,
    db: Session = Depends(deps.get_db),
    id: int
):
    return inventory_service.get_ingredient_history(db, ingredient_id=id)
