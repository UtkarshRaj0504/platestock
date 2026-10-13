from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.api import deps
from app.services import forecast as forecast_service
from app.models.forecast import ForecastRecord as ForecastRecordModel
from app.schemas.forecast import ForecastRecord

router = APIRouter()

@router.get("/", response_model=List[ForecastRecord])
def get_forecasts(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100
):
    return db.query(ForecastRecordModel).order_by(ForecastRecordModel.target_date.asc()).offset(skip).limit(limit).all()

@router.post("/generate", status_code=status.HTTP_201_CREATED)
def trigger_forecast_generation(db: Session = Depends(deps.get_db)):
    created = forecast_service.generate_forecasts_for_all(db)
    return {
        "success": True,
        "message": f"Generated {len(created)} forecast records across 1, 3, 7, and 14-day horizons",
        "count": len(created)
    }

@router.get("/analytics")
def get_analytics(db: Session = Depends(deps.get_db)) -> Dict[str, Any]:
    return forecast_service.get_forecast_analytics(db)
