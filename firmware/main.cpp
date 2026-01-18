#include <Arduino.h>
#include <WiFi.h>
#include <ArduinoWebsockets.h>
#include <ArduinoJson.h>

// Configuration
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* websocket_server_host = "192.168.1.100"; // Replace with your computer's IP
const uint16_t websocket_server_port = 3000;         // Standard dev port, or whatever your WS server runs on

using namespace websockets;

WebsocketsClient client;

// Piezo Configuration
const int PIEZO_COUNT = 8;
const int piezoPins[PIEZO_COUNT] = {34, 35, 32, 33, 25, 26, 27, 14}; // Example pins
int threshold = 500; // Adjust based on sensitivity

// Function to handle incoming messages (optional for this use case)
void onMessageCallback(WebsocketsMessage message) {
    Serial.print("Got Message: ");
    Serial.println(message.data());
}

void onEventsCallback(WebsocketsEvent event, String data) {
    if(event == WebsocketsEvent::ConnectionOpened) {
        Serial.println("Connection Opened");
    } else if(event == WebsocketsEvent::ConnectionClosed) {
        Serial.println("Connection Closed");
    } else if(event == WebsocketsEvent::GotPing) {
        Serial.println("Got Ping!");
    } else if(event == WebsocketsEvent::GotPong) {
        Serial.println("Got Pong!");
    }
}

void setup() {
    Serial.begin(115200);

    // Connect to WiFi
    WiFi.begin(ssid, password);
    while (WiFi.status() != WL_CONNECTED) {
        delay(500);
        Serial.print(".");
    }
    Serial.println("");
    Serial.println("WiFi Connected");

    // Setup Websocket
    client.onMessage(onMessageCallback);
    client.onEvent(onEventsCallback);

    // Connect to server
    // Note: In a real scenario, you might want a reconnection loop in loop()
    bool connected = client.connect(websocket_server_host, websocket_server_port, "/api/ws"); // Example path
    if (connected) {
        Serial.println("Websocket Connected!");
        client.send("{\"type\":\"handshake\",\"device\":\"esp32\"}");
    } else {
        Serial.println("Websocket Connection Failed!");
    }

    // Setup Piezo Pins
    for (int i = 0; i < PIEZO_COUNT; i++) {
        pinMode(piezoPins[i], INPUT);
    }
}

void loop() {
    client.poll();

    // Simple polling for piezo hits
    // In a real high-performance scenario, you'd use interrupts or a dedicated ADC task
    for (int i = 0; i < PIEZO_COUNT; i++) {
        int val = analogRead(piezoPins[i]);
        if (val > threshold) {
            // Detected a hit
            StaticJsonDocument<200> doc;
            doc["type"] = "NOTE_ON";
            doc["note"] = i;
            doc["velocity"] = map(val, threshold, 4095, 0, 127);

            String jsonString;
            serializeJson(doc, jsonString);

            client.send(jsonString);

            // Debounce or wait to avoid multiple triggers for same hit
            delay(50);
        }
    }

    // Maintain connection
    if (!client.available() && WiFi.status() == WL_CONNECTED) {
         // Reconnect logic would go here
         // client.connect(...)
    }
}
