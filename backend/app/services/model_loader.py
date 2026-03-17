import numpy as np
import tensorflow as tf
import tensorflow.keras.backend as K
from tensorflow.keras.models import load_model
from app.config import (
    SINGLE_LEAD_MODELS, SINGLE_LEAD_THRESHOLD,
    TWELVE_LEAD_MODELS, TWELVE_LEAD_THRESHOLD
)

# Global stores
models_cache = {
    "single": {"models": [], "threshold": None},
    "12lead": {"models": [], "threshold": None}
}


def focal(gamma=2., alpha=0.25):
    """Focal loss matching training definition."""
    def focal_loss_fixed(y_true, y_pred):
        y_pred = K.clip(y_pred, K.epsilon(), 1.0 - K.epsilon())
        pt_1 = tf.where(tf.equal(y_true, 1), y_pred, tf.ones_like(y_pred))
        pt_0 = tf.where(tf.equal(y_true, 0), y_pred, tf.zeros_like(y_pred))
        return (
            -K.sum(alpha * K.pow(1. - pt_1, gamma) * K.log(pt_1))
            - K.sum((1 - alpha) * K.pow(pt_0, gamma) * K.log(1. - pt_0))
        )
    return focal_loss_fixed


def load_models(lead_type="single"):
    """Load and cache models for the specified lead type."""
    global models_cache
    
    if lead_type not in models_cache:
        raise ValueError(f"Invalid lead_type: {lead_type}")

    cache = models_cache[lead_type]
    
    if not cache["models"]:
        paths = SINGLE_LEAD_MODELS if lead_type == "single" else TWELVE_LEAD_MODELS
        print(f"Loading {lead_type} models...")
        cache["models"] = [
            load_model(path, custom_objects={"focal": focal}, compile=False)
            for path in paths
        ]

    if cache["threshold"] is None:
        path = SINGLE_LEAD_THRESHOLD if lead_type == "single" else TWELVE_LEAD_THRESHOLD
        cache["threshold"] = float(np.load(path))

    return cache["models"], cache["threshold"]


def get_single_lead_models():
    return load_models("single")


def get_twelve_lead_models():
    return load_models("12lead")


# For backward compatibility / eager loading
def load_all_models():
    load_models("single")
    load_models("12lead")
