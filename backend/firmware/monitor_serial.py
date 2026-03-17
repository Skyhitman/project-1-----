import serial
import time

try:
    ser = serial.Serial('COM3', 115200, timeout=1)
    print("Reading serial for 5 seconds...")
    start_time = time.time()
    while time.time() - start_time < 5:
        if ser.in_waiting:
            line = ser.readline().decode('utf-8', errors='ignore').strip()
            print(line)
    ser.close()
except Exception as e:
    print(f"Error: {e}")
