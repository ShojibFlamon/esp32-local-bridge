// File: local-bridge.js
const { SerialPort } = require("serialport");
const express = require("express");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.json());

// --- CONFIG ---
const ESP32_PORT = "/dev/ttyUSB0";   // Your port
const BAUD_RATE   = 115200;

// Unique device ID (you can fetch from ESP32 later)
const DEVICE_ID = "ESP32-SP001";

let espAvailable = false;
let portESP = null;
let serialBuffer = "";

// ----------------------------------------------
// Initialize SerialPort
// ----------------------------------------------
function initSerial() {
  console.log("Trying to connect ESP32:", ESP32_PORT);

  portESP = new SerialPort({
    path: ESP32_PORT,
    baudRate: BAUD_RATE,
    autoOpen: false
  });

  portESP.open((err) => {
    if (err) {
      console.log("Cannot open ESP32 serial:", err.message);
      espAvailable = false;
      return;
    }

    console.log("ESP32 Connected via USB");
    espAvailable = true;
  });

  // Handle incoming serial data
  portESP.on("data", (data) => {
    serialBuffer += data.toString();

    // When a newline received, print message
    if (serialBuffer.includes("\n")) {
      console.log("ESP32 →", serialBuffer.trim());
      serialBuffer = "";
    }
  });

  portESP.on("close", () => {
    console.log("ESP32 Serial Port Closed");
    espAvailable = false;

    // Retry every 3 seconds
    console.log("Retrying in 3 seconds...");
    setTimeout(initSerial, 3000);
  });

  portESP.on("error", (err) => {
    console.log("Serial Error:", err.message);
    espAvailable = false;
  });
}

// Start serial connection
initSerial();

// ----------------------------------------------
//  API 1: Check device info
// ----------------------------------------------
app.get("/device-info", (req, res) => {
  console.log("Called device info api");
  res.json({
    status: espAvailable ? "available" : "not_available",
    device_id: espAvailable ? DEVICE_ID : null,
    port: ESP32_PORT
  });
});

// ----------------------------------------------
//  API 2: Send command to ESP32
// ----------------------------------------------
app.post("/send", (req, res) => {
  const command = req.body.command;

  if (!espAvailable) {
    return res.json({ success: false, message: "ESP32 not connected" });
  }

  if (!command) {
    return res.json({ success: false, message: "Missing command" });
  }

  console.log("Sending to ESP32 →", command);

  portESP.write(command + "\n", (err) => {
    if (err) {
      return res.json({ success: false, message: "Write error: " + err });
    }
    res.json({ success: true, sent: command });
  });
});

// ----------------------------------------------
// Start HTTP Server
// ----------------------------------------------
app.listen(3000, () => {
  console.log("Local Bridge Running → http://localhost:3000");
});
