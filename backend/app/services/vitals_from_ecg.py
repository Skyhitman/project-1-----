import numpy as np
from scipy.signal import find_peaks
from app.services.ecg_processor import preprocess_ecg

FS = 125  # ECG sampling frequency (Hz)


def extract_vitals(dat_path: str):
    ecg = preprocess_ecg(dat_path)
    lead = ecg[0, :, 0]

    # ---- R-PEAK DETECTION ----
    distance = int(0.3 * FS)  # 300 ms
    peaks, _ = find_peaks(
        lead,
        height=np.std(lead),
        distance=distance
    )

    if len(peaks) < 2:
        return {
            "heart_rate": None,
            "breath_rate": None,
            "heart_rate_risk": 0.5,
            "breath_rate_risk": 0.5
        }

    rr_intervals = np.diff(peaks) / FS  # seconds

    # ---- HEART RATE ----
    heart_rate = 60 / np.mean(rr_intervals)
    heart_rate = float(np.clip(heart_rate, 30, 200))

    hr_risk = 0.7 if heart_rate < 50 or heart_rate > 110 else 0.2

    # ---- RESPIRATION (ECG-DERIVED, APPROX) ----
    breath_rate = 60 / (np.mean(rr_intervals) * 4)
    breath_rate = float(np.clip(breath_rate, 6, 40))

    br_risk = 0.6 if breath_rate < 10 or breath_rate > 25 else 0.2

    return {
        "heart_rate": round(heart_rate, 1),
        "breath_rate": round(breath_rate, 1),
        "heart_rate_risk": hr_risk,
        "breath_rate_risk": br_risk
    }
