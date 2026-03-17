import tensorflow as tf
from tensorflow.keras.models import load_model
import tensorflow.keras.backend as K
import os

def focal(*args, **kwargs):
    def focal_loss_fixed(y_true, y_pred):
        return K.sum(y_true - y_pred)
    return focal_loss_fixed

custom_objects = {'focal': focal}

models = [
    'backend/app/models/single_lead_member_0.keras',
    'backend/app/models/member_0_best.h5'
]

for m_path in models:
    if os.path.exists(m_path):
        try:
            model = load_model(m_path, custom_objects=custom_objects, compile=False)
            print(f"Model: {m_path}")
            print(f"Input shape: {model.input_shape}")
        except Exception as e:
            print(f"Error loading {m_path}: {e}")
    else:
        print(f"Not found: {m_path}")
