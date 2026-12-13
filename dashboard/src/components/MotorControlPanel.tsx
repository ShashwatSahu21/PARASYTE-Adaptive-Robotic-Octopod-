import React from 'react';
import { 
  Sliders, 
  RotateCw, 
  RotateCcw, 
  Power, 
  Link2, 
  Link2Off, 
  Activity, 
  Gauge, 
  Plus, 
  Minus,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { MotorTelemetry } from '../types/robot';

interface MotorControlPanelProps {
  motorLeft: MotorTelemetry;
  motorRight: MotorTelemetry;
  baseSpeed: number;
  leftSpeed: number;
  rightSpeed: number;
  isSynchronized: boolean;
  leftEnabled: boolean;
  rightEnabled: boolean;
  isConnected: boolean;
  onBaseSpeedChange: (speed: number) => void;
  onLeftSpeedChange: (speed: number) => void;
  onRightSpeedChange: (speed: number) => void;
  onToggleSync: () => void;
  onToggleLeftEnabled: () => void;
  onToggleRightEnabled: () => void;
}

export const MotorControlPanel: React.FC<MotorControlPanelProps> = ({
  motorLeft,
  motorRight,
  baseSpeed,
  leftSpeed,
  rightSpeed,
  isSynchronized,
  leftEnabled,
  rightEnabled,
  isConnected,
  onBaseSpeedChange,
  onLeftSpeedChange,
  onRightSpeedChange,
  onToggleSync,
  onToggleLeftEnabled,
  onToggleRightEnabled,
}) => {
  return (
    <div className="hud-panel rounded-lg p-4 flex flex-col justify-between border border-cyan-500/20 shadow-panel relative">
      {/* Corner Bracket Reticles */}
      <div className="corner-tl"></div>
      <div className="corner-tr"></div>
      <div className="corner-bl"></div>
      <div className="corner-br"></div>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between pb-2.5 border-b border-slate-800/80 mb-4 gap-2">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-cyan-400" />
          <h2 className="font-display font-bold tracking-wider text-sm text-white uppercase">
            MOTOR CONTROL // DRIVE SYSTEM
          </h2>
        </div>

        {/* Sync Mode Toggle Button */}
        <button
          onClick={onToggleSync}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono transition-all border ${
            isSynchronized
              ? 'bg-cyan-950/60 border-cyan-400 text-cyan-300 shadow-cyan-sm'
              : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
          }`}
          title="Toggle Synchronized vs Independent Motor Speed"
        >
          {isSynchronized ? <Link2 className="w-3.5 h-3.5 text-cyan-400" /> : <Link2Off className="w-3.5 h-3.5 text-slate-500" />}
          <span>{isSynchronized ? 'SYNCHRONIZED' : 'INDEPENDENT'}</span>
        </button>
      </div>

      {/* Motors Grid: Left Motor & Right Motor */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* ── LEFT MOTOR CHANNEL ── */}
        <div className={`p-3.5 rounded bg-slate-900/60 border ${leftEnabled ? 'border-slate-800' : 'border-slate-800/50 opacity-60'} flex flex-col gap-3 relative`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              <span className="font-mono font-bold text-xs text-white">LEFT ACTUATOR (BANK A)</span>
            </div>
            
            {/* Enable/Disable Toggle */}
            <button
              onClick={onToggleLeftEnabled}
              className={`flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded border transition-colors ${
                leftEnabled
                  ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-400'
                  : 'bg-slate-950 border-slate-800 text-slate-600'
              }`}
            >
              <Power className="w-3 h-3" />
              {leftEnabled ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>

          {/* Speed Slider & Readout */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-slate-400">COMMAND SPEED:</span>
              <span className="text-cyan-300 font-bold text-sm">{leftSpeed}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={leftSpeed}
              onChange={(e) => onLeftSpeedChange(Number(e.target.value))}
              disabled={!leftEnabled || !isConnected}
              className="w-full cursor-pointer accent-cyan-400"
            />
            
            {/* Fine adjustment buttons */}
            <div className="flex justify-end gap-1 mt-1">
              <button
                onClick={() => onLeftSpeedChange(leftSpeed - 5)}
                disabled={!leftEnabled || leftSpeed <= 0}
                className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-slate-300"
              >
                -5%
              </button>
              <button
                onClick={() => onLeftSpeedChange(leftSpeed + 5)}
                disabled={!leftEnabled || leftSpeed >= 100}
                className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-slate-300"
              >
                +5%
              </button>
            </div>
          </div>

          {/* Telemetry Readouts for Left Motor */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-[11px] font-mono">
            <div>
              <span className="text-slate-500 block text-[9px]">PWM OUTPUT:</span>
              <span className="text-slate-200 font-bold">
                {isConnected ? `${motorLeft.currentPwm} / 255` : '--'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[9px]">DIRECTION:</span>
              <span className={`font-bold ${
                motorLeft.direction === 'FWD' ? 'text-emerald-400' :
                motorLeft.direction === 'REV' ? 'text-amber-400' : 'text-slate-500'
              }`}>
                {isConnected ? motorLeft.direction : '--'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[9px]">ENCODER SPEED:</span>
              <span className="text-slate-200 font-bold">
                {isConnected ? `${motorLeft.encoderRpm} RPM` : '--'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[9px]">MOTOR CURRENT:</span>
              <span className="text-slate-200 font-bold">
                {isConnected ? `${motorLeft.currentAmps.toFixed(2)} A` : '--'}
              </span>
            </div>
          </div>
        </div>

        {/* ── RIGHT MOTOR CHANNEL ── */}
        <div className={`p-3.5 rounded bg-slate-900/60 border ${rightEnabled ? 'border-slate-800' : 'border-slate-800/50 opacity-60'} flex flex-col gap-3 relative`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              <span className="font-mono font-bold text-xs text-white">RIGHT ACTUATOR (BANK B)</span>
            </div>
            
            {/* Enable/Disable Toggle */}
            <button
              onClick={onToggleRightEnabled}
              className={`flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded border transition-colors ${
                rightEnabled
                  ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-400'
                  : 'bg-slate-950 border-slate-800 text-slate-600'
              }`}
            >
              <Power className="w-3 h-3" />
              {rightEnabled ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>

          {/* Speed Slider & Readout */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-slate-400">COMMAND SPEED:</span>
              <span className="text-cyan-300 font-bold text-sm">{rightSpeed}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={rightSpeed}
              onChange={(e) => onRightSpeedChange(Number(e.target.value))}
              disabled={!rightEnabled || !isConnected}
              className="w-full cursor-pointer accent-cyan-400"
            />
            
            {/* Fine adjustment buttons */}
            <div className="flex justify-end gap-1 mt-1">
              <button
                onClick={() => onRightSpeedChange(rightSpeed - 5)}
                disabled={!rightEnabled || rightSpeed <= 0}
                className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-slate-300"
              >
                -5%
              </button>
              <button
                onClick={() => onRightSpeedChange(rightSpeed + 5)}
                disabled={!rightEnabled || rightSpeed >= 100}
                className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-slate-300"
              >
                +5%
              </button>
            </div>
          </div>

          {/* Telemetry Readouts for Right Motor */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-[11px] font-mono">
            <div>
              <span className="text-slate-500 block text-[9px]">PWM OUTPUT:</span>
              <span className="text-slate-200 font-bold">
                {isConnected ? `${motorRight.currentPwm} / 255` : '--'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[9px]">DIRECTION:</span>
              <span className={`font-bold ${
                motorRight.direction === 'FWD' ? 'text-emerald-400' :
                motorRight.direction === 'REV' ? 'text-amber-400' : 'text-slate-500'
              }`}>
                {isConnected ? motorRight.direction : '--'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[9px]">ENCODER SPEED:</span>
              <span className="text-slate-200 font-bold">
                {isConnected ? `${motorRight.encoderRpm} RPM` : '--'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[9px]">MOTOR CURRENT:</span>
              <span className="text-slate-200 font-bold">
                {isConnected ? `${motorRight.currentAmps.toFixed(2)} A` : '--'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Synchronized Master Speed Bar (when in synchronized mode) */}
      {isSynchronized && (
        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-slate-400">
          <span>MASTER SYNCHRONIZED SPEED: <strong className="text-cyan-400">{baseSpeed}%</strong></span>
          <div className="flex gap-1.5">
            {[25, 50, 75, 100].map((preset) => (
              <button
                key={preset}
                onClick={() => onBaseSpeedChange(preset)}
                className={`px-2 py-0.5 rounded text-[10px] border transition-colors ${
                  baseSpeed === preset
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                    : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {preset}%
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
