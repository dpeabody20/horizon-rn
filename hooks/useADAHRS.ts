import { useEffect, useState } from 'react';
import { FlightDataListener } from '../services/udp/UdpClient';

export const useADAHRSData = () => {
  const [data, setData] = useState({ 
    pitch: 0, 
    roll: 0, 
    x_accel: 0 
  });

  

  useEffect(() => {

    const handleData = (newData) => {
      // Update SharedValues directly. This is instant and doesn't re-render React components.
      if (newData === null) return;
      setData({
        pitch: newData['Pitch'],
        roll: newData['Roll'],
        x_accel: newData['Lat Accel'],
      });
    };

    // 3. Subscribe
    FlightDataListener.on('ADAHRS', handleData);

    // 4. Cleanup on unmount
    return () => {
      FlightDataListener.off('ADAHRS', handleData);
      // Optional: stop service if you want the socket closed when leaving the screen
      // flightService.stop(); 
    };
  }, []);

  return data;
};