/*
  ESP32 AD8232 ECG — WebSocket Server on port 81
  Reads AD8232 at ~500Hz and streams values over WebSocket.

  Wiring:
    AD8232 GND    → ESP32 GND
    AD8232 3.3V   → ESP32 3.3V
    AD8232 OUTPUT → ESP32 GPIO 34
    AD8232 LO+    → ESP32 GPIO 32
    AD8232 LO-    → ESP32 GPIO 33
*/

#include <Arduino.h>
#include <WebSocketsServer.h>
#include <WiFi.h>

// WiFi credentials passed via build flags in platformio.ini
const char *ssid = WIFI_SSID;
const char *password = WIFI_PASSWORD;

const int ECG_PIN = 34;
const int LO_PLUS = 32;
const int LO_MINUS = 33;

WebSocketsServer webSocket = WebSocketsServer(81);

void webSocketEvent(uint8_t num, WStype_t type, uint8_t *payload,
                    size_t length) {
  switch (type) {
  case WStype_CONNECTED:
    Serial.printf("[WS] Client #%u connected\n", num);
    break;
  case WStype_DISCONNECTED:
    Serial.printf("[WS] Client #%u disconnected\n", num);
    break;
  default:
    break;
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(LO_PLUS, INPUT);
  pinMode(LO_MINUS, INPUT);

  // Connect to WiFi
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();
  Serial.print("Connected! IP: ");
  Serial.println(WiFi.localIP());

  // Wait 5 seconds so the user can read the IP address before data starts flooding the serial monitor
  delay(5000);

  // Start WebSocket server
  webSocket.begin();
  webSocket.onEvent(webSocketEvent);
  Serial.println("WebSocket server started on port 81");
}

void loop() {
  webSocket.loop();

  unsigned long startMicros = micros();

  int value = 0;
  if ((digitalRead(LO_PLUS) == 1) || (digitalRead(LO_MINUS) == 1)) {
    value = 0; // Leads off
  } else {
    value = analogRead(ECG_PIN);
  }

  // Send to all connected WebSocket clients
  String msg = String(value);
  webSocket.broadcastTXT(msg);

  // Also print to Serial for debugging
  Serial.println(value);

  // Maintain ~500Hz sample rate (2000 microseconds per sample)
  unsigned long elapsed = micros() - startMicros;
  if (elapsed < 2000) {
    delayMicroseconds(2000 - elapsed);
  }
}
