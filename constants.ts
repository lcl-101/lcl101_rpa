import { NodeType, NodeData, LinkData } from './types';
import { Play, MousePointer2, Keyboard, Clock, Globe, Database, Square } from 'lucide-react';

export const NODE_CONFIG = {
  [NodeType.START]: {
    label: 'Start',
    icon: Play,
    color: 'bg-green-600',
    description: 'Entry point of the flow'
  },
  [NodeType.OPEN_BROWSER]: {
    label: 'Open Browser',
    icon: Globe,
    color: 'bg-blue-600',
    description: 'Navigates to a URL'
  },
  [NodeType.CLICK]: {
    label: 'Click Element',
    icon: MousePointer2,
    color: 'bg-orange-500',
    description: 'Clicks on a selector'
  },
  [NodeType.INPUT]: {
    label: 'Input Text',
    icon: Keyboard,
    color: 'bg-purple-500',
    description: 'Types text into a field'
  },
  [NodeType.WAIT]: {
    label: 'Delay',
    icon: Clock,
    color: 'bg-gray-500',
    description: 'Waits for specified ms'
  },
  [NodeType.EXTRACT]: {
    label: 'Get Text',
    icon: Database,
    color: 'bg-teal-600',
    description: 'Extracts text from element'
  },
  [NodeType.END]: {
    label: 'End',
    icon: Square,
    color: 'bg-red-600',
    description: 'Stops execution'
  },
};

export const INITIAL_NODES: NodeData[] = [
  { id: 'node-1', type: NodeType.START, x: 50, y: 150, data: {} },
  { id: 'node-2', type: NodeType.OPEN_BROWSER, x: 250, y: 150, data: { url: 'https://www.google.com' } },
  { id: 'node-3', type: NodeType.INPUT, x: 500, y: 150, data: { selector: 'textarea[name="q"]', value: 'RPA Tools' } },
  { id: 'node-4', type: NodeType.END, x: 750, y: 150, data: {} },
];

export const INITIAL_LINKS: LinkData[] = [
  { id: 'link-1', from: 'node-1', to: 'node-2' },
  { id: 'link-2', from: 'node-2', to: 'node-3' },
  { id: 'link-3', from: 'node-3', to: 'node-4' },
];
