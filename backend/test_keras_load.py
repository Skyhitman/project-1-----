import sys
import tensorflow as tf
from tensorflow.keras.models import load_model
import tensorflow.keras.backend as K

print(tf.__version__)

def focal(*args, **kwargs):
    def focal_loss_fixed(y_true, y_pred):
        gamma=2.
        alpha=0.25
        y_pred = K.clip(y_pred, K.epsilon(), 1.0 - K.epsilon())
        pt_1 = tf.where(tf.equal(y_true, 1), y_pred, tf.ones_like(y_pred))
        pt_0 = tf.where(tf.equal(y_true, 0), y_pred, tf.zeros_like(y_pred))
        return -K.sum(alpha * K.pow(1. - pt_1, gamma) * K.log(pt_1)) - K.sum((1 - alpha) * K.pow(pt_0, gamma) * K.log(1. - pt_0))
    return focal_loss_fixed

def focal_loss_fixed(y_true, y_pred):
    gamma=2.
    alpha=0.25
    y_pred = K.clip(y_pred, K.epsilon(), 1.0 - K.epsilon())
    pt_1 = tf.where(tf.equal(y_true, 1), y_pred, tf.ones_like(y_pred))
    pt_0 = tf.where(tf.equal(y_true, 0), y_pred, tf.zeros_like(y_pred))
    return -K.sum(alpha * K.pow(1. - pt_1, gamma) * K.log(pt_1)) - K.sum((1 - alpha) * K.pow(pt_0, gamma) * K.log(1. - pt_0))

custom_objects = {
    'focal_loss': focal,
    'focal_loss_fixed': focal_loss_fixed,
    'focal': focal,
    'focal_loss_fn': focal
}

print("Trying to load model...")
try:
    model = load_model('app/models/single_lead_member_0.keras', custom_objects=custom_objects)
    print("Success!")
except Exception as e:
    print(f"Failed to load: {e}")
