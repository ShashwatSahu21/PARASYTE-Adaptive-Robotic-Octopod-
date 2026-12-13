import React, { useState } from 'react';
import { Terminal, ChevronUp, ChevronDown, Trash2 } from 'lucide-react';
import { LogEntry } from '../hooks/useTelemetry';

interface TerminalLogDrawerProps {
  logs: LogEntry[];
}

export const TerminalLogDrawer: React.FC<TerminalLogDrawerProps> = ({ logs }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 transition-all duration-300">
      {/* Toggle Tab */}
      <div className="max-w-7xl mx-auto px-4 lg:px-6 flex justify-end">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3 py-1 rounded-t-lg bg-slate-900 border-t border-x border-cyan-500/30 text-[11px] font-mono text-cyan-300 hover:text-white shadow-lg backdrop-blur-md"
        >
          <Terminal className="w-3.5 h-3.5 text-cyan-400" />
          <span>CONSOLE LOGS ({logs.length})</span>
          {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Drawer Content */}
      {isOpen && (
        <div className="bg-[#07090e]/95 backdrop-blur-lg border-t border-cyan-500/20 max-h-48 overflow-y-auto p-3 shadow-panel">
          <div className="max-w-7xl mx-auto font-mono text-[11px] space-y-1">
            {logs.length === 0 ? (
              <div className="text-slate-600 italic">No logs recorded.</div>
            ) : (
              logs.map((log) => {
                const color =
                  log.level === 'ERROR' ? 'text-rose-400' :
                  log.level === 'WARN' ? 'text-amber-400' :
                  log.level === 'OK' ? 'text-emerald-400' : 'text-cyan-300';
                return (
                  <div key={log.id} className="flex items-start gap-2 hover:bg-slate-900/40 px-1 py-0.5 rounded">
                    <span className="text-slate-500 text-[10px] shrink-0">[{log.timestamp}]</span>
                    <span className={`font-bold shrink-0 text-[10px] px-1 rounded bg-slate-900 border border-slate-800 ${color}`}>
                      {log.level}
                    </span>
                    <span className="text-slate-300 break-all">{log.message}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
