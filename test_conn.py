import requests
import time

url = "http://localhost:8000/health"
print(f"Testing connectivity to {url}...")

try:
    start_time = time.time()
    response = requests.get(url, timeout=60)
    end_time = time.time()
    print(f"Status Code: {response.status_code}")
    print(f"Response Body: {response.json()}")
    print(f"Time taken: {end_time - start_time:.2f} seconds")
except requests.exceptions.RequestException as e:
    print(f"Connection failed: {e}")
except Exception as e:
    print(f"An error occurred: {e}")
