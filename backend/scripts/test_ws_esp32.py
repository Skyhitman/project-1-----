import asyncio
import websockets
import random

async def handler(websocket):
    print(f"Client connected from {websocket.remote_address}")
    try:
        # Send 1250 dummy ADC values between 0 and 4095
        for _ in range(1250):
            val = random.randint(1500, 2500)
            await websocket.send(str(val))
            await asyncio.sleep(0.002) # Simulate 500Hz
        print("Finished sending 1250 samples")
    except websockets.exceptions.ConnectionClosed:
        print("Connection closed")

async def main():
    print("Starting ESP32 Mock Server on port 81...")
    async with websockets.serve(handler, "127.0.0.1", 81):
        await asyncio.Future()

if __name__ == "__main__":
    asyncio.run(main())
