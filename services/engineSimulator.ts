import { NodeData, LinkData, EngineMessage, NodeType } from '../types';

type StatusCallback = (msg: EngineMessage) => void;

export class EngineSimulator {
  private isRunning = false;
  private stopRequested = false;

  public stop() {
    this.stopRequested = true;
  }

  public async runFlow(nodes: NodeData[], links: LinkData[], onMessage: StatusCallback) {
    if (this.isRunning) return;
    this.isRunning = true;
    this.stopRequested = false;

    // Convert graph to Adjacency List for traversal
    const adj: Record<string, string[]> = {};
    links.forEach(l => {
      if (!adj[l.from]) adj[l.from] = [];
      adj[l.from].push(l.to);
    });

    // Find start node
    const startNode = nodes.find(n => n.type === NodeType.START);
    if (!startNode) {
      onMessage({ type: 'run_error', message: 'No Start node found' });
      this.isRunning = false;
      return;
    }

    // BFS/Queue execution (Simplified for linear flows mostly)
    const queue: string[] = [startNode.id];
    const visited = new Set<string>();

    while (queue.length > 0) {
      if (this.stopRequested) {
        onMessage({ type: 'run_error', message: 'Execution stopped by user', level: 'warning' });
        break;
      }

      const nodeId = queue.shift()!;
      const node = nodes.find(n => n.id === nodeId);

      if (!node) continue;

      // Simulate Node Execution
      onMessage({ type: 'node_status', nodeId, status: 'running' });
      
      try {
        await this.simulateExecution(node, onMessage);
        onMessage({ type: 'node_status', nodeId, status: 'success' });
      } catch (err: any) {
        onMessage({ type: 'node_status', nodeId, status: 'error', message: err.message });
        onMessage({ type: 'run_error', nodeId, message: `Failed at node ${node.type}: ${err.message}`, level: 'error' });
        break;
      }

      if (node.type === NodeType.END) break;

      // Find next nodes
      const nextNodes = adj[nodeId] || [];
      nextNodes.forEach(nextId => {
        if (!visited.has(nextId)) {
          queue.push(nextId);
          visited.add(nextId);
        }
      });
    }

    onMessage({ type: 'run_finished' });
    this.isRunning = false;
  }

  private async simulateExecution(node: NodeData, onMessage: StatusCallback): Promise<void> {
    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
    const log = (msg: string, level: 'info' | 'success' | 'warning' = 'info') => {
        onMessage({ type: 'log', nodeId: node.id, message: msg, level });
    };

    // Check for stop request periodically
    if(this.stopRequested) throw new Error("Stopped");

    switch (node.type) {
      case NodeType.START:
        log("Initializing bot context...");
        await delay(300);
        break;

      case NodeType.OPEN_BROWSER:
        const url = node.data.url || "about:blank";
        log(`Launching Chromium browser...`);
        await delay(500);
        log(`Navigating to ${url}`);
        await delay(1000);
        log(`Page loaded successfully: ${url}`, 'success');
        break;

      case NodeType.CLICK:
        if (!node.data.selector) throw new Error("Selector is required");
        log(`Locating element: ${node.data.selector}...`);
        await delay(400);
        log(`Element found. Scrolling into view...`);
        await delay(300);
        log(`Clicking element: ${node.data.selector}`);
        await delay(200);
        break;

      case NodeType.INPUT:
        if (!node.data.selector) throw new Error("Selector is required");
        log(`Locating input field: ${node.data.selector}...`);
        await delay(400);
        log(`Clearing existing value...`);
        await delay(200);
        log(`Typing "${node.data.value || ''}"...`);
        await delay(600);
        break;

      case NodeType.WAIT:
        const duration = node.data.duration || 1000;
        log(`Sleeping for ${duration}ms...`);
        await delay(duration);
        break;

      case NodeType.EXTRACT:
        if (!node.data.selector) throw new Error("Selector is required");
        log(`Querying DOM for: ${node.data.selector}...`);
        await delay(500);
        const fakeResult = "$ 1,299.00";
        log(`Extracted text: "${fakeResult}"`);
        if (node.data.variableName) {
            log(`Saved to variable [${node.data.variableName}]`, 'success');
        }
        break;

      case NodeType.END:
        log("Cleaning up resources...");
        await delay(200);
        log("Workflow completed.", 'success');
        break;

      default:
        await delay(500);
    }
  }
}

export const engine = new EngineSimulator();