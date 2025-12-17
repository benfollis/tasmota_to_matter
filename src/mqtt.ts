
import mqtt from 'mqtt';
import dotenv from 'dotenv';
import { EventEmitter } from 'events';

dotenv.config();

export class TasmotaMqttClient extends EventEmitter {
    private client: mqtt.MqttClient;

    constructor() {
        super();
        const brokerUrl = process.env.MQTT_BROKER_URL || 'mqtt://localhost';
        const options: mqtt.IClientOptions = {
            username: process.env.MQTT_USERNAME,
            password: process.env.MQTT_PASSWORD,
        };

        this.client = mqtt.connect(brokerUrl, options);

        this.client.on('connect', () => {
            console.log('Connected to MQTT broker');
            this.subscribe('tasmota/discovery/#');
        });

        this.client.on('message', (topic, message) => {
            this.emit('message', topic, message.toString());
        });

        this.client.on('error', (err) => {
            console.error('MQTT Error:', err);
        });
    }

    subscribe(topic: string) {
        this.client.subscribe(topic, (err) => {
            if (err) {
                console.error(`Failed to subscribe to ${topic}`, err);
            }
        });
    }

    publish(topic: string, message: string) {
        this.client.publish(topic, message);
    }
}
