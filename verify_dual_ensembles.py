import sys
import os

# Add backend to path
sys.path.append(os.path.abspath(os.path.join(os.getcwd(), 'backend')))

try:
    from app.services.model_loader import get_single_lead_models, get_twelve_lead_models
    import numpy as np

    print("--- TESTING SINGLE-LEAD ENSEMBLE ---")
    s_models, s_thresh = get_single_lead_models()
    print(f"Single-lead models: {len(s_models)}, Threshold: {s_thresh}")
    s_input = np.random.rand(1, 1250, 1)
    s_pred = s_models[0].predict(s_input, verbose=0)
    print(f"Single-lead dummy prediction: {s_pred[0][0]}")

    print("\n--- TESTING 12-LEAD ENSEMBLE ---")
    t_models, t_thresh = get_twelve_lead_models()
    print(f"12-lead models: {len(t_models)}, Threshold: {t_thresh}")
    t_input = np.random.rand(1, 1250, 12)
    t_pred = t_models[0].predict(t_input, verbose=0)
    print(f"12-lead dummy prediction: {t_pred[0][0]}")

    print("\n✅ Verification Successful!")

except Exception as e:
    print(f"\n❌ Verification Failed: {e}")
    import traceback
    traceback.print_exc()
