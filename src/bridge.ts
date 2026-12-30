
import { Endpoint, ServerNode } from '@matter/node';
import { OnOffLightDevice, OnOffLightRequirements } from '@matter/node/devices/on-off-light';
import { TasmotaManager, TasmotaDevice } from './tasmota.js';
import { TasmotaMqttClient } from './mqtt.js';

export class TasmotaBridge {
    private server: ServerNode | undefined;

    constructor() { }

    async start() {
        // Initialize Matter configuration
        this.server = await ServerNode.create({
            id: 'tasmota-bridge',
            network: {
                port: 5540,
            },
            productDescription: {
                name: 'Tasmota Matter Bridge',
                deviceType: 0x000e, // Aggregator
            },
            basicInformation: {
                vendorName: 'Antigravity',
                vendorId: 0xFFF1,
                productName: 'Tasmota Bridge',
                productId: 0x8000,
                serialNumber: '12345678',
            },
        });

        const mqttClient = new TasmotaMqttClient();
        const manager = new TasmotaManager(mqttClient);

        manager.on('device', (device: TasmotaDevice) => {
            this.addDeviceToBridge(device).catch(err => {
                console.error(`Failed to add device ${device.config.id}:`, err);
            });
        });

        await this.server.start();
        console.log('Matter Bridge Server started');
    }

    private async addDeviceToBridge(tasmotaDevice: TasmotaDevice) {
        if (!this.server) return;

        console.log(`Adding device to bridge: ${tasmotaDevice.config.friendlyName}`);

        await this.server.add(createTasmotaEndpoint(tasmotaDevice));
    }
}

export function createTasmotaEndpoint(device: TasmotaDevice) {
    class TasmotaOnOffServer extends OnOffLightRequirements.OnOffServer {
        override async on() {
            await super.on();
            device.setPower(true);
        }

        override async off() {
            await super.off();
            device.setPower(false);
        }
    }

    return new Endpoint(OnOffLightDevice.with(TasmotaOnOffServer), {
        id: device.config.id,
    });
}
