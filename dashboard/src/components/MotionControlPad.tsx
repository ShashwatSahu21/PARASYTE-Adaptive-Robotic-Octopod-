import React from 'react';
import {
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Square,
  Compass,
  ShieldAlert,
} from 'lucide-react';
import { MovementDirection } from '../types/robot';
import { ControlInputMode } from '../hooks/useRobotControl';

interface MotionControlPadProps {
  activeDirection: MovementDirection;
  inputMode: ControlInputMode;
  activeKeys: { [key: string]: boolean };
  linearVelocityMmS: number;
  yawRateRadS: number;
  lastCommand: { leftPwm: number; rightPwm: number; direction: MovementDirection };
  isEmergencyStopped: boolean;
  isConnected: boolean;
  onToggleInputMode: () => void;
  onStartMovement: (dir: MovementDirection) => void;
  onStopMovement: () => void;
  onEmergencyStop: () => void;
  onClearEmergencyStop: () => void;
}

export const MotionControlPad: React.FC<MotionControlPadProps> = ({
  activeDirection,
  inputMode,
  activeKeys,
  linearVelocityMmS,
  yawRateRadS,
  lastCommand,
  isEmergencyStopped,
  isConnected,
  onToggleInputMode,
  onStartMovement,
  onStopMovement,
  onClearEmergencyStop,
}) => {
  const handlePointerDown = (dir: MovementDirection, e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!isConnected || isEmergencyStopped) return;

    if (inputMode === 'LATCH') {
      if (activeDirection === dir) {
        onStopMovement();
      } else {
        onStartMovement(dir);
      }
      return;
    }

    // HOLD mode: capture pointer so dragging slightly doesn't drop control
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported
    }
    onStartMovement(dir);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (inputMode === 'HOLD') {
      onStopMovement();
    }
  };

  return (
    <div className="hud-panel rounded-lg p-4 flex flex-col justify-between relative border border-cyan-500/20 shadow-panel">
      {/* Corner Bracket Reticles */}
      <div className="corner-tl"></div>
      <div className="corner-tr"></div>
      <div className="corner-bl"></div>
      <div className="corner-br"></div>

      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-800/80 mb-3 gap-2">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-cyan-400" />
          <h2 className="font-display font-bold tracking-wider text-sm text-white uppercase">
            MOTION VECTOR
          </h2>
        </div>

        {/* HOLD vs LATCH Mode Toggle */}
        <button
          onClick={onToggleInputMode}
          className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-colors ${
            inputMode === 'HOLD'
              ? 'bg-cyan-950/50 border-cyan-500/40 text-cyan-300'
              : 'bg-purple-950/50 border-purple-500/40 text-purple-300'
          }`}
          title="HOLD: Press & hold to move, release to stop. LATCH: Click to drive, click STOP to halt."
        >
          MODE: {inputMode === 'HOLD' ? 'HOLD TO DRIVE' : 'CLICK LATCH'}
        </button>
      </div>

      {/* Control Pad Layout */}
      <div className="flex flex-col items-center justify-center py-2 relative">
        {/* Emergency Stop Lockout Overlay */}
        {isEmergencyStopped && (
          <div className="absolute inset-0 z-30 bg-[#06080e]/85 backdrop-blur-sm rounded flex flex-col items-center justify-center gap-2 border border-red-500/40">
            <ShieldAlert className="w-8 h-8 text-red-500 animate-pulse" />
            <span className="font-display font-bold text-sm text-red-400 tracking-wider">
              EMERGENCY STOP ENGAGED
            </span>
            <button
              onClick={onClearEmergencyStop}
              className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-xs tracking-wider border border-emerald-400 shadow-lg transition-all active:scale-95"
            >
              RESUME DRIVE AUTHORITY
            </button>
          </div>
        )}

        {/* Directional Pad Grid */}
        <div className="relative w-64 h-64 flex items-center justify-center select-none touch-none">
          {/* Subtle background radar circles */}
          <div className="absolute w-56 h-56 rounded-full border border-slate-800/80 pointer-events-none"></div>
          <div className="absolute w-40 h-40 rounded-full border border-cyan-500/10 pointer-events-none"></div>

          {/* ── FORWARD BUTTON ── */}
          <button
            type="button"
            onPointerDown={(e) => handlePointerDown('FORWARD', e)}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onContextMenu={(e) => e.preventDefault()}
            disabled={!isConnected || isEmergencyStopped}
            className={`absolute top-0 w-24 h-16 rounded-t-lg rounded-b-sm flex flex-col items-center justify-center border transition-all duration-150 active:scale-95 ${
              activeDirection === 'FORWARD' || activeKeys['w'] || activeKeys['arrowup']
                ? 'bg-cyan-500/35 border-cyan-400 text-cyan-100 shadow-cyan-md'
                : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700/80 text-slate-300 hover:border-cyan-500/40'
            } disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            <ChevronUp className="w-6 h-6 text-cyan-400" />
            <span className="font-display font-bold tracking-wider text-xs">FORWARD</span>
            <span className="text-[9px] font-mono text-slate-400">[W / ↑]</span>
          </button>

          {/* ── LEFT BUTTON ── */}
          <button
            type="button"
            onPointerDown={(e) => handlePointerDown('LEFT', e)}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onContextMenu={(e) => e.preventDefault()}
            disabled={!isConnected || isEmergencyStopped}
            className={`absolute left-0 w-16 h-24 rounded-l-lg rounded-r-sm flex flex-col items-center justify-center border transition-all duration-150 active:scale-95 ${
              activeDirection === 'LEFT' || activeKeys['a'] || activeKeys['arrowleft']
                ? 'bg-cyan-500/35 border-cyan-400 text-cyan-100 shadow-cyan-md'
                : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700/80 text-slate-300 hover:border-cyan-500/40'
            } disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            <ChevronLeft className="w-6 h-6 text-cyan-400" />
            <span className="font-display font-bold tracking-wider text-xs">LEFT</span>
            <span className="text-[9px] font-mono text-slate-400">[A / ←]</span>
          </button>

          {/* ── CENTER STOP BUTTON (Halts motion without locking drive) ── */}
          <button
            type="button"
            onClick={onStopMovement}
            className={`w-20 h-20 rounded-full flex flex-col items-center justify-center border transition-all duration-150 active:scale-90 z-10 ${
              activeDirection === 'STOP'
                ? 'bg-red-950/70 hover:bg-red-900/80 border-red-600/60 text-red-300 hover:border-red-500'
                : 'bg-red-600 hover:bg-red-500 border-red-400 text-white shadow-red-md'
            }`}
            title="Halt Motion (Use Top Bar or Spacebar for E-STOP Lockout)"
          >
            <Square className="w-5 h-5 fill-current" />
            <span className="font-display font-black text-xs tracking-wider">STOP</span>
            <span className="text-[8px] font-mono">HALT</span>
          </button>

          {/* ── RIGHT BUTTON ── */}
          <button
            type="button"
            onPointerDown={(e) => handlePointerDown('RIGHT', e)}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onContextMenu={(e) => e.preventDefault()}
            disabled={!isConnected || isEmergencyStopped}
            className={`absolute right-0 w-16 h-24 rounded-r-lg rounded-l-sm flex flex-col items-center justify-center border transition-all duration-150 active:scale-95 ${
              activeDirection === 'RIGHT' || activeKeys['d'] || activeKeys['arrowright']
                ? 'bg-cyan-500/35 border-cyan-400 text-cyan-100 shadow-cyan-md'
                : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700/80 text-slate-300 hover:border-cyan-500/40'
            } disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            <ChevronRight className="w-6 h-6 text-cyan-400" />
            <span className="font-display font-bold tracking-wider text-xs">RIGHT</span>
            <span className="text-[9px] font-mono text-slate-400">[D / →]</span>
          </button>

          {/* ── REVERSE BUTTON ── */}
          <button
            type="button"
            onPointerDown={(e) => handlePointerDown('REVERSE', e)}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onContextMenu={(e) => e.preventDefault()}
            disabled={!isConnected || isEmergencyStopped}
            className={`absolute bottom-0 w-24 h-16 rounded-b-lg rounded-t-sm flex flex-col items-center justify-center border transition-all duration-150 active:scale-95 ${
              activeDirection === 'REVERSE' || activeKeys['s'] || activeKeys['arrowdown']
                ? 'bg-cyan-500/35 border-cyan-400 text-cyan-100 shadow-cyan-md'
                : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700/80 text-slate-300 hover:border-cyan-500/40'
            } disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            <span className="text-[9px] font-mono text-slate-400">[S / ↓]</span>
            <span className="font-display font-bold tracking-wider text-xs">REVERSE</span>
            <ChevronDown className="w-6 h-6 text-cyan-400" />
          </button>
        </div>
      </div>

      {/* Motion State & Live Command Bar */}
      <div className="mt-2 pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-2">
          <span className="text-slate-500">CMD:</span>
          <span
            className={`font-bold px-2 py-0.5 rounded ${
              activeDirection === 'STOP'
                ? 'bg-slate-800/60 text-slate-400'
                : 'bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 shadow-cyan-sm'
            }`}
          >
            {activeDirection}
          </span>
          <span className="text-[10px] text-slate-500">
            [L:{lastCommand.leftPwm >= 0 ? '+' : ''}{lastCommand.leftPwm.toFixed(2)} R:{lastCommand.rightPwm >= 0 ? '+' : ''}{lastCommand.rightPwm.toFixed(2)}]
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <span>
            VEL: <strong className="text-white font-mono">{isConnected ? linearVelocityMmS.toFixed(1) : '--'}</strong> mm/s
          </span>
          <span>
            YAW: <strong className="text-white font-mono">{isConnected ? yawRateRadS.toFixed(2) : '--'}</strong> rad/s
          </span>
        </div>
      </div>
    </div>
  );
};
