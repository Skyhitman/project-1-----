import serial
import time

try:
    ser = serial.Serial('COM3', 115200, timeout=2)
    print("Successfully opened COM3")
    time.sleep(2)
    if ser.in_waiting:
        line = ser.readline().decode('utf-8').strip()
        print(f"Data from ESP32: {line}")
    else:
        print("Connected but no data received yet.")
    ser.close()
except Exception as e:
    print(f"Error: {e}")
