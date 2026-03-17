def calculate_diabetes_risk(data):
    risk = 0.0

    # Known diabetic
    if data.diabetic:
        risk = max(risk, 0.8)

    # HbA1c based risk
    if data.hba1c is not None:
        if data.hba1c >= 6.5:
            risk = max(risk, 0.75)
        elif data.hba1c >= 5.7:
            risk = max(risk, 0.4)

    # Fasting glucose based risk
    if data.fasting_glucose is not None:
        if data.fasting_glucose >= 126:
            risk = max(risk, 0.7)
        elif data.fasting_glucose >= 100:
            risk = max(risk, 0.4)

    return {
        "diabetes_risk": round(risk, 3),
        "level": "HIGH" if risk > 0.6 else "NORMAL"
    }
