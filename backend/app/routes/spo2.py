from fastapi import APIRouter
from pydantic import BaseModel
from app.services.state_store import STATE
from app.services.spo2_risk import calculate_spo2_risk

router = APIRouter(prefix="/spo2", tags=["SpO2"])

# Pydantic model to parse JSON body
class SpO2Input(BaseModel):
    spo2: float

@router.post("/predict")
def predict_spo2(data: SpO2Input):
    result = calculate_spo2_risk(data.spo2)

    STATE["spo2"] = {
        "value": data.spo2,
        "risk": result["spo2_risk"],
        "level": result["level"]
    }

    STATE.setdefault("risks", {})
    STATE["risks"]["spo2"] = result["spo2_risk"]

    return STATE["spo2"]
