import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()
MANUAL_KEY = "AIzaSyBzzYaMAC9-4ePWoizdwf1FrCbYoTatevs"
genai.configure(api_key=MANUAL_KEY)

print("Available models:")
for m in genai.list_models():
    if 'generateContent' in m.supported_generation_methods:
        print(m.name)
