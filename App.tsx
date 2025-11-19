import React, { useState, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { FlowCanvas } from './components/FlowCanvas';
import { PropertiesPanel } from './components/PropertiesPanel';
import { LogPanel } from './components/LogPanel';
import { NodeData, LinkData, LogEntry } from './types';
import { INITIAL_NODES, INITIAL_LINKS } from './constants';
import { engine } from './services/engineSimulator';
import { Play, StopCircle, Save, LayoutTemplate, FileJson } from 'lucide-react';

function App() {
  // --- State ---
  const [nodes, setNodes] = useState<NodeData[]>(INITIAL_NODES);
  const [links, setLinks] = useState<LinkData[]>(INITIAL_LINKS);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isExecuting, setIsExecuting] = useState(false);

  const selectedNode = nodes.find(n => n.id === selectedNodeId) || null;

  // --- Actions ---

  const handleUpdateNode = (id: string, data: any) => {
    setNodes(nodes.map(n => n.id === id ? { ...n, data } : n));
  };

  const addLog = (level: LogEntry['level'], message: string, nodeId?: string) => {
    const newLog: LogEntry = {
      id: Date.now().toString() + Math.random(),
      timestamp: new Date().toISOString(),
      level,
      message,
      nodeId
    };
    setLogs(prev => [...prev, newLog]);
  };

  const handleRun = () => {
    if (isExecuting) return;
    
    setIsExecuting(true);
    setLogs([]); // Clear logs
    // Reset node status
    setNodes(prev => prev.map(n => ({ ...n, status: 'idle' })));

    addLog('info', 'Starting execution...');
    addLog('info', 'Connected to Bot Engine v1.0 (Simulated)');

    engine.runFlow(nodes, links, (msg) => {
      if (msg.type === 'log') {
        // Handle detailed execution logs
        addLog(msg.level || 'info', msg.message || '', msg.nodeId);
      } 
      else if (msg.type === 'node_status') {
        setNodes(prev => prev.map(n => 
          n.id === msg.nodeId ? { ...n, status: msg.status as any } : n
        ));
      } 
      else if (msg.type === 'run_error') {
        addLog('error', msg.message || 'Unknown error', msg.nodeId);
      } 
      else if (msg.type === 'run_finished') {
        addLog('success', 'Execution finished successfully.');
        setIsExecuting(false);
      }
    });
  };

  const handleStop = () => {
    engine.stop();
    setIsExecuting(false);
    addLog('warning', 'Stop requested by user.');
  };

  const exportDSL = () => {
      const dsl = {
          version: "1.0",
          nodes,
          links
      };
      console.log(JSON.stringify(dsl, null, 2));
      alert("DSL exported to browser console (F12)");
  };

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-slate-200 font-sans overflow-hidden">
      
      {/* --- Top Bar --- */}
      <header className="h-14 bg-slate-950 border-b border-slate-800 flex items-center justify-between px-4 shrink-0 z-20">
        <div className="flex items-center gap-3">
          <div className="bg-brand-600 p-1.5 rounded text-white">
            <LayoutTemplate size={20} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight text-slate-100">RPA Studio <span className="text-brand-500 text-xs font-mono px-1.5 py-0.5 rounded bg-brand-500/10 border border-brand-500/20">v1.0</span></h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isExecuting ? (
            <button 
                onClick={handleRun}
                className="flex items-center gap-2 px-4 py-1.5 bg-green-600 hover:bg-green-500 text-white rounded-md text-sm font-medium transition-colors shadow-lg shadow-green-900/20"
            >
                <Play size={16} fill="currentColor" /> Run Flow
            </button>
          ) : (
            <button 
                onClick={handleStop}
                className="flex items-center gap-2 px-4 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-md text-sm font-medium transition-colors animate-pulse"
            >
                <StopCircle size={16} /> Stop
            </button>
          )}
          
          <div className="h-6 w-px bg-slate-700 mx-2" />
          
          <button 
            onClick={exportDSL}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 rounded-md text-sm transition-colors"
          >
            <FileJson size={16} /> Export DSL
          </button>
        </div>
      </header>

      {/* --- Main Content --- */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar */}
        <Sidebar />

        {/* Center Canvas */}
        <div className="flex-1 flex flex-col relative">
          <FlowCanvas 
            nodes={nodes} 
            links={links}
            onNodesChange={setNodes}
            onLinksChange={setLinks}
            onSelectNode={setSelectedNodeId}
            selectedNodeId={selectedNodeId}
          />
          
          {/* Bottom Log Panel */}
          <LogPanel logs={logs} />
        </div>

        {/* Right Properties Panel */}
        <PropertiesPanel 
          node={selectedNode} 
          onUpdate={handleUpdateNode} 
        />

      </div>
    </div>
  );
}

export default App;