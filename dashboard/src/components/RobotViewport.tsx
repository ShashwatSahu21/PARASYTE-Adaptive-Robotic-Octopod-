import React, { useState } from 'react';
import { 
  Compass, 
  Eye, 
  Radio, 
  Maximize2, 
  Crosshair, 
  Activity, 
  Layers, 
  Navigation,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { IMUTelemetry, ToFTelemetry, MovementDirection } from '../types/robot';

interface RobotViewportProps {
  imu: IMUTelemetry;
  tof: ToFTelemetry;
  legContacts: boolean[];
  activeDirection: MovementDirection;
  linearSpeedMmS: number;
  isStalled: boolean;
  isTilted: boolean;
  isConnected: boolean;
}

export const RobotViewport: React.FC<RobotViewportProps> = ({
  imu,
  tof,
  legContacts,
  activeDirection,
  linearSpeedMmS,
  isStalled,
  isTilted,
  isConnected,
}) => {
  const [viewMode, setViewMode] = useState<'PHOTO' | 'RADAR'>('PHOTO');
  const [showHudOverlay, setShowHudOverlay] = useState<boolean>(true);

  // Roll, Pitch, Yaw
  const roll = isConnected ? imu.rollDeg : 0;
  const pitch = isConnected ? imu.pitchDeg : 0;
  const yaw = isConnected ? imu.yawDeg : 0;

  // Proximity warning state based on front ToF
  const isCloseProximity = isConnected && tof.frontMinMm < 450;
  const isWarningProximity = isConnected && tof.frontMinMm < 900;

  return (
    <div className="hud-panel rounded-lg p-3 sm:p-4 flex flex-col justify-between overflow-hidden relative border border-cyan-500/20 shadow-panel">
      {/* Corner Bracket Reticles */}
      <div className="corner-tl"></div>
      <div className="corner-tr"></div>
      <div className="corner-bl"></div>
      <div className="corner-br"></div>

      {/* Viewport Header Bar */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80 mb-3 z-20">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
          <span className="font-mono text-xs font-bold tracking-wider text-cyan-300">
            LIVE ROBOT VIEW
          </span>
          <span className="text-[10px] font-mono text-slate-500 hidden sm:inline">
            // CHASSIS OPTICAL CAM [VL53L5CX]
          </span>
        </div>

        {/* View mode toggle */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setViewMode(viewMode === 'PHOTO' ? 'RADAR' : 'PHOTO')}
            className="flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-700/60 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-300 transition-colors"
          >
            {viewMode === 'PHOTO' ? (
              <>
                <Radio className="w-3 h-3 text-cyan-400" />
                <span>RADAR HUD</span>
              </>
            ) : (
              <>
                <Eye className="w-3 h-3 text-cyan-400" />
                <span>OPTICAL CAM</span>
              </>
            )}
          </button>
          <button
            onClick={() => setShowHudOverlay(!showHudOverlay)}
            className={`text-[11px] font-mono px-2 py-0.5 rounded border transition-colors ${
              showHudOverlay 
                ? 'bg-cyan-950/40 border-cyan-500/40 text-cyan-300' 
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
          >
            HUD {showHudOverlay ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Main Viewport Window */}
      <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] bg-[#07090e] rounded border border-slate-800 flex items-center justify-center overflow-hidden group">
        {/* Subtle grid background */}
        <div className="absolute inset-0 bg-grid-pattern bg-[size:24px_24px] opacity-25 pointer-events-none"></div>

        {/* Subtle cyan ambient rim light centered behind robot */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_52%,rgba(0,240,255,0.08)_0%,transparent_65%)] pointer-events-none"></div>

        {viewMode === 'PHOTO' ? (
          /* Real Robot Photograph Asset */
          <div className="relative w-full h-full flex items-center justify-center p-2 sm:p-4 select-none">
            <picture
              className={`w-full h-full flex items-center justify-center transition-transform duration-300 ${
                activeDirection === 'FORWARD' ? 'scale-[1.03]' :
                activeDirection === 'REVERSE' ? 'scale-[0.97]' :
                activeDirection === 'LEFT' ? '-rotate-2' :
                activeDirection === 'RIGHT' ? 'rotate-2' : ''
              }`}
            >
              <source srcSet="/robot_view.webp" type="image/webp" />
              <img
                src="/robot_view.png"
                alt="PARASYTE 8-Legged Jansen Linkage Octapod"
                className={`max-h-full max-w-full object-contain filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)] transition-all duration-300 ${
                  activeDirection !== 'STOP'
                    ? 'drop-shadow-[0_0_28px_rgba(0,240,255,0.32)]'
                    : 'drop-shadow-[0_0_20px_rgba(0,240,255,0.14)] group-hover:scale-[1.01]'
                }`}
              />
            </picture>

            {/* Front Direction Indicator Overlay */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none z-10">
              <div className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-mono shadow-cyan-sm transition-colors ${
                activeDirection !== 'STOP'
                  ? 'bg-cyan-950/90 border-cyan-400 text-cyan-200'
                  : 'bg-slate-900/80 border-cyan-500/30 text-cyan-300'
              }`}>
                <Navigation 
                  className={`w-3 h-3 text-cyan-400 transition-transform duration-200 ${
                    activeDirection === 'FORWARD' ? 'animate-bounce text-cyan-300' :
                    activeDirection === 'REVERSE' ? 'rotate-180 text-rose-400' :
                    activeDirection === 'LEFT' ? '-rotate-45 text-amber-300' :
                    activeDirection === 'RIGHT' ? 'rotate-45 text-amber-300' : ''
                  }`} 
                />
                <span>{activeDirection === 'STOP' ? 'FORWARD VECTOR' : `DRIVING: ${activeDirection}`}</span>
              </div>
            </div>

            {/* Tilt / Stall Warning Alert Overlays */}
            {isTilted && (
              <div className="absolute top-12 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1 rounded bg-rose-950/80 border border-rose-500 text-rose-300 text-xs font-mono font-bold animate-pulse">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                CHASSIS TILT EXCEEDED (&gt;35°)
              </div>
            )}
            {isStalled && (
              <div className="absolute top-12 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1 rounded bg-amber-950/80 border border-amber-500 text-amber-300 text-xs font-mono font-bold animate-pulse">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                MOTOR STALL CURRENT DETECTED
              </div>
            )}
          </div>
        ) : (
          /* 2D Kinematic Lobe / ToF Radar View */
          <div className="relative w-full h-full flex items-center justify-center p-4">
            <div className="relative w-64 h-64 rounded-full border border-cyan-500/30 flex items-center justify-center">
              {/* Radar concentric rings */}
              <div className="absolute inset-4 rounded-full border border-cyan-500/20"></div>
              <div className="absolute inset-12 rounded-full border border-cyan-500/15"></div>
              <div className="absolute inset-20 rounded-full border border-cyan-500/10"></div>
              
              {/* Crosshairs */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-full h-[1px] bg-cyan-500/20"></div>
                <div className="h-full w-[1px] bg-cyan-500/20 absolute"></div>
              </div>

              {/* Sweeping radar scanner */}
              <div className="absolute inset-0 rounded-full radar-sweep pointer-events-none">
                <div className="w-1/2 h-1/2 bg-gradient-to-tr from-cyan-500/20 to-transparent rounded-tl-full origin-bottom-right"></div>
              </div>

              {/* Central Octapod icon */}
              <div className="z-10 w-10 h-10 rounded-lg bg-cyan-950 border border-cyan-400/60 flex items-center justify-center text-cyan-300 font-mono text-[9px] shadow-cyan-sm">
                PARASYTE
              </div>

              {/* Obstacle Proximity Indicators in Radar View */}
              <div 
                className="absolute w-3 h-3 rounded-full bg-rose-500 shadow-red-sm animate-ping"
                style={{
                  top: `${Math.max(20, Math.min(220, (tof.frontMinMm / 4000) * 120 + 20))}px`,
                  left: '128px',
                }}
                title={`Obstacle: ${tof.frontMinMm}mm`}
              ></div>
            </div>
          </div>
        )}

        {/* ── HUD Telemetry Overlays (when enabled) ────────────────────────── */}
        {showHudOverlay && (
          <>
            {/* Top Left: IMU Artificial Horizon Gyro Readout */}
            <div className="absolute top-3 left-3 bg-[#0a0e17]/85 backdrop-blur-md px-2.5 py-2 rounded border border-slate-700/60 font-mono text-[11px] shadow-lg flex flex-col gap-1 pointer-events-none z-20">
              <div className="flex items-center gap-1.5 text-cyan-400 font-bold border-b border-slate-800 pb-1">
                <Compass 
                  className="w-3.5 h-3.5 text-cyan-400 transition-transform duration-300"
                  style={{ transform: `rotate(${yaw}deg)` }} 
                />
                <span>IMU ATTITUDE</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-slate-300 text-[10px]">
                <div>
                  <span className="text-slate-500 block">ROLL</span>
                  <span className="font-semibold">{isConnected ? `${roll}°` : '--'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">PITCH</span>
                  <span className="font-semibold">{isConnected ? `${pitch}°` : '--'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">YAW</span>
                  <span className="font-semibold text-cyan-300">{isConnected ? `${yaw}°` : '--'}</span>
                </div>
              </div>
            </div>

            {/* Top Right: ToF Optical Clearance Readout */}
            <div className="absolute top-3 right-3 bg-[#0a0e17]/85 backdrop-blur-md px-2.5 py-2 rounded border border-slate-700/60 font-mono text-[11px] shadow-lg flex flex-col gap-1 pointer-events-none z-20">
              <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-1">
                <span className="text-slate-400 text-[10px]">OPTICAL TOF</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                  isCloseProximity ? 'bg-red-950 text-red-400 border border-red-500/40' :
                  isWarningProximity ? 'bg-amber-950 text-amber-400 border border-amber-500/40' :
                  'bg-emerald-950 text-emerald-400 border border-emerald-500/40'
                }`}>
                  {isCloseProximity ? 'CRITICAL' : isWarningProximity ? 'WARN' : 'CLEAR'}
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-bold text-white font-mono">
                  {isConnected ? tof.frontMinMm : '--'}
                </span>
                <span className="text-slate-500 text-[10px]">mm ahead</span>
              </div>
              <div className="flex justify-between text-[9px] text-slate-400 gap-2">
                <span>L: {isConnected ? `${tof.leftClearanceMm}mm` : '--'}</span>
                <span>R: {isConnected ? `${tof.rightClearanceMm}mm` : '--'}</span>
              </div>
            </div>

            {/* Bottom: 8-Leg Stance Duty Cycle Display */}
            <div className="absolute bottom-3 left-3 right-3 bg-[#0a0e17]/85 backdrop-blur-md px-3 py-2 rounded border border-slate-700/60 font-mono text-[11px] shadow-lg flex items-center justify-between gap-2 z-20">
              <div className="flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-[10px] text-slate-400 font-bold hidden sm:inline">
                  8-LEG STANCE PHASE
                </span>
              </div>

              {/* Left Legs: L0, L1, L2, L3 */}
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] text-slate-500 mr-1">LEFT:</span>
                {[0, 1, 2, 3].map((idx) => {
                  const isGrounded = isConnected && legContacts[idx];
                  return (
                    <div 
                      key={`l-${idx}`}
                      className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold transition-all duration-100 ${
                        isGrounded
                          ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-400 shadow-cyan-sm'
                          : 'bg-slate-900 text-slate-600 border border-slate-800'
                      }`}
                      title={`Leg L${idx + 1} Stance`}
                    >
                      L{idx + 1}
                    </div>
                  );
                })}
              </div>

              {/* Center speed pill */}
              <div className="px-2 py-0.5 rounded bg-slate-900/90 border border-slate-800 text-[10px] text-cyan-300 font-mono hidden md:inline">
                {isConnected ? `${linearSpeedMmS.toFixed(1)} mm/s` : '--'}
              </div>

              {/* Right Legs: R0, R1, R2, R3 */}
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] text-slate-500 mr-1">RIGHT:</span>
                {[4, 5, 6, 7].map((idx) => {
                  const isGrounded = isConnected && legContacts[idx];
                  return (
                    <div 
                      key={`r-${idx}`}
                      className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold transition-all duration-100 ${
                        isGrounded
                          ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-400 shadow-cyan-sm'
                          : 'bg-slate-900 text-slate-600 border border-slate-800'
                      }`}
                      title={`Leg R${idx - 3} Stance`}
                    >
                      R{idx - 3}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Footer Technical Metadata */}
      <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between text-[10px] font-mono text-slate-400 gap-2">
        <div className="flex items-center gap-3">
          <span>CHASSIS: 240×180mm</span>
          <span>WEIGHT: 1.25 kg</span>
          <span className="text-cyan-400">JANSEN 11-BAR KINEMATICS</span>
        </div>
        <div className="flex items-center gap-2 text-slate-500">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          <span>STATIC STABILITY MARGIN ≥ 4 LEGS</span>
        </div>
      </div>
    </div>
  );
};
