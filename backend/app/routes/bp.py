from fastapi import APIRouter
from pydantic import BaseModel
from app.services.bp_risk import calculate_bp_risk
from app.services.state_store import STATE

router = APIRouter(prefix="/bp", tags=["Blood Pressure"])

class BPInput(BaseModel):
    systolic: int
    diastolic: int

@router.post("/predict")
def predict_bp(data: BPInput):
    result = calculate_bp_risk(
        systolic=data.systolic,
        diastolic=data.diastolic
    )

    # ✅ Store for final risk (last value wins)
    STATE["bp"] = result

    STATE.setdefault("risks", {})
    STATE["risks"]["bp"] = result["bp_risk"]


    return result
