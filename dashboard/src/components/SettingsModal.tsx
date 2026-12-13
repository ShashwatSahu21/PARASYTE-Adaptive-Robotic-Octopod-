import React, { useState } from 'react';
import { X, Save, Radio, Wifi, RefreshCw, Cpu, Check, AlertCircle } from 'lucide-react';
import { CommProtocol, ESP32Config } from '../types/robot';

interface SettingsModalProps {
  isOpen: boolean;
  config: ESP32Config;
  onClose: () => void;
  onSaveConfig: (newConfig: ESP32Config) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  config,
  onClose,
  onSaveConfig,
}) => {
  const [formData, setFormData] = useState<ESP32Config>({ ...config });
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(formData);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="hud-panel rounded-lg w-full max-w-xl border border-cyan-500/30 shadow-2xl p-5 relative overflow-hidden">
        {/* Corner Bracket Reticles */}
        <div className="corner-tl"></div>
        <div className="corner-tr"></div>
        <div className="corner-bl"></div>
        <div className="corner-br"></div>

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <h2 className="font-display font-bold text-base text-white tracking-wider">
              ESP32 LINK & PROTOCOL CONFIGURATION
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
          {/* Protocol Selection */}
          <div>
            <label className="block text-slate-400 text-[11px] mb-1.5 font-bold">
              COMMUNICATION ADAPTER // PROTOCOL
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'SIMULATION', label: 'SITL SIMULATOR', desc: '50Hz Kinematics Preview' },
                { id: 'WEBSOCKET', label: 'WEBSOCKET', desc: 'Low-latency Duplex' },
                { id: 'REST', label: 'HTTP REST', desc: 'Standard REST Polling' },
              ].map((p) => {
                const isSelected = formData.protocol === p.id;
                return (
                  <button
                    type="button"
                    key={p.id}
                    onClick={() => setFormData({ ...formData, protocol: p.id as CommProtocol })}
                    className={`p-2 rounded border text-left transition-all ${
                      isSelected
                        ? 'bg-cyan-950/70 border-cyan-400 text-cyan-200 shadow-cyan-sm'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold text-xs">{p.label}</div>
                    <div className="text-[9px] text-slate-500">{p.desc}</div>
                  </button>
                );
              })}
            </div>
            {formData.protocol === 'SIMULATION' && (
              <p className="mt-1.5 text-[10px] text-cyan-400 bg-cyan-950/30 p-2 rounded border border-cyan-500/20">
                ⚡ <strong>SITL Preview Mode:</strong> Runs full 11-bar Theo Jansen contact physics, dual motor back-EMF, 64-zone ToF raycasting, and IMU rocking right in the browser!
              </p>
            )}
          </div>

          {/* Network Parameters (when not pure simulation) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
            <div>
              <label className="block text-slate-400 text-[10px] mb-1">
                ESP32 WI-FI IP ADDRESS
              </label>
              <input
                type="text"
                value={formData.ipAddress}
                onChange={(e) => setFormData({ ...formData, ipAddress: e.target.value })}
                placeholder="192.168.4.1"
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-400 text-[10px] mb-1">
                PORT
              </label>
              <input
                type="number"
                value={formData.port}
                onChange={(e) => setFormData({ ...formData, port: Number(e.target.value) })}
                placeholder="80"
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-400 text-[10px] mb-1">
                WEBSOCKET PATH
              </label>
              <input
                type="text"
                value={formData.wsPath}
                onChange={(e) => setFormData({ ...formData, wsPath: e.target.value })}
                placeholder="/ws"
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-400 text-[10px] mb-1">
                REST COMMAND ENDPOINT
              </label>
              <input
                type="text"
                value={formData.restEndpoint}
                onChange={(e) => setFormData({ ...formData, restEndpoint: e.target.value })}
                placeholder="/api/cmd"
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Protocol Serializer / Command Format */}
          <div className="pt-2 border-t border-slate-800/80">
            <label className="block text-slate-400 text-[10px] mb-1">
              COMMAND SERIALIZATION ADAPTER
            </label>
            <select
              value={formData.commandFormat}
              onChange={(e) => setFormData({ ...formData, commandFormat: e.target.value as any })}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="JSON">JSON Packet format: {"{ dir, left, right, speed, estop }"}</option>
              <option value="ASCII">ASCII Serial / firmware.ino style: "M &lt;left&gt; &lt;right&gt;\n"</option>
              <option value="RAW_PWM">Binary RAW PWM bytes: [pwm_left, pwm_right]</option>
            </select>
          </div>

          {/* Timeouts */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
            <div>
              <label className="block text-slate-400 text-[10px] mb-1">
                HEARTBEAT CADENCE (ms)
              </label>
              <input
                type="number"
                value={formData.heartbeatIntervalMs}
                onChange={(e) => setFormData({ ...formData, heartbeatIntervalMs: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-400 text-[10px] mb-1">
                RECONNECT INTERVAL (ms)
              </label>
              <input
                type="number"
                value={formData.reconnectIntervalMs}
                onChange={(e) => setFormData({ ...formData, reconnectIntervalMs: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-4 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold font-display tracking-wider transition-colors shadow-cyan-sm"
            >
              {saveSuccess ? <Check className="w-4 h-4 text-white" /> : <Save className="w-4 h-4" />}
              {saveSuccess ? 'APPLIED!' : 'APPLY CONFIGURATION'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
