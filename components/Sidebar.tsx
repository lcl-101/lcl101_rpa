import React from 'react';
import { NODE_CONFIG } from '../constants';
import { NodeType } from '../types';

export const Sidebar: React.FC = () => {
  const onDragStart = (event: React.DragEvent, nodeType: NodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="w-64 bg-slate-850 border-r border-slate-700 flex flex-col h-full">
      <div className="p-4 border-b border-slate-700">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <span className="text-brand-500">⚡</span> Components
        </h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {Object.entries(NODE_CONFIG).map(([type, config]) => {
          const Icon = config.icon;
          return (
            <div
              key={type}
              draggable
              onDragStart={(e) => onDragStart(e, type as NodeType)}
              className="group relative bg-slate-750 hover:bg-slate-700 border border-slate-600 hover:border-brand-500 rounded-lg p-3 cursor-grab active:cursor-grabbing transition-all shadow-sm hover:shadow-md select-none"
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-md ${config.color} bg-opacity-20 text-${config.color.replace('bg-', 'text-')}`}>
                  <Icon size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-slate-200">{config.label}</h3>
                  <p className="text-xs text-slate-400">{config.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="p-4 bg-slate-900 border-t border-slate-700">
        <div className="text-xs text-slate-500 text-center">
          Drag nodes to the canvas
        </div>
      </div>
    </aside>
  );
};
