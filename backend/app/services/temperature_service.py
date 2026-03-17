def temperature_risk(temp_c: float):
    if temp_c < 35:
        return 0.6, "Hypothermia"
    elif temp_c <= 37.5:
        return 0.1, "Normal"
    elif temp_c <= 39:
        return 0.5, "Fever"
    else:
        return 0.8, "High Fever"
