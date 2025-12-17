# Tasmota to Matter Bridge

A Node.js bridge that exposes Tasmota devices (via MQTT) to the Matter ecosystem. This allows you to control your Tasmota-flashed devices using Apple Home, Google Home, Alexa, or any other Matter-compatible controller.

## Features
- **Auto-Discovery**: Automatically detects Tasmota devices using Native Discovery (`SetOption19 0`).
- **Matter Support**: Exposes devices as standard Matter On/Off Lights.
- **Local Control**: Runs entirely locally using MQTT.

## Prerequisites
- **Node.js**: Version 18 or higher (v20 recommended).
- **MQTT Broker**: A running MQTT broker (e.g., Mosquitto).
- **Tasmota Devices**: Flashed with Tasmota 9.2+ and configured for MQTT.

## Installation

1.  **Clone/Download** the repository.
2.  **Setup Node.js**:
    This project includes an `.nvmrc` file. If you use [nvm](https://github.com/nvm-sh/nvm):
    ```bash
    nvm use
    ```
    Otherwise, ensure you are running Node.js v18+.

3.  **Install Dependencies**:
    ```bash
    npm install
    ```

## Configuration

1.  **Environment Variables**:
    Create a `.env` file in the root directory (optional if using defaults):
    ```env
    # Default: mqtt://localhost
    MQTT_BROKER_URL=mqtt://192.168.1.10
    
    # Optional credentials
    # MQTT_USERNAME=user
    # MQTT_PASSWORD=pass
    ```

2.  **Tasmota Configuration**:
    Ensure your Tasmota devices have **Native Discovery** enabled. Run this command in the Tasmota Console:
    ```
    SetOption19 0
    ```

## Usage

Start the bridge:
```bash
npm start
```

### Pairing
1.  When started, the application will display a **QR Code** and a textual pairing code in the terminal.
2.  Open your Matter controller app (e.g., Apple Home on iOS).
3.  Select "Add Accessory" and scan the QR code.
4.  Your Tasmota devices should appear as lights!

## Troubleshooting
- **No Devices Found**: 
  - Check your MQTT connection.
  - Verify `SetOption19 0` is set on your devices.
  - Ensure the bridge is connected to the same MQTT broker as your devices.
- **Connection Refused**: Check the `MQTT_BROKER_URL` in your `.env` file.
