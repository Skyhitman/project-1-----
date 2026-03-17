import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
# Single-lead ensemble (for ESP32 live analysis)
SINGLE_LEAD_MODELS = [
    os.path.join(BASE_DIR, "app", "models", "single_lead_member_0.keras"),
    os.path.join(BASE_DIR, "app", "models", "single_lead_member_1.keras"),
    os.path.join(BASE_DIR, "app", "models", "single_lead_member_2.keras")
]
SINGLE_LEAD_THRESHOLD = os.path.join(BASE_DIR, "app", "models", "single_lead_threshold.npy")

# 12-lead ensemble (for PhysioNet file uploads)
TWELVE_LEAD_MODELS = [
    os.path.join(BASE_DIR, "app", "models", "member_0_best.h5"),
    os.path.join(BASE_DIR, "app", "models", "member_1_best.h5"),
    os.path.join(BASE_DIR, "app", "models", "member_2_best.h5")
]
TWELVE_LEAD_THRESHOLD = os.path.join(BASE_DIR, "app", "models", "12lead_threshold.npy")


os.makedirs(UPLOAD_DIR, exist_ok=True)
