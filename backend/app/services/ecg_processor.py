import numpy as np
import wfdb
from scipy.signal import butter, filtfilt, iirnotch
import os

DOWNSAMPLE_FACTOR = 4
FS = 500

def bandpass_filter(sig, low=0.5, high=40):
    b, a = butter(3, [low/(FS/2), high/(FS/2)], btype='band')
    return filtfilt(b, a, sig, axis=0)

def notch_filter(sig, freq=50, q=30):
    b, a = iirnotch(freq, q, FS)
    return filtfilt(b, a, sig, axis=0)

def preprocess_ecg(ecg_path: str):
    record = wfdb.rdrecord(ecg_path.replace(".dat", ""))
    signal = record.p_signal

    # Downsample
    signal = signal[::DOWNSAMPLE_FACTOR, :]

    # Bandpass (CRITICAL)
    signal = bandpass_filter(signal)

    # Z-score normalization (CRITICAL)
    signal = (signal - signal.mean(axis=0)) / (signal.std(axis=0) + 1e-6)

    # Fix length
    signal = signal[:1250, :]
    if signal.shape[0] < 1250:
        pad = 1250 - signal.shape[0]
        signal = np.pad(signal, ((0, pad), (0, 0)))

    return np.expand_dims(signal, axis=0)

def preprocess_esp32_signal(raw_values: list):
    """
    Process an array of exactly 1250 raw ECG values from ESP32 ADC (0-4095)
    matching the training pipeline.
    """
    signal = np.array(raw_values, dtype=float)
    if signal.ndim == 1:
        signal = np.expand_dims(signal, axis=1)

    # 1. Map 0-4095 to -1 to 1 (Assuming 12-bit ADC)
    signal = (signal / 4095.0) * 2.0 - 1.0

    # 2. Notch filter 50Hz
    signal = notch_filter(signal)

    # 3. Bandpass filter 0.5 - 40Hz
    signal = bandpass_filter(signal, low=0.5, high=40)

    # 4. Standard Z-score normalization
    signal = (signal - signal.mean(axis=0)) / (signal.std(axis=0) + 1e-6)

    # 5. Reshape to (1, 1250, 1)
    if signal.shape[0] > 1250:
        signal = signal[:1250, :]
    elif signal.shape[0] < 1250:
        pad = 1250 - signal.shape[0]
        signal = np.pad(signal, ((0, pad), (0, 0)))

    return np.expand_dims(signal, axis=0)
