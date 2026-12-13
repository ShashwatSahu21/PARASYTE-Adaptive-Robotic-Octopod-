import React from 'react';
import { Shield, Sparkles, Brain, Lock, CheckCircle2 } from 'lucide-react';
import { OperatingMode } from '../types/robot';

interface ModeSelectorProps {
  currentMode: OperatingMode;
  onSelectMode: (mode: OperatingMode) => void;
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({
  currentMode,
  onSelectMode,
}) => {
  const modes: {
    id: OperatingMode;
    label: string;
    icon: React.ReactNode;
    disabled?: boolean;
    description: string;
    badge?: string;
  }[] = [
    {
      id: 'MANUAL',
      label: 'MANUAL CONTROL',
      icon: <Shield className="w-4 h-4 text-cyan-400" />,
      description: 'Direct human operator authority over Left/Right DC drivetrains via keypad, WASD, and speed sliders. Safe-stop on release active.',
    },
    {
      id: 'ASSISTED',
      label: 'ASSISTED CONTROL',
      icon: <Sparkles className="w-4 h-4 text-amber-400" />,
      description: 'Human directional intent with reactive 64-zone optical ToF soft-barrier braking and lateral clearance centering.',
      badge: 'BETA',
    },
    {
      id: 'AUTONOMOUS',
      label: 'AUTONOMOUS MODE',
      icon: <Brain className="w-4 h-4 text-purple-400" />,
      description: 'Self-supervised Active Inference free-energy goal arbitration. Requires host PyTorch Brain SITL bridge to be linked.',
      disabled: true,
      badge: 'LOCKED',
    },
  ];

  return (
    <div className="hud-panel rounded-lg p-4 border border-cyan-500/20 shadow-panel relative">
      {/* Corner Bracket Reticles */}
      <div className="corner-tl"></div>
      <div className="corner-tr"></div>
      <div className="corner-bl"></div>
      <div className="corner-br"></div>

      <div className="flex items-center justify-between pb-2.5 border-b border-slate-800/80 mb-3">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-cyan-400" />
          <h2 className="font-display font-bold tracking-wider text-sm text-white uppercase">
            CONTROL AUTHORITY // OPERATING MODE
          </h2>
        </div>
        <span className="text-[10px] font-mono text-slate-500">
          SELECT REQUISITE AUTONOMY
        </span>
      </div>

      {/* Mode Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-3">
        {modes.map((m) => {
          const isSelected = currentMode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => !m.disabled && onSelectMode(m.id)}
              disabled={m.disabled}
              className={`p-2.5 rounded border text-left transition-all duration-150 flex flex-col justify-between relative ${
                isSelected
                  ? 'bg-cyan-950/60 border-cyan-400 text-white shadow-cyan-sm'
                  : m.disabled
                  ? 'bg-slate-950/50 border-slate-800/60 text-slate-600 cursor-not-allowed opacity-60'
                  : 'bg-slate-900/60 hover:bg-slate-800 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5">
                  {m.icon}
                  <span className="font-display font-bold text-xs tracking-wide">
                    {m.label}
                  </span>
                </div>
                {m.disabled ? (
                  <Lock className="w-3.5 h-3.5 text-slate-600" />
                ) : isSelected ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                ) : null}
              </div>

              {m.badge && (
                <div className="self-start">
                  <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold ${
                    m.disabled 
                      ? 'bg-slate-800 text-slate-500 border border-slate-700' 
                      : 'bg-amber-950/80 text-amber-400 border border-amber-500/30'
                  }`}>
                    {m.badge}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Mode Status Description */}
      <div className="p-2.5 rounded bg-slate-900/40 border border-slate-800 text-xs font-mono text-slate-300 flex items-start gap-2">
        <span className="text-cyan-400 font-bold shrink-0">STATUS:</span>
        <p className="text-[11px] leading-relaxed text-slate-400">
          {modes.find((m) => m.id === currentMode)?.description}
        </p>
      </div>
    </div>
  );
};
