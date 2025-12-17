
import { ServerNode } from '@matter/node';
// @ts-ignore
import { OnOffLightDevice } from '@matter/node/devices/on-off-light.js';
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
            this.addDeviceToBridge(device);
        });

        await this.server.start();
        console.log('Matter Bridge Server started');
    }

    private async addDeviceToBridge(tasmotaDevice: TasmotaDevice) {
        if (!this.server) return;

        console.log(`Adding device to bridge: ${tasmotaDevice.config.friendlyName}`);

        // Create an OnOff Light endpoint (maps well to standard Tasmota switches)
        const endpoint = new OnOffLightDevice({
            id: tasmotaDevice.config.id,
            name: tasmotaDevice.config.friendlyName,
        });

        // Add command handler
        endpoint.addCommandHandler('on', async () => {
            tasmotaDevice.setPower(true);
        });

        endpoint.addCommandHandler('off', async () => {
            tasmotaDevice.setPower(false);
        });

        // TODO: Handle state updates from Tasmota to Matter (requires setting attribute on endpoint)

        await this.server.add(endpoint);
    }
}
