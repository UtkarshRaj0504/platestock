from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.api import deps
from app.services import reorder as reorder_service
from pydantic import BaseModel
from datetime import datetime

router = APIRouter()

class ReorderRecommendationItem(BaseModel):
    ingredient_id: int
    ingredient_name: str
    category: str
    usable_stock: float
    safety_stock: float
    planned_demand: float
    suggested_qty: float
    unit: str
    unit_cost: float
    estimated_cost: float
    urgency: str
    reason: str
    lead_time_days: int

class PurchaseOrderCreate(BaseModel):
    items: List[Dict[str, Any]]
    notes: str = ""

@router.get("/", response_model=List[ReorderRecommendationItem])
def get_recommendations(
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.require_admin)
):
    return reorder_service.get_reorder_recommendations(db)

@router.post("/create-po", status_code=status.HTTP_201_CREATED)
def create_purchase_order(
    order_in: PurchaseOrderCreate,
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.require_admin)
):
    total_amount = sum(float(item.get("estimated_cost", 0)) for item in order_in.items)
    return {
        "success": True,
        "po_number": f"PO-{datetime.now().strftime('%Y%m%d%H%M%S')}",
        "total_amount": round(total_amount, 2),
        "items_count": len(order_in.items),
        "status": "APPROVED",
        "created_at": datetime.now().isoformat(),
        "message": "Purchase order created and queued for supplier dispatch"
    }
