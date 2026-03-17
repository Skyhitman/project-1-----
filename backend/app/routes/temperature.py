from fastapi import APIRouter
from pydantic import BaseModel
from app.services.temperature_service import temperature_risk
from app.services.state_store import STATE

router = APIRouter(prefix="/temperature", tags=["Temperature"])

class TempRequest(BaseModel):
    temperature: float

@router.post("/analyze")
def analyze_temp(data: TempRequest):
    risk, status = temperature_risk(data.temperature)
    STATE["temperature"] = {
    "value": data.temperature,
    "status": status
}

    STATE.setdefault("risks", {})
    STATE["risks"]["temperature"] = risk

    return {
        "temperature": data.temperature,
        "status": status,
        "risk": risk
    }
