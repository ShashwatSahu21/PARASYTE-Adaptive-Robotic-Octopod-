import React from 'react';
import { 
  BatteryCharging, 
  Zap, 
  Activity, 
  Gauge, 
  Radio, 
  Clock, 
  Compass, 
  Cpu, 
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { RobotTelemetry } from '../types/robot';

interface TelemetryPanelProps {
  telemetry: RobotTelemetry;
  isConnected: boolean;
  isStale: boolean;
}

export const TelemetryPanel: React.FC<TelemetryPanelProps> = ({
  telemetry,
  isConnected,
  isStale,
}) => {
  const getBatteryColor = (percent: number) => {
    if (percent > 60) return 'text-emerald-400 bg-emerald-500';
    if (percent > 25) return 'text-amber-400 bg-amber-500';
    return 'text-rose-400 bg-rose-500';
  };

  const getProximityColor = (mm: number) => {
    if (mm > 1000) return 'text-emerald-400';
    if (mm > 450) return 'text-amber-400';
    return 'text-rose-400';
  };

  return (
    <div className="hud-panel rounded-lg p-4 flex flex-col justify-between border border-cyan-500/20 shadow-panel relative">
      {/* Corner Bracket Reticles */}
      <div className="corner-tl"></div>
      <div className="corner-tr"></div>
      <div className="corner-bl"></div>
      <div className="corner-br"></div>

      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-800/80 mb-3.5">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400" />
          <h2 className="font-display font-bold tracking-wider text-sm text-white uppercase">
            LIVE TELEMETRY // SENSOR SUITE
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {isStale && isConnected && (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-500/40 animate-pulse">
              STALE STREAM
            </span>
          )}
          <span className="text-[10px] font-mono text-slate-500">
            RATE: {isConnected ? `${telemetry.loopFrequencyHz.toFixed(1)} Hz` : '--'}
          </span>
        </div>
      </div>

      {/* Telemetry Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-xs font-mono">
        {/* 1. Battery Voltage & Percentage */}
        <div className="p-3 rounded bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[10px]">
            <span>BATTERY 3S LiPo</span>
            <BatteryCharging className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="my-1.5 flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-white">
              {isConnected ? `${telemetry.batteryVoltage.toFixed(2)} V` : '--'}
            </span>
            <span className={`text-xs font-bold ${isConnected ? getBatteryColor(telemetry.batteryPercent).split(' ')[0] : 'text-slate-500'}`}>
              {isConnected ? `${telemetry.batteryPercent}%` : '--'}
            </span>
          </div>
          {/* Battery level progress bar */}
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-300 ${isConnected ? getBatteryColor(telemetry.batteryPercent).split(' ')[1] : 'bg-slate-700'}`}
              style={{ width: isConnected ? `${telemetry.batteryPercent}%` : '0%' }}
            ></div>
          </div>
        </div>

        {/* 2. Total Motor Current */}
        <div className="p-3 rounded bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[10px]">
            <span>TOTAL CURRENT</span>
            <Zap className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="my-1.5">
            <span className="text-xl font-bold font-mono text-white">
              {isConnected ? `${telemetry.totalCurrentAmps.toFixed(2)} A` : '--'}
            </span>
          </div>
          {/* Current load meter (0 to 2.5A) */}
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-200 ${telemetry.totalCurrentAmps > 1.8 ? 'bg-rose-500' : telemetry.totalCurrentAmps > 1.2 ? 'bg-amber-400' : 'bg-cyan-400'}`}
              style={{ width: isConnected ? `${Math.min(100, (telemetry.totalCurrentAmps / 2.5) * 100)}%` : '0%' }}
            ></div>
          </div>
        </div>

        {/* 3. Linear Velocity (mm/s) */}
        <div className="p-3 rounded bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[10px]">
            <span>CHASSIS VELOCITY</span>
            <Gauge className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="my-1.5">
            <span className="text-xl font-bold font-mono text-cyan-300">
              {isConnected ? telemetry.chassisVelocityMmS.toFixed(1) : '--'}
            </span>
            <span className="text-[10px] text-slate-400 ml-1">mm/s</span>
          </div>
          <div className="text-[9px] text-slate-500 flex justify-between">
            <span>L: {isConnected ? telemetry.leftSpeedMmS.toFixed(0) : '--'}</span>
            <span>R: {isConnected ? telemetry.rightSpeedMmS.toFixed(0) : '--'}</span>
          </div>
        </div>

        {/* 4. Front Optical ToF Range */}
        <div className="p-3 rounded bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[10px]">
            <span>FRONT TOF CLEARANCE</span>
            <Radio className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="my-1.5">
            <span className={`text-xl font-bold font-mono ${isConnected ? getProximityColor(telemetry.tof.frontMinMm) : 'text-slate-500'}`}>
              {isConnected ? telemetry.tof.frontMinMm : '--'}
            </span>
            <span className="text-[10px] text-slate-400 ml-1">mm</span>
          </div>
          <div className="text-[9px] text-slate-500 flex justify-between">
            <span>L: {isConnected ? `${telemetry.tof.leftClearanceMm}` : '--'}</span>
            <span>R: {isConnected ? `${telemetry.tof.rightClearanceMm}` : '--'}</span>
          </div>
        </div>

        {/* 5. IMU Roll & Pitch */}
        <div className="p-3 rounded bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[10px]">
            <span>IMU ROLL / PITCH</span>
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="my-1.5 flex justify-between items-baseline">
            <div>
              <span className="text-slate-500 text-[9px] block">ROLL</span>
              <span className="text-base font-bold text-white">
                {isConnected ? `${telemetry.imu.rollDeg}°` : '--'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 text-[9px] block">PITCH</span>
              <span className="text-base font-bold text-white">
                {isConnected ? `${telemetry.imu.pitchDeg}°` : '--'}
              </span>
            </div>
          </div>
          <span className="text-[9px] text-slate-500">MAX ALLOWED: 35.0°</span>
        </div>

        {/* 6. IMU Yaw & Heading */}
        <div className="p-3 rounded bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[10px]">
            <span>HEADING // YAW</span>
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="my-1.5">
            <span className="text-xl font-bold font-mono text-cyan-300">
              {isConnected ? `${telemetry.imu.yawDeg}°` : '--'}
            </span>
          </div>
          <div className="text-[9px] text-slate-500">
            <span>RATE: {isConnected ? `${telemetry.imu.gyroZ.toFixed(2)} rad/s` : '--'}</span>
          </div>
        </div>

        {/* 7. Control Loop Frequency */}
        <div className="p-3 rounded bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[10px]">
            <span>LOOP FREQUENCY</span>
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="my-1.5">
            <span className="text-xl font-bold font-mono text-white">
              {isConnected ? `${telemetry.loopFrequencyHz.toFixed(1)} Hz` : '--'}
            </span>
          </div>
          <div className="text-[9px] text-slate-500">
            <span>DT: 20 ms / TICK</span>
          </div>
        </div>

        {/* 8. Wi-Fi Link Quality & RSSI */}
        <div className="p-3 rounded bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-[10px]">
            <span>NETWORK LINK</span>
            <Radio className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="my-1.5 flex items-baseline gap-1">
            <span className="text-xl font-bold font-mono text-emerald-400">
              {isConnected ? `${telemetry.wifiRssi}` : '--'}
            </span>
            <span className="text-[10px] text-slate-400">dBm</span>
          </div>
          <div className="text-[9px] text-slate-500">
            <span>{isConnected ? 'EXCELLENT LINK' : 'OFFLINE'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
