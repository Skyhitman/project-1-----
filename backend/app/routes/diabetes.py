from fastapi import APIRouter, HTTPException
from app.services.state_store import STATE
from app.services.diabetes_risk import calculate_diabetes_risk
from pydantic import BaseModel
from typing import Optional

class DiabetesInput(BaseModel):
    diabetic: Optional[bool] = False
    hba1c: Optional[float] = None
    fasting_glucose: Optional[float] = None
    random_glucose: Optional[float] = None

router = APIRouter(prefix="/diabetes", tags=["Diabetes"])
@router.post("/predict")
def predict_diabetes(data: DiabetesInput):
    try:
        result = calculate_diabetes_risk(data)

        # derive a representative glucose value for dashboard
        glucose_value = (
            data.fasting_glucose
            if data.fasting_glucose is not None
            else data.random_glucose
        )

        STATE["diabetes"] = {
            "value": glucose_value,
            "risk": result["diabetes_risk"],
            "level": result["level"]
        }

        STATE.setdefault("risks", {})
        STATE["risks"]["diabetes"] = result["diabetes_risk"]

        return STATE["diabetes"]

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

