/*
 * ========================================
 * IoT Sensor Kebakaran - ESP8266
 * ========================================
 */

#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClientSecure.h>

// ===============================
// KONFIGURASI
// ===============================
const char* WIFI_SSID     = "P";
const char* WIFI_PASSWORD = "itusandinya";

const char* API_URL = "https://iot-kebakaran-api-production.up.railway.app/api/sensor";
const char* API_KEY = "IoT-Kebakaran-Secret-Key-2026";

#define FLAME_SENSOR_PIN D5

const unsigned long SEND_INTERVAL = 5000;
unsigned long lastSendTime = 0;

// ===============================
void setup() {
  Serial.begin(115200);
  delay(100);

  Serial.println();
  Serial.println("========================================");
  Serial.println("   IoT Sensor Kebakaran - ESP8266");
  Serial.println("========================================");

  pinMode(FLAME_SENSOR_PIN, INPUT);
  connectWiFi();
}

// ===============================
void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    connectWiFi();
  }

  if (millis() - lastSendTime >= SEND_INTERVAL) {
    lastSendTime = millis();
    int flameValue = readFlameSensor();
    sendDataToAPI(flameValue);
  }
}

// ===============================
void connectWiFi() {
  Serial.print("[WIFI] Connecting to ");
  Serial.println(WIFI_SSID);

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int retry = 0;
  while (WiFi.status() != WL_CONNECTED && retry < 40) {
    delay(500);
    Serial.print(".");
    retry++;
  }

  Serial.println();
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("[WIFI] Connected!");
    Serial.print("[WIFI] IP: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("[WIFI] FAILED! Will retry...");
  }
}

// ===============================
int readFlameSensor() {
  int raw = digitalRead(FLAME_SENSOR_PIN);
  // HIGH = Api terdeteksi, LOW = Aman (sesuai konfigurasi sensor Anda)
  int detected = (raw == HIGH) ? 1 : 0;

  Serial.println("----------------------------------");
  Serial.print("[SENSOR] Raw: ");
  Serial.println(raw == HIGH ? "HIGH (Api Terdeteksi)" : "LOW (Aman)");
  Serial.print("[SENSOR] Status: ");
  Serial.println(detected ? "🔥 TERDETEKSI" : "✓ AMAN");

  return detected;
}

// ===============================
void sendDataToAPI(int flameValue) {
  WiFiClientSecure client;
  client.setInsecure(); // Required for Railway HTTPS

  HTTPClient http;

  if (!http.begin(client, API_URL)) {
    Serial.println("[API] ✗ Unable to connect");
    return;
  }

  http.addHeader("Content-Type", "application/json");
  http.addHeader("Accept", "application/json");
  http.addHeader("X-API-KEY", API_KEY);

  // Status text sesuai dengan yang diharapkan aplikasi
  String statusText = flameValue ? "BAHAYA" : "AMAN";

  // ====== PAYLOAD SESUAI STRUKTUR DATABASE ======
  // Waktu tidak dikirim, biarkan Backend (Laravel/MySQL) yang input waktu server (Realtime)
  String payload = "{";
  payload += "\"status\":\"" + statusText + "\",";
  payload += "\"suhu\":" + String(flameValue) + ",";
  payload += "\"lokasi\":\"Ruang Server\",";
  payload += "\"api\":true";
  payload += "}";

  Serial.print("[API] Payload: ");
  Serial.println(payload);

  int code = http.POST(payload);

  Serial.print("[API] Code: ");
  Serial.println(code);

  if (code > 0) {
    Serial.print("[API] Response: ");
    Serial.println(http.getString());
    if (code == 200 || code == 201) {
      Serial.println("[API] ✓ Data sent successfully!");
    }
  } else {
    Serial.print("[API] Error: ");
    Serial.println(http.errorToString(code));
  }

  http.end();
  Serial.println("----------------------------------");
}
