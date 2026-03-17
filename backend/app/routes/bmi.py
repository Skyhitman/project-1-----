from fastapi import APIRouter
from pydantic import BaseModel
from app.services.bmi_service import calculate_bmi
from app.services.state_store import STATE

router = APIRouter(prefix="/bmi", tags=["BMI"])

class BMIRequest(BaseModel):
    height_cm: float
    weight_kg: float

@router.post("/calculate")
def calculate(data: BMIRequest):
    result = calculate_bmi(
        height_cm=data.height_cm,
        weight_kg=data.weight_kg
    )

    # ✅ derive level (IMPORTANT)
    if result["bmi_risk"] >= 0.6:
        level = "HIGH"
    elif result["bmi_risk"] >= 0.3:
        level = "MODERATE"
    else:
        level = "NORMAL"

    # ✅ store complete object
    STATE["bmi"] = {
        **result,
        "level": level
    }

    STATE.setdefault("risks", {})
    STATE["risks"]["bmi"] = result["bmi_risk"]

    return STATE["bmi"]
