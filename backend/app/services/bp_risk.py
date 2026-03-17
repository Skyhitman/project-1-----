def calculate_bp_risk(systolic: int, diastolic: int):

    if systolic < 120 and diastolic < 80:
        score = 0.1
        level = "NORMAL"

    elif 120 <= systolic < 140 or 80 <= diastolic < 90:
        score = 0.4
        level = "MODERATE"

    else:
        score = 0.8
        level = "HIGH"

    return {
        "bp_risk": score,
        "level": level,
        "systolic": systolic,
        "diastolic": diastolic
    }
