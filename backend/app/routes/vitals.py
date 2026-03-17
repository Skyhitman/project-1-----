from fastapi import APIRouter
from pydantic import BaseModel
from app.services.state_store import STATE

router = APIRouter(prefix="/vitals", tags=["Vitals"])

class VitalsInput(BaseModel):
    heart_rate: float
    resp_rate: float

@router.post("/predict")
def predict_vitals(data: VitalsInput):
    hr = data.heart_rate
    rr = data.resp_rate

    # Risk calculation
    hr_risk = 0.7 if hr < 50 or hr > 110 else 0.2
    rr_risk = 0.6 if rr < 10 or rr > 25 else 0.2

    level = "HIGH" if (hr_risk > 0.5 or rr_risk > 0.5) else "NORMAL"

    # ✅ STORE FOR DASHBOARD + FINAL RISK
    STATE["vitals"] = {
        "heart_rate": hr,
        "breath_rate": rr,
        "heart_rate_risk": hr_risk,
        "breath_rate_risk": rr_risk,
        "level": level
    }

    # ✅ STORE ONLY RISKS FOR FINAL ENGINE
    STATE.setdefault("risks", {})
    STATE["risks"]["heart_rate"] = hr_risk
    STATE["risks"]["breath_rate"] = rr_risk

    # ✅ RETURN EVERYTHING (fixes NaN)
    return STATE["vitals"]
    