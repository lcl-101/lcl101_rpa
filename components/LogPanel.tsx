import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';
import { Terminal, AlertCircle, CheckCircle, Info, Clock } from 'lucide-react';

interface LogPanelProps {
  logs: LogEntry[];
}

export const LogPanel: React.FC<LogPanelProps> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const getIcon = (level: string) => {
    switch (level) {
      case 'error': return <AlertCircle size={14} className="text-red-500" />;
      case 'success': return <CheckCircle size={14} className="text-green-500" />;
      case 'warning': return <AlertCircle size={14} className="text-yellow-500" />;
      default: return <Info size={14} className="text-blue-400" />;
    }
  };

  return (
    <div className="h-48 bg-slate-900 border-t border-slate-700 flex flex-col">
      <div className="px-4 py-2 bg-slate-950 border-b border-slate-800 flex items-center gap-2">
        <Terminal size={14} className="text-slate-400" />
        <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Execution Console</span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2 font-mono text-xs space-y-1">
        {logs.length === 0 && (
            <div className="text-slate-600 p-2 italic">Ready to execute...</div>
        )}
        {logs.map((log) => (
          <div key={log.id} className="flex items-start gap-3 hover:bg-slate-800/50 p-1 rounded transition-colors">
            <span className="text-slate-500 shrink-0 flex items-center gap-1 w-20">
                {log.timestamp.split('T')[1].split('.')[0]}
            </span>
            <span className="shrink-0 mt-0.5">{getIcon(log.level)}</span>
            <span className={`break-all ${log.level === 'error' ? 'text-red-400' : 'text-slate-300'}`}>
              {log.nodeId && <span className="text-brand-500 font-semibold mr-2">[{log.nodeId}]</span>}
              {log.message}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};
