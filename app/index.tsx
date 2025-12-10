import { useEffect } from 'react';
import { useWindowDimensions, View } from "react-native";

import Attitude from "@/components/attitude";
import { FlightDataListener } from '../services/udp/UdpClient';

const SIMULATION_MODE = false;

export default function Index() {

  const { width, height } = useWindowDimensions();

  useEffect(() => {
    // 1. Start the UDP listener ONLY ONCE when the app component mounts.
    if (SIMULATION_MODE) {
      FlightDataListener.simulate(); // Use the mock data stream
    } else {
      FlightDataListener.start();    // Use the real UDP listener
    }

    // 2. Optional: Add a cleanup function to stop the socket
    // when the top-level component unmounts (e.g., app closes).
    return () => {
      FlightDataListener.stop(); 
      // Important: flightService.stop() should handle closing the native socket.
    };
  }, []); // The empty array ensures this runs only once

  return (
    <View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
      }}
    >
      <Attitude width={width} height={height} instrument_size={Math.min(width, height, 600)}/>
    </View>
  );
}
