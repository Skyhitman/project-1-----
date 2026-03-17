from fastapi import APIRouter, HTTPException
from app.services.risk_engine import calculate_final_risk
from app.services.twilio_service import send_sms_alert
from app.services.state_store import STATE

router = APIRouter(prefix="/risk", tags=["Final Risk"])

@router.get("/final")
def final_risk():

    risks = STATE.get("risks", {})

    # ✅ ONLY ECG IS STRICTLY REQUIRED
    if "ecg" not in risks:
        raise HTTPException(
            status_code=400,
            detail="Missing ECG risk"
        )

    result = calculate_final_risk(
        ecg=risks["ecg"],
        vitals={
            # ✅ SAFE DEFAULTS IF MANUAL / ECG VITALS NOT ENTERED
            "heart_rate_risk": risks.get("heart_rate", 0.2),
            "breath_rate_risk": risks.get("breath_rate", 0.2)
        },
        spo2=risks.get("spo2", 0.2),
        diabetes=risks.get("diabetes", 0.2),
        bmi=risks.get("bmi", 0.2),
        temperature=risks.get("temperature", 0.2)
    )

    # 🔥 REQUIRED FOR DASHBOARD
    STATE["final"] = result

    if result["level"] == "HIGH":
        send_sms_alert(
            f"🚨 HIGH CARDIAC RISK\nScore: {round(result['final_risk'], 2)}"
        )

    return {
        "final": result,
        "ecg": STATE.get("ecg"),
        "bp": STATE.get("bp"),
        "spo2": STATE.get("spo2"),
        "diabetes": STATE.get("diabetes"),
        "bmi": STATE.get("bmi"),
        "vitals": STATE.get("vitals"),
        "temperature": STATE.get("temperature")
    }
