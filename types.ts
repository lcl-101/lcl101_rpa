// Node Types
export enum NodeType {
  START = 'start',
  OPEN_BROWSER = 'open-browser',
  CLICK = 'click',
  INPUT = 'input',
  WAIT = 'wait',
  EXTRACT = 'extract',
  END = 'end',
}

// Data structure for Node Props
export interface NodeProps {
  url?: string;
  selector?: string;
  value?: string;
  duration?: number;
  variableName?: string;
}

// The Node itself
export interface NodeData {
  id: string;
  type: NodeType;
  x: number;
  y: number;
  data: NodeProps;
  status?: 'idle' | 'running' | 'success' | 'error';
}

// Links between nodes
export interface LinkData {
  id: string;
  from: string;
  to: string;
}

// Execution Log
export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error' | 'success';
  message: string;
  nodeId?: string;
}

// WebSocket/Engine Messages
export interface EngineMessage {
  type: 'node_status' | 'run_error' | 'run_finished' | 'log';
  nodeId?: string;
  status?: string;
  message?: string;
  level?: 'info' | 'warning' | 'error' | 'success';
}

export interface Graph {
  nodes: NodeData[];
  links: LinkData[];
}