import React, { useRef, useState } from 'react';
import { NodeData, LinkData, NodeType } from '../types';
import { NODE_CONFIG } from '../constants';
import { X } from 'lucide-react';

interface FlowCanvasProps {
  nodes: NodeData[];
  links: LinkData[];
  onNodesChange: (nodes: NodeData[]) => void;
  onLinksChange: (links: LinkData[]) => void;
  onSelectNode: (nodeId: string | null) => void;
  selectedNodeId: string | null;
}

export const FlowCanvas: React.FC<FlowCanvasProps> = ({
  nodes,
  links,
  onNodesChange,
  onLinksChange,
  onSelectNode,
  selectedNodeId,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  
  // Viewport State (Panning & Zooming)
  const [viewTransform, setViewTransform] = useState({ x: 0, y: 0, zoom: 1 });
  const [isPanning, setIsPanning] = useState(false);
  const lastMousePos = useRef<{ x: number; y: number } | null>(null);

  // Dragging Nodes State
  const [dragState, setDragState] = useState<{
    isDragging: boolean;
    nodeId: string | null;
    startX: number;
    startY: number;
    initialNodeX: number;
    initialNodeY: number;
  } | null>(null);

  // Connection State
  const [connectingNodeId, setConnectingNodeId] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);

  // --- Zoom Logic ---
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const ZOOM_SENSITIVITY = 0.001;
    const MIN_ZOOM = 0.1;
    const MAX_ZOOM = 3;

    if (wrapperRef.current) {
        const bounds = wrapperRef.current.getBoundingClientRect();
        const mouseX = e.clientX - bounds.left;
        const mouseY = e.clientY - bounds.top;

        // Calculate Mouse Position in World Coordinates before zoom
        const worldX = (mouseX - viewTransform.x) / viewTransform.zoom;
        const worldY = (mouseY - viewTransform.y) / viewTransform.zoom;

        // Calculate New Zoom
        const delta = -e.deltaY * ZOOM_SENSITIVITY;
        const newZoom = Math.min(Math.max(viewTransform.zoom + delta, MIN_ZOOM), MAX_ZOOM);

        // Calculate New Pan (x, y) to keep the world point under the mouse
        // mouseX = newX + worldX * newZoom
        const newX = mouseX - worldX * newZoom;
        const newY = mouseY - worldY * newZoom;

        setViewTransform({
            x: newX,
            y: newY,
            zoom: newZoom
        });
    }
  };

  // --- Panning Logic ---
  const onMouseDownCanvas = (e: React.MouseEvent) => {
    // Middle click or Left click on background
    if (e.button !== 0 && e.button !== 1) return;
    if (connectingNodeId) return;

    setIsPanning(true);
    lastMousePos.current = { x: e.clientX, y: e.clientY };
    onSelectNode(null); // Deselect on background click
  };

  // --- Drop Logic ---
  const onDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const type = event.dataTransfer.getData('application/reactflow') as NodeType;
    if (!type || !wrapperRef.current) return;

    const bounds = wrapperRef.current.getBoundingClientRect();
    // Calculate world coordinates by subtracting the view transform and dividing by zoom
    const newNode: NodeData = {
      id: `node-${Date.now()}`,
      type,
      x: (event.clientX - bounds.left - viewTransform.x) / viewTransform.zoom - 80,
      y: (event.clientY - bounds.top - viewTransform.y) / viewTransform.zoom - 30,
      data: {},
      status: 'idle'
    };

    onNodesChange([...nodes, newNode]);
  };

  const onDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  };

  // --- Node Dragging Logic ---
  const onMouseDownNode = (e: React.MouseEvent, node: NodeData) => {
    e.stopPropagation(); // Prevent canvas panning
    if(connectingNodeId) return; 
    onSelectNode(node.id);
    
    setDragState({
      isDragging: true,
      nodeId: node.id,
      startX: e.clientX,
      startY: e.clientY,
      initialNodeX: node.x,
      initialNodeY: node.y,
    });
  };

  // --- Main Mouse Move Handler ---
  const onMouseMove = (e: React.MouseEvent) => {
    // 1. Handle Canvas Panning
    if (isPanning && lastMousePos.current) {
        const dx = e.clientX - lastMousePos.current.x;
        const dy = e.clientY - lastMousePos.current.y;
        lastMousePos.current = { x: e.clientX, y: e.clientY };
        
        setViewTransform(prev => ({
            ...prev,
            x: prev.x + dx,
            y: prev.y + dy
        }));
        return;
    }

    // 2. Handle Connection Line Preview
    if (connectingNodeId && wrapperRef.current) {
        const bounds = wrapperRef.current.getBoundingClientRect();
        // Mouse pos in World Coordinates
        setMousePos({
            x: (e.clientX - bounds.left - viewTransform.x) / viewTransform.zoom,
            y: (e.clientY - bounds.top - viewTransform.y) / viewTransform.zoom
        });
    }

    // 3. Handle Node Dragging
    if (!dragState?.isDragging || !dragState.nodeId) return;

    // Calculate delta in world coordinates
    const dx = (e.clientX - dragState.startX) / viewTransform.zoom;
    const dy = (e.clientY - dragState.startY) / viewTransform.zoom;

    const newNodes = nodes.map(n => {
      if (n.id === dragState.nodeId) {
        return {
          ...n,
          x: dragState.initialNodeX + dx,
          y: dragState.initialNodeY + dy,
        };
      }
      return n;
    });

    onNodesChange(newNodes);
  };

  const onMouseUp = () => {
    setDragState(null);
    setIsPanning(false);
    lastMousePos.current = null;
  };

  // --- Connection Logic ---
  const startConnection = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    setConnectingNodeId(nodeId);
    if (wrapperRef.current) {
        const bounds = wrapperRef.current.getBoundingClientRect();
        setMousePos({ 
            x: (e.clientX - bounds.left - viewTransform.x) / viewTransform.zoom, 
            y: (e.clientY - bounds.top - viewTransform.y) / viewTransform.zoom
        });
    }
  };

  const endConnection = (e: React.MouseEvent, targetNodeId: string) => {
    e.stopPropagation();
    if (connectingNodeId && connectingNodeId !== targetNodeId) {
        const exists = links.some(l => l.from === connectingNodeId && l.to === targetNodeId);
        if (!exists) {
            const newLink: LinkData = {
                id: `link-${Date.now()}`,
                from: connectingNodeId,
                to: targetNodeId
            };
            onLinksChange([...links, newLink]);
        }
    }
    setConnectingNodeId(null);
    setMousePos(null);
  };

  const cancelConnection = () => {
      setConnectingNodeId(null);
      setMousePos(null);
  };

  const deleteLink = (linkId: string) => {
      onLinksChange(links.filter(l => l.id !== linkId));
  }

  const getPath = (x1: number, y1: number, x2: number, y2: number) => {
    return `M${x1},${y1} C${x1 + 50},${y1} ${x2 - 50},${y2} ${x2},${y2}`;
  };

  // Calculate bezier midpoint for delete button placement
  const getMidPoint = (x1: number, y1: number, x2: number, y2: number) => {
    const t = 0.5;
    const cp1x = x1 + 50;
    const cp1y = y1;
    const cp2x = x2 - 50;
    const cp2y = y2;

    // Cubic Bezier formula
    const midX = Math.pow(1 - t, 3) * x1 + 
                 3 * Math.pow(1 - t, 2) * t * cp1x + 
                 3 * (1 - t) * Math.pow(t, 2) * cp2x + 
                 Math.pow(t, 3) * x2;

    const midY = Math.pow(1 - t, 3) * y1 + 
                 3 * Math.pow(1 - t, 2) * t * cp1y + 
                 3 * (1 - t) * Math.pow(t, 2) * cp2y + 
                 Math.pow(t, 3) * y2;
    
    return { x: midX, y: midY };
  };

  return (
    <div 
        className={`flex-1 relative bg-slate-900 overflow-hidden ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
        ref={wrapperRef}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseDown={onMouseDownCanvas}
        onMouseLeave={onMouseUp}
        onWheel={handleWheel}
        onClick={() => {
            // Only cancel connection on click, selection is handled in MouseDown
            cancelConnection();
        }}
    >
      {/* Infinite Grid Background */}
      <div 
        className="absolute inset-0 pointer-events-none grid-bg opacity-30 transition-none"
        style={{ 
            backgroundPosition: `${viewTransform.x}px ${viewTransform.y}px`,
            backgroundSize: `${20 * viewTransform.zoom}px ${20 * viewTransform.zoom}px`
        }}
      />

      {/* World Transform Container */}
      <div 
        className="absolute top-0 left-0 w-full h-full pointer-events-none origin-top-left"
        style={{ transform: `translate(${viewTransform.x}px, ${viewTransform.y}px) scale(${viewTransform.zoom})` }}
      >
          {/* SVG Layer for Links */}
          <svg className="overflow-visible absolute top-0 left-0 w-full h-full pointer-events-none z-0">
            <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                    <polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8" />
                </marker>
            </defs>
            {links.map(link => {
              const fromNode = nodes.find(n => n.id === link.from);
              const toNode = nodes.find(n => n.id === link.to);
              if (!fromNode || !toNode) return null;

              const x1 = fromNode.x + 160;
              const y1 = fromNode.y + 40;
              const x2 = toNode.x;
              const y2 = toNode.y + 40;

              const mid = getMidPoint(x1, y1, x2, y2);

              return (
                <g key={link.id} className="pointer-events-auto cursor-pointer group" onClick={(e) => {
                    e.stopPropagation();
                    deleteLink(link.id);
                }}>
                    {/* 1. Invisible wider path for easier hit testing */}
                    <path
                        d={getPath(x1, y1, x2, y2)}
                        stroke="transparent"
                        strokeWidth="20"
                        fill="none"
                    />
                    
                    {/* 2. Visible Path */}
                    <path
                        d={getPath(x1, y1, x2, y2)}
                        stroke="#475569"
                        strokeWidth="2"
                        fill="none"
                        markerEnd="url(#arrowhead)"
                        className="transition-colors duration-200 group-hover:stroke-red-500 group-hover:stroke-[3px]"
                    />

                    {/* 3. Delete Button at Midpoint */}
                    <foreignObject 
                        x={mid.x - 12} 
                        y={mid.y - 12} 
                        width="24" 
                        height="24" 
                        className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    >
                        <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center shadow-md border border-white scale-90 group-hover:scale-100 transition-transform">
                            <X size={14} className="text-white" />
                        </div>
                    </foreignObject>
                </g>
              );
            })}
            
            {/* Active Connection Line */}
            {connectingNodeId && mousePos && (
                 (() => {
                    const fromNode = nodes.find(n => n.id === connectingNodeId);
                    if(!fromNode) return null;
                    const x1 = fromNode.x + 160;
                    const y1 = fromNode.y + 40;
                    return (
                        <path
                            d={getPath(x1, y1, mousePos.x, mousePos.y)}
                            stroke="#3b82f6"
                            strokeWidth="2"
                            strokeDasharray="5,5"
                            fill="none"
                            className="animate-pulse"
                        />
                    );
                 })()
            )}
          </svg>

          {/* Nodes Layer */}
          {nodes.map(node => {
            const config = NODE_CONFIG[node.type];
            const Icon = config.icon;
            const isSelected = selectedNodeId === node.id;
            
            let statusRing = '';
            if (node.status === 'running') statusRing = 'ring-4 ring-yellow-400 ring-opacity-50';
            if (node.status === 'success') statusRing = 'ring-2 ring-green-500';
            if (node.status === 'error') statusRing = 'ring-2 ring-red-500';
            if (isSelected) statusRing = 'ring-2 ring-brand-500';

            return (
              <div
                key={node.id}
                style={{
                  transform: `translate(${node.x}px, ${node.y}px)`,
                  position: 'absolute',
                  width: '160px',
                }}
                className={`
                  z-10 bg-slate-800 rounded-lg shadow-lg border border-slate-600 select-none transition-shadow pointer-events-auto
                  ${statusRing}
                `}
                onMouseDown={(e) => onMouseDownNode(e, node)}
                onClick={(e) => e.stopPropagation()}
              >
                 {/* Header */}
                <div className={`h-2 rounded-t-lg ${config.color} w-full`}></div>
                
                <div className="p-3">
                   <div className="flex items-center gap-2 mb-1">
                     <Icon size={16} className="text-slate-300" />
                     <span className="text-sm font-semibold text-slate-100 truncate">{config.label}</span>
                   </div>
                   <div className="text-xs text-slate-500 truncate">
                      {node.id}
                   </div>
                </div>

                {/* Delete Button */}
                {isSelected && (
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            onNodesChange(nodes.filter(n => n.id !== node.id));
                        }}
                        className="absolute -top-2 -right-2 bg-slate-700 rounded-full p-1 text-slate-300 hover:text-red-400 border border-slate-600 shadow-sm z-20"
                    >
                        <X size={12} />
                    </button>
                )}

                {/* Input Handle (Left) */}
                {node.type !== 'start' && (
                     <div 
                        className="absolute w-3 h-3 bg-slate-400 rounded-full -left-1.5 top-10 hover:bg-brand-400 cursor-crosshair border border-slate-900"
                        onMouseUp={(e) => endConnection(e, node.id)} 
                     />
                )}

                {/* Output Handle (Right) */}
                {node.type !== 'end' && (
                    <div 
                        className="absolute w-3 h-3 bg-slate-400 rounded-full -right-1.5 top-10 hover:bg-brand-400 cursor-crosshair border border-slate-900"
                        onMouseDown={(e) => startConnection(e, node.id)}
                    />
                )}
              </div>
            );
          })}
      </div>
      
      <div className="absolute top-4 left-4 bg-slate-800/80 p-2 rounded text-xs text-slate-400 pointer-events-none select-none z-30">
        Nodes: {nodes.length} | Links: {links.length} | Pan: {Math.round(viewTransform.x)}, {Math.round(viewTransform.y)} | Zoom: {viewTransform.zoom.toFixed(2)}x
      </div>
    </div>
  );
};