import '@matter/nodejs';
import '@matter/node/load';
import '@matter/node';
import { TasmotaBridge } from './bridge.js';
import dotenv from 'dotenv';

dotenv.config();

console.log('Starting Tasmota Matter Bridge...');


const bridge = new TasmotaBridge();
bridge.start().then(() => {
    // console.log("Bridge started");
}).catch((err) => {
    console.error('Failed to start bridge:', err);
    process.exit(1);
});
