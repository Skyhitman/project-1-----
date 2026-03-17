from fastapi import APIRouter
from app.services.state_store import STATE

router = APIRouter(prefix="/state", tags=["State"])

@router.get("/current")
def current_state():
    return {
        "vitals": STATE.get("vitals"),
        "spo2": STATE.get("spo2"),
        "temperature": STATE.get("temperature"),
        "diabetes": STATE.get("diabetes"),
        "bmi": STATE.get("bmi"),
        "ecg": STATE.get("ecg"),
        "bp": STATE.get("bp"),
        "final": STATE.get("final")
    }
