import { useState, useEffect } from 'react';
import { ConnectionStatus, RobotTelemetry } from '../types/robot';
import { getESP32Client } from '../services/esp32Client';
import { INITIAL_TELEMETRY } from '../config/constants';

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'OK';
  message: string;
}

export function useTelemetry() {
  const client = getESP32Client();

  const [telemetry, setTelemetry] = useState<RobotTelemetry>(INITIAL_TELEMETRY);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(client.getStatus());
  const [isStale, setIsStale] = useState<boolean>(false);
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: '0',
      timestamp: new Date().toLocaleTimeString(),
      level: 'INFO',
      message: 'PARASYTE Robotics Control Station ready.',
    },
  ]);

  useEffect(() => {
    let lastSeen = Date.now();

    const unsubTelem = client.subscribeTelemetry((newTelem) => {
      setTelemetry(newTelem);
      lastSeen = Date.now();
      setIsStale(false);
    });

    const unsubStatus = client.subscribeStatus((newStatus) => {
      setConnectionStatus(newStatus);
    });

    const unsubLogs = client.subscribeLogs((level, message) => {
      const entry: LogEntry = {
        id: Math.random().toString(36).substring(2, 9),
        timestamp: new Date().toLocaleTimeString(),
        level,
        message,
      };
      setLogs((prev) => [entry, ...prev.slice(0, 99)]);
    });

    // Stale Telemetry Watchdog
    const staleInterval = setInterval(() => {
      if (connectionStatus === 'CONNECTED' && Date.now() - lastSeen > 2000) {
        setIsStale(true);
      }
    }, 1000);

    return () => {
      unsubTelem();
      unsubStatus();
      unsubLogs();
      clearInterval(staleInterval);
    };
  }, [client, connectionStatus]);

  return {
    telemetry,
    connectionStatus,
    isStale,
    logs,
  };
}
