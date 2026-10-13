from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.api import deps
from app.schemas.waste import WasteRecord, WasteRecordCreate, WasteRiskAssessment, WasteRiskAssessmentCreate
from app.services import waste as waste_service

router = APIRouter()

@router.post("/records", response_model=WasteRecord)
def create_waste_record(
    *,
    db: Session = Depends(deps.get_db),
    waste_in: WasteRecordCreate,
    current_user = Depends(deps.require_admin)
):
    return waste_service.create_waste_record(db=db, waste_in=waste_in)

@router.get("/records", response_model=List[WasteRecord])
def read_waste_records(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100
):
    return waste_service.get_waste_records(db, skip=skip, limit=limit)

@router.get("/assessments")
def get_waste_assessments(db: Session = Depends(deps.get_db)) -> List[Dict[str, Any]]:
    return waste_service.assess_batch_waste_risks(db)

@router.get("/summary")
def get_waste_summary(db: Session = Depends(deps.get_db)) -> Dict[str, Any]:
    return waste_service.get_waste_summary(db)

@router.get("/risks", response_model=List[WasteRiskAssessment])
def read_waste_risk_assessments(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100
):
    return db.query(waste_service.WasteRiskAssessment).offset(skip).limit(limit).all()
