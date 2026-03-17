def calculate_bmi(height_cm: float, weight_kg: float):
    height_m = height_cm / 100
    bmi = weight_kg / (height_m ** 2)

    if bmi < 18.5:
        bmi_risk = 0.3
        category = "Underweight"
    elif bmi < 25:
        bmi_risk = 0.1
        category = "Normal"
    elif bmi < 30:
        bmi_risk = 0.4
        category = "Overweight"
    else:
        bmi_risk = 0.7
        category = "Obese"

    return {
        "bmi": round(bmi, 2),
        "category": category,
        "bmi_risk": bmi_risk
    }
