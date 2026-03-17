def calculate_spo2_risk(spo2: float):
    if spo2 >= 95:
        risk = 0.1
    elif spo2 >= 90:
        risk = 0.4
    else:
        risk = 0.8

    return {
        "spo2_risk": risk,
        "level": "SEVERE" if risk > 0.6 else "NORMAL"
    }
