def calculate_final_risk(
    *,
    ecg: float,
    vitals: dict,
    diabetes: float = 0.2,
    spo2: float = 0.2,
    bmi: float = 0.2,
    temperature: float = 0.2
):
    """
    All values must be normalized (0–1)
    """

    heart_rate = vitals.get("heart_rate_risk", 0.2)
    breath_rate = vitals.get("breath_rate_risk", 0.2)

    final_score = (
        0.30 * ecg +
        0.15 * diabetes +
        0.10 * spo2 +
        0.10 * heart_rate +
        0.10 * breath_rate +
        0.15 * bmi +
        0.10 * temperature
    )

    if final_score > 0.6:
        level = "HIGH"
    elif final_score > 0.3:
        level = "MODERATE"
    else:
        level = "NORMAL"

    return {
        "final_risk": round(float(final_score), 3),
        "level": level
    }
