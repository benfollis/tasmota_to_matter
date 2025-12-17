
import { TasmotaMqttClient } from './mqtt.js';

export interface TasmotaDeviceConfig {
    id: string; // MAC address or unique ID
    friendlyName: string;
    topic: string; // Base topic e.g. "tasmota/discovery/MAC/"
    fullTopic: string;
    ip: string;
    features: string[]; // ['light', 'switch', 'dimmer']
}

export class TasmotaDevice {
    public onOff: boolean = false;
    public brightness: number = 0;

    constructor(
        public config: TasmotaDeviceConfig,
        private mqtt: TasmotaMqttClient
    ) {
        // Subscribe to status updates
        // Telemetry: tele/TOPIC/STATE
        // Status: stat/TOPIC/RESULT
        const topic = config.fullTopic.replace('%prefix%', '+').replace('%topic%', '+');
        // A bit complex to reverse engineer fullTopic, usually we assume standard "stat/device/POWER"
    }

    setPower(on: boolean) {
        const cmdTopic = `cmnd/${this.config.topic}/Power`;
        this.mqtt.publish(cmdTopic, on ? 'ON' : 'OFF');
        this.onOff = on;
    }
}

import { EventEmitter } from 'events';

export class TasmotaManager extends EventEmitter {
    private devices: Map<string, TasmotaDevice> = new Map();

    constructor(private mqtt: TasmotaMqttClient) {
        super();
        this.mqtt.on('message', (topic, message) => {
            if (topic.startsWith('tasmota/discovery/')) {
                this.handleDiscovery(topic, message);
            }
        });
    }

    private handleDiscovery(topic: string, message: string) {
        try {
            const data = JSON.parse(message);
            // Example payload from Tasmota Native Discovery:
            // { "ip": "192.168.1.100", "dn": "Tasmota", "fn": ["Tasmota", null, null, null], "mac": "...", "md": "...", "ty": 0, "if": 0, "ofln": "Offline", "onln": "Online", "state": ["OFF", "ON", "TOGGLE", "HOLD"], "sw": "1.0", "t": "tasmota_XXXXXX", "ft": "%prefix%/%topic%/", "tp": ["cmnd", "stat", "tele"] }

            const mac = data.mac;
            if (!this.devices.has(mac)) {
                console.log(`Discovered Tasmota device: ${data.dn} (${mac})`);
                const config: TasmotaDeviceConfig = {
                    id: mac,
                    friendlyName: data.fn[0] || data.dn,
                    topic: data.t,
                    fullTopic: data.ft,
                    ip: data.ip,
                    features: ['switch'] // Simplified for now
                };
                const device = new TasmotaDevice(config, this.mqtt);
                this.devices.set(mac, device);
                this.emit('device', device);
            }
        } catch (e) {
            console.error('Failed to parse discovery message', e);
        }
    }
}
