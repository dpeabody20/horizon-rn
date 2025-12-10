import { EventEmitter } from 'events';
import dgram from 'react-native-udp';

import { parseFlightPacket } from './FlightDataParser';

const LISTEN_PORT: number = 49155;

// Buffer module is often needed for parsing packets in RN
global.Buffer = global.Buffer || require('buffer').Buffer;

class UdpClient extends EventEmitter {
    socket: any;
    port: number;//integer
    isSimulating: boolean;//true when simulating receiving flight data.
    interval: number | null;

    constructor() {
        super();
        this.socket = null;
        this.port = LISTEN_PORT;
        this.isSimulating = false;
        this.interval = null;
    }

    start() {
        if (this.socket || this.isSimulating) return;

        this.socket = dgram.createSocket("udp4");
        
        this.socket.bind(this.port, (err) => {
            if (err) {
                console.error('UDP Bind Error:', err);
                return;
            }
            console.log(`Listening for flight data on port ${this.port}...`);
        });

        this.socket.on('message', (msg: Buffer, rinfo) => {
            this.parsePacket(msg);
        });

        this.socket.on('error', (err) => {
            console.error('UDP Socket Error:', err);
        });
    }

    stop() {
        if (this.socket) {
            this.socket.close();
            this.socket = null;
        }
    }

    parsePacket(msg: Buffer) {
        
        const data = parseFlightPacket(msg);

        if (data === null) return;
        //store the values
        //attitudeStore.setState(data);
        
        // Emit the parsed data to anyone listening (your UI)
        const ADAHRS: boolean = Boolean(data.types_present & 1);//bit 0
        const SYSTEM: boolean = Boolean(data.types_present & 2);//bit 1
        const EMS: boolean = Boolean(data.types_present & 4);//bit 2

        if (ADAHRS) {
            this.emit('ADAHRS', data['1']);
        }
        if (SYSTEM) {
            this.emit('SYSTEM', data['2']);
        }
        if (EMS) {
            this.emit('EMS', data['3']);
        }
    }

    //simulation logic
    simulate() {
        // Set a flag so the start() method doesn't run if simulate() is called
        this.isSimulating = true;

        function getSignChar(n: number):string {
            return n >= 0 ? '+' : '-';
        }
        function getNumberString(n: number, len: number, scale: number) {
            return ("00000000" + Math.round(Math.abs(n*scale))).slice(-len);
        }
        
        // Use setInterval to send fake data at a regular interval (e.g., 30 FPS)
        this.interval = setInterval(() => {
            // Generate some dynamic, realistic-looking data
            const timestamp = Date.now() / 1000;
            const simulatedData = {
                // Pitch oscillates smoothly between -15 and +15
                pitch: Math.sin(timestamp) * 15, 
                // Roll oscillates smoothly between -30 and +30
                roll: Math.cos(timestamp * 0.7) * 30,
                // x_accel (slip) oscillates between -0.99 and 0.99
                x_accel: Math.cos(timestamp * 2) * 0.99
            };

            // Emit the fake data, just like the real UDP socket would
            const simulated_ADAHRS: Buffer = Buffer.from(`!1119160000${getSignChar(simulatedData.pitch)}${getNumberString(simulatedData.pitch, 3, 10)}${getSignChar(simulatedData.roll)}${getNumberString(simulatedData.roll, 4, 10)}0380000+04763+000${getSignChar(simulatedData.x_accel)}${getNumberString(simulatedData.x_accel, 2, 100)}+10XX+001+190000269+06356XXXXX6A\r\n`, 'ascii');
            const simulated_SYSTEM: Buffer = Buffer.from(`!2219160000036+0600XXXXXXXX0360050+14XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX3001200XXXXXXXXXX1C\r\n`, 'ascii');
            const simulated_EMS:    Buffer = Buffer.from(`!3219160000001+06500000000255XXXXXX004091112228119XXX-0010840507470XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX+072XXXX+073XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZZZZZZZZZZZZZXXXX35\r\n`, 'ascii');
            this.parsePacket(Buffer.concat([simulated_ADAHRS, simulated_SYSTEM, simulated_EMS]));
        }, 63); // ~16Hz (1000ms / 16 frames) = 62.5ms
    }

    stopSimulation() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
            this.isSimulating = false;
        }
    }

}

// Export Singleton
export const FlightDataListener = new UdpClient();