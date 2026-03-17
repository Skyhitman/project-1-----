# app/main.py

import os
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware

# ===============================
# ROUTES
# ===============================
from app.routes import (
    ecg,
    diabetes,
    spo2,
    vitals,
    bmi,
    temperature,
    final_risk,
    state,
    bp,
    explanation
)
import json
import time
from app.services.state_store import STATE

# ===============================
# SERVICES
# ===============================
from app.services.twilio_service import send_sms_alert

# ===============================
# FASTAPI APP
# ===============================
app = FastAPI(
    title="AI Cardiovascular Risk Platform",
    version="1.0.0"
)

# ===============================
# CORS (React-ready)
# ===============================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===============================
# PATHS
# ===============================
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# FRONTEND_DIR = os.path.join(BASE_DIR, "..", "frontend")

# if not os.path.exists(FRONTEND_DIR):
#     raise RuntimeError(f"❌ Frontend directory not found at {FRONTEND_DIR}")

# ===============================
# STATIC FILES
# ===============================
# app.mount(
#     "/static",
#     StaticFiles(directory=FRONTEND_DIR),
#     name="static"
# )

# ===============================
# HTML ROUTES
# ===============================

# Routes for serving index.html and other pages are removed as the new
# frontend will handle routing via React Router (SPA).
# The backend will focus solely on API endpoints.

@app.get("/", include_in_schema=False)
def root():
    return {"message": "AI Cardiovascular Risk Platform API is running. Please access the frontend separately."}

# ===============================
# HEALTH CHECK
# ===============================
@app.get("/health")
def health_check():
    try:
        from app.services.model_loader import get_single_lead_models, get_twelve_lead_models
        s_models, s_thresh = get_single_lead_models()
        t_models, t_thresh = get_twelve_lead_models()
        
        status_info = {
            "status": "ok",
            "single_lead_loaded": len(s_models),
            "twelve_lead_loaded": len(t_models),
            "single_lead_thresh": s_thresh,
            "twelve_lead_thresh": t_thresh
        }
    except Exception as e:
        status_info = {"status": "error", "detail": str(e)}

    return JSONResponse(status_info)

# ===============================
# STARTUP EVENT
# ===============================
@app.on_event("startup")
def startup_event():
    from app.services.model_loader import load_all_models
    load_all_models()
    print("✅ All ML models loaded successfully")

# ===============================
# API ROUTES
# ===============================
app.include_router(ecg.router)
app.include_router(diabetes.router)
app.include_router(spo2.router)
app.include_router(vitals.router)
app.include_router(bmi.router)
app.include_router(temperature.router)
app.include_router(final_risk.router)
app.include_router(state.router)
app.include_router(bp.router)
app.include_router(explanation.router)

# ===============================
# TEST TWILIO
# ===============================
@app.get("/test-twilio")
def test_twilio():
    send_sms_alert("✅ Test message from AI Heart Risk Platform")
    return {"status": "Message triggered"}

# ===============================
# RECORDING ENDPOINTS
# ===============================
@app.post("/api/start-recording")
def start_recording():
    STATE["is_recording"] = True
    STATE["recording"] = []
    return {"status": "Recording started"}

@app.post("/api/stop-recording")
def stop_recording():
    if not STATE["is_recording"]:
        return {"status": "No active recording"}

    STATE["is_recording"] = False
    data = STATE["recording"]
    
    timestamp = time.strftime("%Y%m%d-%H%M%S")
    filename = f"session_{timestamp}.json"
    filepath = os.path.join(BASE_DIR, "captured_sessions", filename)
    
    with open(filepath, "w") as f:
        json.dump(data, f)
    
    count = len(data)
    # Clear memory after saving
    STATE["recording"] = []
    
    return {
        "status": "Recording stopped",
        "filename": filename,
        "sample_count": count
    }
