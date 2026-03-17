import sys
import os

# Add backend to path
sys.path.append(os.path.abspath(os.path.join(os.getcwd(), 'backend')))

try:
    from app.services.ecg_processor import preprocess_ecg
    from app.services.model_loader import get_models
    from app.services.vitals_from_ecg import extract_vitals
    import numpy as np

    dat_path = os.path.abspath(os.path.join('backend', 'uploads', '00996_hr.dat'))
    print(f"Testing with: {dat_path}")
    
    if not os.path.exists(dat_path):
        print(f"File not found: {dat_path}")
        sys.exit(1)

    print("Preprocessing ECG...")
    ecg_input = preprocess_ecg(dat_path)
    print("Preprocessing successful!")
    print(f"Result shape: {ecg_input.shape}")

    print("Extracting vitals...")
    vitals = extract_vitals(dat_path)
    print(f"Vitals extracted: {vitals}")

    print("Loading models...")
    models, threshold = get_models()
    print(f"Models loaded successfully! Threshold: {threshold}")

    print("Running ensemble prediction...")
    preds = []
    for i, model in enumerate(models):
        print(f"Predicting with model {i}...")
        result = model.predict(ecg_input, verbose=0)
        preds.append(float(result[0][0]))
        print(f"Model {i} score: {preds[-1]}")

    ensemble_score = sum(preds) / len(preds)
    is_mi = ensemble_score >= threshold
    print(f"Ensemble score: {ensemble_score}")
    print(f"Is MI: {is_mi}")

except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()
