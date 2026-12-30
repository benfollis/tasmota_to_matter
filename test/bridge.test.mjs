import { strict as assert } from 'node:assert';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

test('Matter on, off, and toggle commands forward to the Tasmota device', async () => {
    const storagePath = await mkdtemp(join(tmpdir(), 'tasmota-matter-test-'));
    const { config } = await import('@matter/nodejs/config');
    config.defaultStoragePath = storagePath;
    config.trapProcessSignals = false;
    await import('@matter/nodejs');
    const { ServerNode } = await import('@matter/node');
    const { createTasmotaEndpoint } = await import('../dist/bridge.js');

    let node;
    try {
        node = await ServerNode.create({
            id: 'test-bridge',
            productDescription: { name: 'Test Bridge', deviceType: 0x000e },
            basicInformation: {
                vendorName: 'Test',
                vendorId: 0xFFF1,
                productName: 'Test Bridge',
                productId: 0x8000,
                serialNumber: 'test',
            },
        });
        const commands = [];
        const endpoint = createTasmotaEndpoint({
            config: { id: 'test-device' },
            setPower: value => commands.push(value),
        });
        await node.add(endpoint);
        await endpoint.act(agent => agent.onOff.on());
        await endpoint.act(agent => agent.onOff.off());
        await endpoint.act(agent => agent.onOff.toggle());

        assert.deepEqual(commands, [true, false, true]);
        assert.equal(endpoint.state.onOff.onOff, true);
    } finally {
        await node?.close();
        await rm(storagePath, { recursive: true, force: true });
    }
});
