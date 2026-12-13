import React, { useState, useEffect } from 'react';
import { 
  Wifi, 
  WifiOff, 
  AlertOctagon, 
  Settings, 
  Cpu, 
  Clock, 
  Radio, 
  ShieldAlert, 
  Layers,
  Activity
} from 'lucide-react';
import { ConnectionStatus, OperatingMode } from '../types/robot';

interface TopNavProps {
  connectionStatus: ConnectionStatus;
  operatingMode: OperatingMode;
  wifiRssi: number;
  uptimeSeconds: number;
  isEmergencyStopped: boolean;
  onEmergencyStop: () => void;
  onClearEmergencyStop: () => void;
  onOpenSettings: () => void;
  isStale: boolean;
  protocol: string;
}

export const TopNav: React.FC<TopNavProps> = ({
  connectionStatus,
  operatingMode,
  wifiRssi,
  uptimeSeconds,
  isEmergencyStopped,
  onEmergencyStop,
  onClearEmergencyStop,
  onOpenSettings,
  isStale,
  protocol,
}) => {
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { hour12: false }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatUptime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusBadge = () => {
    switch (connectionStatus) {
      case 'CONNECTED':
        return (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-medium tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            CONNECTED {protocol === 'SIMULATION' ? '(SITL)' : ''}
          </div>
        );
      case 'CONNECTING':
        return (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-950/40 border border-amber-500/30 text-amber-400 text-xs font-mono font-medium tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
            CONNECTING...
          </div>
        );
      case 'RECONNECTING':
        return (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-purple-950/40 border border-purple-500/30 text-purple-400 text-xs font-mono font-medium tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce"></span>
            RECONNECTING
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-rose-950/40 border border-rose-500/30 text-rose-400 text-xs font-mono font-medium tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
            DISCONNECTED
          </div>
        );
    }
  };

  const getSignalBars = (rssi: number) => {
    if (connectionStatus !== 'CONNECTED') {
      return <WifiOff className="w-3.5 h-3.5 text-slate-500" />;
    }
    const color = rssi > -65 ? 'text-cyan-400' : rssi > -80 ? 'text-amber-400' : 'text-rose-400';
    return (
      <div className="flex items-center gap-1">
        <Wifi className={`w-3.5 h-3.5 ${color}`} />
        <span className="font-mono text-xs text-slate-300">{rssi} dBm</span>
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-40 bg-[#06080e]/95 backdrop-blur-md border-b border-cyan-500/15 px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-panel">
      {/* Brand & Wordmark */}
      <div className="flex items-center gap-3">
        <div className="relative flex items-center justify-center w-9 h-9 rounded border border-cyan-400/40 bg-cyan-950/20 shadow-cyan-sm">
          <Layers className="w-5 h-5 text-cyan-400" />
          <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping"></span>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display font-black tracking-widest text-lg sm:text-xl text-white flex items-center gap-1.5">
              PARASYTE
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-mono font-medium">
                V2.4 OCTAPOD
              </span>
            </h1>
          </div>
          <p className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">
            Embodied Robotics Control System
          </p>
        </div>
      </div>

      {/* Center Status Indicators */}
      <div className="hidden md:flex items-center gap-4 text-xs">
        {/* Connection status */}
        <div className="flex items-center gap-2">
          {getStatusBadge()}
        </div>

        {/* Operating mode */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900/60 border border-slate-800 text-slate-300 font-mono">
          <Activity className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-slate-400">MODE:</span>
          <span className="text-white font-semibold">{operatingMode}</span>
        </div>

        {/* Wi-Fi RSSI */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900/60 border border-slate-800 text-slate-300 font-mono">
          {getSignalBars(wifiRssi)}
        </div>

        {/* System Uptime */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900/60 border border-slate-800 text-slate-300 font-mono">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-400">UP:</span>
          <span className="text-slate-200">{formatUptime(uptimeSeconds)}</span>
        </div>

        {/* Live Clock */}
        <div className="font-mono text-slate-400 bg-slate-900/40 px-2 py-1 rounded border border-slate-800/80">
          {currentTime} <span className="text-[9px] text-slate-500">UTC+</span>
        </div>
      </div>

      {/* Right Action Controls: E-STOP and Settings */}
      <div className="flex items-center gap-2.5">
        {/* Settings Button */}
        <button
          onClick={onOpenSettings}
          className="p-2 rounded bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-300 transition-all duration-150"
          title="ESP32 Link & Protocol Configuration"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* Global Emergency Stop Button (Always Visible) */}
        {isEmergencyStopped ? (
          <button
            onClick={onClearEmergencyStop}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold tracking-wider text-xs shadow-lg shadow-emerald-950/50 transition-all active:scale-95 border border-emerald-400"
          >
            <ShieldAlert className="w-4 h-4 animate-bounce" />
            RESUME DRIVE
          </button>
        ) : (
          <button
            onClick={onEmergencyStop}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded bg-red-600 hover:bg-red-500 text-white font-display font-bold tracking-wider text-xs shadow-red-md transition-all active:scale-95 border border-red-400 animate-pulse"
          >
            <AlertOctagon className="w-4 h-4" />
            E-STOP (SPACE)
          </button>
        )}
      </div>
    </header>
  );
};
