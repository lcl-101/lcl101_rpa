import React from 'react';
import { NodeData, NodeType } from '../types';
import { NODE_CONFIG } from '../constants';
import { Crosshair, HelpCircle } from 'lucide-react';

interface PropertiesPanelProps {
  node: NodeData | null;
  onUpdate: (id: string, data: any) => void;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({ node, onUpdate }) => {
  if (!node) {
    return (
      <div className="w-80 bg-slate-850 border-l border-slate-700 p-6 flex flex-col items-center justify-center text-slate-500">
        <div className="mb-4 p-4 bg-slate-800 rounded-full">
            <HelpCircle size={32} />
        </div>
        <p className="text-center text-sm">Select a node on the canvas to edit its properties.</p>
      </div>
    );
  }

  const config = NODE_CONFIG[node.type];
  
  const handleChange = (key: string, value: string | number) => {
    onUpdate(node.id, { ...node.data, [key]: value });
  };

  return (
    <div className="w-80 bg-slate-850 border-l border-slate-700 flex flex-col h-full">
      <div className="p-4 border-b border-slate-700 bg-slate-900/50">
        <div className="flex items-center gap-2 mb-1">
             <div className={`w-2 h-2 rounded-full ${config.color}`}></div>
             <h2 className="font-semibold text-white">{config.label} Properties</h2>
        </div>
        <div className="text-xs text-slate-400 font-mono">ID: {node.id}</div>
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-6">
        
        {/* Common: Description */}
        <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Description</label>
            <p className="text-sm text-slate-300 italic">{config.description}</p>
        </div>

        {/* Dynamic Fields based on Type */}
        {node.type === NodeType.OPEN_BROWSER && (
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Target URL</label>
            <input
              type="text"
              value={node.data.url || ''}
              onChange={(e) => handleChange('url', e.target.value)}
              placeholder="https://example.com"
              className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500 transition-colors"
            />
          </div>
        )}

        {(node.type === NodeType.CLICK || node.type === NodeType.INPUT || node.type === NodeType.EXTRACT) && (
          <div className="space-y-4">
             <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">CSS/XPath Selector</label>
                <div className="flex gap-2">
                    <input
                    type="text"
                    value={node.data.selector || ''}
                    onChange={(e) => handleChange('selector', e.target.value)}
                    placeholder="#submit-btn"
                    className="flex-1 bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500 transition-colors font-mono"
                    />
                    <button 
                        className="p-2 bg-slate-700 hover:bg-brand-600 rounded border border-slate-600 transition-colors text-slate-200"
                        title="Pick Element (Simulated)"
                        onClick={() => alert("Element Picker Mode Activated.\n\n(In a real app, this would highlight DOM elements on the target page via Chrome Protocol)")}
                    >
                        <Crosshair size={16} />
                    </button>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                    Click the crosshair to capture element from browser.
                </p>
             </div>
          </div>
        )}

        {node.type === NodeType.INPUT && (
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Input Value</label>
            <input
              type="text"
              value={node.data.value || ''}
              onChange={(e) => handleChange('value', e.target.value)}
              placeholder="Text to type..."
              className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500 transition-colors"
            />
          </div>
        )}

        {node.type === NodeType.WAIT && (
            <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Delay (ms)</label>
                <input
                type="number"
                value={node.data.duration || 1000}
                onChange={(e) => handleChange('duration', parseInt(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500 transition-colors"
                />
            </div>
        )}
        
        {node.type === NodeType.EXTRACT && (
          <div>
             <label className="block text-xs font-medium text-slate-400 mb-1">Save to Variable</label>
            <input
              type="text"
              value={node.data.variableName || ''}
              onChange={(e) => handleChange('variableName', e.target.value)}
              placeholder="e.g., productPrice"
              className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500 transition-colors"
            />
          </div>
        )}

      </div>
    </div>
  );
};
