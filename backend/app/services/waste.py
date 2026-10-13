from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.waste import WasteRecord, WasteRiskAssessment, RiskLevel, WasteReason
from app.models.inventory import Ingredient, IngredientBatch, BatchStatus
from app.schemas.waste import WasteRecordCreate, WasteRiskAssessmentCreate
from datetime import datetime, timedelta
from typing import List, Dict, Any

def create_waste_record(db: Session, waste_in: WasteRecordCreate) -> WasteRecord:
    db_waste = WasteRecord(**waste_in.model_dump())
    db.add(db_waste)
    
    # Also deduct wasted amount from batch remaining quantity if available
    batch = db.query(IngredientBatch).filter(IngredientBatch.id == waste_in.batch_id).first()
    if batch:
        deduct_qty = min(batch.remaining_qty, waste_in.quantity)
        batch.remaining_qty = max(0.0, batch.remaining_qty - deduct_qty)
        if batch.remaining_qty == 0:
            batch.status = BatchStatus.DEPLETED

    db.commit()
    db.refresh(db_waste)
    return db_waste

def get_waste_records(db: Session, skip: int = 0, limit: int = 100):
    return db.query(WasteRecord).order_by(WasteRecord.recorded_at.desc()).offset(skip).limit(limit).all()

def assess_batch_waste_risks(db: Session) -> List[Dict[str, Any]]:
    """
    Evaluates all active batches against remaining days to expiry,
    planned usage, and determines risk level and financial exposure.
    """
    now = datetime.now()
    active_batches = db.query(IngredientBatch).filter(
        IngredientBatch.status == BatchStatus.AVAILABLE,
        IngredientBatch.remaining_qty > 0
    ).all()

    assessments = []

    for batch in active_batches:
        ingredient = db.query(Ingredient).filter(Ingredient.id == batch.ingredient_id).first()
        ing_name = ingredient.name if ingredient else f"Item #{batch.ingredient_id}"
        unit = ingredient.unit if ingredient else "units"

        if not batch.expiry_date:
            risk_level = RiskLevel.LOW
            days_left = 999
            qty_at_risk = 0.0
            financial_exposure = 0.0
            recommendation = "Non-perishable or indefinite shelf life. Store in dry pantry."
        else:
            days_left = (batch.expiry_date - now).days
            if days_left <= 0:
                risk_level = RiskLevel.HIGH
                qty_at_risk = batch.remaining_qty
                financial_exposure = round(qty_at_risk * batch.unit_cost, 2)
                recommendation = "BATCH EXPIRED! Quarantine immediately; do NOT serve."
            elif days_left <= 3:
                risk_level = RiskLevel.HIGH
                qty_at_risk = round(batch.remaining_qty * 0.8, 2) # 80% at risk
                financial_exposure = round(qty_at_risk * batch.unit_cost, 2)
                recommendation = f"Urgent: Feature {ing_name} in tomorrow's menu or freeze/prep."
            elif days_left <= 7:
                risk_level = RiskLevel.MEDIUM
                qty_at_risk = round(batch.remaining_qty * 0.4, 2)
                financial_exposure = round(qty_at_risk * batch.unit_cost, 2)
                recommendation = f"Expiring in {days_left} days. Prioritize in upcoming scheduled meals."
            else:
                risk_level = RiskLevel.LOW
                qty_at_risk = 0.0
                financial_exposure = 0.0
                recommendation = f"Fresh stock ({days_left} days remaining). Monitor standard FEFO."

        # Upsert or record in waste_risk_assessments
        existing = db.query(WasteRiskAssessment).filter(
            WasteRiskAssessment.ingredient_id == batch.ingredient_id
        ).first()

        if existing:
            existing.risk_level = risk_level
            existing.notes = recommendation
        else:
            db.add(WasteRiskAssessment(
                ingredient_id=batch.ingredient_id,
                risk_level=risk_level,
                notes=recommendation
            ))

        assessments.append({
            "batch_id": batch.id,
            "batch_number": batch.batch_number,
            "ingredient_id": batch.ingredient_id,
            "ingredient_name": ing_name,
            "remaining_qty": batch.remaining_qty,
            "unit": unit,
            "unit_cost": batch.unit_cost,
            "expiry_date": batch.expiry_date.strftime("%Y-%m-%d") if batch.expiry_date else "N/A",
            "days_left": days_left if days_left != 999 else "N/A",
            "risk_level": risk_level.value,
            "qty_at_risk": qty_at_risk,
            "financial_exposure": financial_exposure,
            "recommendation": recommendation
        })

    db.commit()
    # Sort by risk (HIGH first, then MEDIUM, LOW)
    order = {"high": 0, "medium": 1, "low": 2}
    assessments.sort(key=lambda x: order.get(x["risk_level"], 3))
    return assessments

def get_waste_summary(db: Session) -> Dict[str, Any]:
    records = db.query(WasteRecord).all()
    by_reason = {"spoiled": 0.0, "expired": 0.0, "damaged": 0.0, "other": 0.0}
    total_cost = 0.0

    for r in records:
        batch = db.query(IngredientBatch).filter(IngredientBatch.id == r.batch_id).first()
        cost = r.quantity * (batch.unit_cost if batch else 1.0)
        total_cost += cost
        reason_key = r.reason.value if hasattr(r.reason, 'value') else str(r.reason)
        by_reason[reason_key] = by_reason.get(reason_key, 0.0) + cost

    assessments = assess_batch_waste_risks(db)
    total_at_risk_cost = sum(a["financial_exposure"] for a in assessments)

    return {
        "total_recorded_waste_cost": round(total_cost, 2),
        "total_at_risk_cost": round(total_at_risk_cost, 2),
        "by_reason": {k: round(v, 2) for k, v in by_reason.items()},
        "assessments": assessments
    }
