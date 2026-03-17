import serial
import requests
import time
import argparse

# The FastAPI live endpoint
API_URL = "http://localhost:8000/ecg/live"

def main(port, baudrate, chunk_size):
    print(f"Connecting to ESP32 on {port} at {baudrate} baud...")
    
    try:
        ser = serial.Serial(port, baudrate, timeout=1)
        # Give it a second to initialize
        time.sleep(2)
        print("Connected! Reading data...")
    except Exception as e:
        print(f"Failed to connect to {port}: {e}")
        return

    buffer = []
    
    while True:
        try:
            line = ser.readline().decode('utf-8').strip()
            if line:
                try:
                    # Convert to float (assuming AD8232 outputs an integer or float string)
                    val = float(line)
                    buffer.append(val)
                    
                    if len(buffer) >= chunk_size:
                        print(f"Collected {chunk_size} samples. Sending to {API_URL}...")
                        
                        payload = {"values": buffer}
                        # Send POST request
                        try:
                            response = requests.post(API_URL, json=payload, timeout=5)
                            if response.status_code == 200:
                                result = response.json()
                                ecg_state = result.get('ecg', {})
                                print(f"✅ Success! Risk Level: {ecg_state.get('level')} | Confidence: {ecg_state.get('risk')}")
                            else:
                                print(f"❌ Server Error {response.status_code}: {response.text}")
                        except requests.exceptions.RequestException as e:
                            print(f"❌ Failed to reach backend: {e}")
                        
                        # Clear buffer for the next chunk
                        buffer = []
                        
                except ValueError:
                    # Not a number (could be initialization text from ESP32)
                    pass

        except KeyboardInterrupt:
            print("\nStopping...")
            break
        except Exception as e:
            print(f"Error reading serial: {e}")
            break

    ser.close()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Read ECG data from ESP32 via Serial and send to backend")
    parser.add_argument("--port", type=str, required=True, help="COM port (e.g. COM3 or /dev/ttyUSB0)")
    parser.add_argument("--baudrate", type=int, default=115200, help="Baud rate (default: 115200)")
    parser.add_argument("--samples", type=int, default=5000, help="Number of samples per chunk (10s at 500Hz = 5000)")
    args = parser.parse_args()
    
    main(args.port, args.baudrate, args.samples)
