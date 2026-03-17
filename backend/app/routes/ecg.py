from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.concurrency import run_in_threadpool
import numpy as np
import websockets
import time

from app.services.ecg_processor import preprocess_ecg, preprocess_esp32_signal
from app.services.model_loader import get_single_lead_models, get_twelve_lead_models
from app.services.twilio_service import send_sms_alert
from app.utils.file_handler import save_file
from app.database import SessionLocal
from app.db_models import ECGRecord
from app.services.state_store import STATE
from app.services.vitals_from_ecg import extract_vitals

router = APIRouter(prefix="/ecg", tags=["ECG Analysis"])


# ============================================================
# HELPER: Run ensemble prediction on preprocessed input
# ============================================================
async def _run_ensemble(ecg_input: np.ndarray, lead_type="single"):
    """Run specified ensemble (single or 12lead), average scores, compare to threshold."""
    if lead_type == "single":
        models, threshold = get_single_lead_models()
    else:
        models, threshold = get_twelve_lead_models()

    preds = []
    for model in models:
        result = await run_in_threadpool(
            lambda m=model: m.predict(ecg_input, verbose=0)
        )
        preds.append(float(result[0][0]))

    ensemble_score = sum(preds) / len(preds)
    is_mi = ensemble_score >= threshold

    return preds, ensemble_score, threshold, is_mi


# ============================================================
# GET /ecg/predict/live?ip=192.168.x.x
# Connects to ESP32 WebSocket, collects 1250 samples, predicts
# ============================================================
@router.get("/predict/live")
async def predict_live(ip: str):
    ws_url = f"ws://{ip}:81/"
    raw_values = []

    try:
        async with websockets.connect(ws_url, open_timeout=10) as ws:
            while len(raw_values) < 1250:
                msg = await ws.recv()
                try:
                    val = float(msg.strip())
                    raw_values.append(val)
                    if STATE.get("is_recording"):
                        STATE["recording"].append({
                            "value": val, 
                            "timestamp": time.time()
                        })
                except ValueError:
                    pass  # skip non-numeric debug strings

        ecg_input = preprocess_esp32_signal(raw_values)
        if ecg_input is None or ecg_input.ndim != 3:
            raise HTTPException(400, "Invalid ECG after preprocessing")

        preds, ensemble_score, threshold, is_mi = await _run_ensemble(ecg_input, lead_type="single")
        prediction_text = "MI DETECTED" if is_mi else "NORMAL"

        # --- state / alert / db ---
        STATE["ecg"] = {
            "level": "HIGH" if is_mi else "NORMAL",
            "risk": ensemble_score,
            "waveform": ecg_input[0, :, 0][::5].tolist(),
            "stored": True
        }
        STATE.setdefault("risks", {})
        STATE["risks"]["ecg"] = ensemble_score

        alert_sent = False
        if is_mi:
            send_sms_alert(
                f"⚠️ MI DETECTED (LIVE)\nEnsemble: {ensemble_score:.3f}"
            )
            alert_sent = True

        db = SessionLocal()
        db.add(ECGRecord(
            patient_name="Live Patient",
            phone_number="N/A",
            risk_score=ensemble_score,
            risk_level="HIGH" if is_mi else "NORMAL",
            alert_sent=alert_sent
        ))
        db.commit()
        db.close()

        return {
            "model_0_score": preds[0],
            "model_1_score": preds[1],
            "model_2_score": preds[2],
            "ensemble_score": ensemble_score,
            "threshold": threshold,
            "prediction": prediction_text,
            "is_mi": is_mi,
            "ecg_signal": raw_values
        }

    except websockets.exceptions.WebSocketException as e:
        raise HTTPException(502, f"ESP32 WebSocket failed: {e}")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, detail=str(e))


# ============================================================
# POST /ecg/analyze  (backward-compatible file upload)
# ============================================================
@router.post("/analyze")
async def analyze_ecg(
    dat_file: UploadFile = File(None),
    hea_file: UploadFile = File(None)
):
    dat_path = None
    vitals = None

    try:
        if dat_file and hea_file:
            dat_path = save_file(dat_file)
            save_file(hea_file)
            ecg_input = preprocess_ecg(dat_path)
        else:
            raise HTTPException(400, "Upload ECG (.dat + .hea) files")

        if ecg_input is None or ecg_input.ndim != 3:
            raise HTTPException(400, "Invalid ECG format")

        preds, ensemble_score, threshold, is_mi = await _run_ensemble(ecg_input, lead_type="12lead")
        risk = "HIGH" if is_mi else "NORMAL"

        if dat_path:
            vitals = extract_vitals(dat_path)

        waveform = ecg_input[0, :, 0][::5].tolist()

        STATE["ecg"] = {
            "level": risk,
            "risk": ensemble_score,
            "avg_heart_rate": vitals["heart_rate"] if vitals else None,
            "avg_resp_rate": vitals["breath_rate"] if vitals else None,
            "waveform": waveform,
            "stored": True
        }

        if vitals:
            STATE["vitals"] = {
                "heart_rate": vitals["heart_rate"],
                "breath_rate": vitals["breath_rate"]
            }

        STATE.setdefault("risks", {})
        STATE["risks"]["ecg"] = ensemble_score

        if vitals:
            STATE["risks"]["heart_rate"] = min(vitals["heart_rate"] / 180, 1.0)
            STATE["risks"]["breath_rate"] = min(vitals["breath_rate"] / 40, 1.0)

        alert_sent = False
        if is_mi:
            send_sms_alert(f"⚠️ HIGH HEART RISK\nEnsemble: {ensemble_score}")
            alert_sent = True

        db = SessionLocal()
        db.add(ECGRecord(
            patient_name="Unknown",
            phone_number="N/A",
            risk_score=ensemble_score,
            risk_level=risk,
            alert_sent=alert_sent
        ))
        db.commit()
        db.close()

        return {"ecg": STATE["ecg"]}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(500, detail=str(e))
