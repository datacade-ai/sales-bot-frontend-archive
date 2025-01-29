import { Node, Edge } from 'reactflow';
import { toast } from 'react-hot-toast';

// Define types for our rule system
type NodeCondition = 'isConnected' | 'hasEmail' | 'hasResponded';
type NodeType = 'verifyEmails' | 'writeEmail' | 'linkedInConnect' | 'linkedInMessage' | 'linkedInInmail' | 'wait';

type NodeRule = {
  requires?: {
    nodes?: NodeType[];           // Node types that must exist in path
    conditions?: NodeCondition[];  // Conditions that must be true
  };
  conflicts?: {
    nodes?: NodeType[];          // Node types that must NOT exist in path
    conditions?: NodeCondition[]; // Conditions that must NOT be true
  };
  connections?: {
    allowedSources?: NodeType[]; // Node types that can connect TO this node
    allowedTargets?: NodeType[]; // Node types that can connect FROM this node
  };
  branchRules?: {
    requiresSuccessPath?: boolean;   // Must connect to success (true) handle
    requiresFailurePath?: boolean;   // Must connect to failure (false) handle
  };
};

// Define rules for each node type
export const nodeRules: Record<NodeType, NodeRule> = {
  verifyEmails: {
    // Can connect anywhere, outputs true/false based on email validity
  },
  writeEmail: {
    requires: {
      conditions: ['hasEmail']
    }
  },
  linkedInConnect: {
    conflicts: {
      conditions: ['isConnected']
    },
    branchRules: {
      // requiresSuccessPath: true,
      requiresFailurePath: false
    },
    connections:{
      allowedTargets:['writeEmail']
    }
  },
  linkedInMessage: {
    requires: {
      nodes: ['linkedInConnect']
    },
    connections: {
      allowedTargets: ['writeEmail', 'linkedInMessage', 'linkedInInmail', 'wait']
    }
  },
  linkedInInmail: {
    requires: {
      nodes: ['linkedInConnect']
    },
    branchRules: {
      requiresFailurePath: true
    }
  },
  wait: {
    connections: {
      allowedTargets: ['writeEmail', 'linkedInConnect', 'linkedInMessage', 'linkedInInmail', 'wait'],
      allowedSources: ['writeEmail', 'linkedInConnect', 'linkedInMessage', 'linkedInInmail', 'wait']
    }
  }
};

// Helper function to find the connection path to a node
const findConnectionPath = (
  targetId: string,
  nodes: Node[],
  edges: Edge[]
): { path: string[]; isSuccessPath: boolean } | null => {
  const visited = new Set<string>();
  const path: string[] = [];
  let isSuccessPath = true;

  const findPath = (currentId: string): boolean => {
    if (visited.has(currentId)) return false;
    visited.add(currentId);
    path.push(currentId);

    if (currentId === targetId) return true;

    const outgoingEdges = edges.filter(edge => edge.source === currentId);
    
    for (const edge of outgoingEdges) {
      if (edge.sourceHandle === 'false') {
        isSuccessPath = false;
      }
      if (findPath(edge.target)) {
        return true;
      }
    }

    path.pop();
    return false;
  };

  // Find nodes with no incoming edges (start nodes)
  const startNodes = nodes.filter(node => 
    !edges.some(edge => edge.target === node.id)
  );

  for (const startNode of startNodes) {
    if (findPath(startNode.id)) {
      return { path, isSuccessPath };
    }
  }

  return null;
};

// Add a helper function to check if a successful LinkedIn connection exists in the path
const hasSuccessfulLinkedInConnectInPath = (
  sourceId: string,
  nodes: Node[],
  edges: Edge[]
): boolean => {
  const visited = new Set<string>();
  
  const checkPath = (currentId: string): boolean => {
    if (visited.has(currentId)) return false;
    visited.add(currentId);
    
    const currentNode = nodes.find(node => node.id === currentId);
    if (!currentNode) return false;

    // Check if current node is a successful LinkedIn connect
    if (currentNode.type === 'linkedInConnect') {
      const outgoingEdges = edges.filter(edge => edge.source === currentId);
      if (outgoingEdges.some(edge => edge.sourceHandle === 'true')) {
        return true;
      }
    }

    // Check incoming edges recursively
    const incomingEdges = edges.filter(edge => edge.target === currentId);
    return incomingEdges.some(edge => checkPath(edge.source));
  };

  return checkPath(sourceId);
};

// Add a new return type to include warnings
interface ValidationResult {
  isValid: boolean;
  message?: string;
  warning?: string;
}

// Add this type
type MessageNodeType = 'writeEmail' | 'linkedInMessage';

const isMessageNode = (nodeType: string): boolean => {
  return nodeType === 'writeEmail' || nodeType === 'linkedInMessage';
};

// Add console logs to debug message counting
export const countMessagesInPath = (nodes: Node[], edges: Edge[]): number[] => {
  const startNodes = nodes.filter(node => 
    !edges.some(edge => edge.target === node.id)
  );
  
  console.log('Start nodes:', startNodes); // Debug log
  
  const messageCounts: number[] = [];
  
  const traversePath = (
    nodeId: string, 
    visited: Set<string> = new Set(), 
    messageCount: number = 0
  ): void => {
    if (visited.has(nodeId)) return;
    visited.add(nodeId);
    
    const currentNode = nodes.find(node => node.id === nodeId);
    if (!currentNode) return;

    // Add debug logs
    console.log('Checking node:', currentNode.type, 'Current count:', messageCount);

    // Count both email and LinkedIn message nodes
    if (currentNode.type === 'writeEmail' || currentNode.type === 'linkedInMessage') {
      messageCount++;
      console.log('Incremented count to:', messageCount); // Debug log
    }
    
    const outgoingEdges = edges.filter(edge => edge.source === nodeId);
    
    if (outgoingEdges.length === 0) {
      messageCounts.push(messageCount);
      console.log('End of path, count:', messageCount); // Debug log
    } else {
      outgoingEdges.forEach(edge => {
        traversePath(edge.target, new Set(visited), messageCount);
      });
    }
  };
  
  startNodes.forEach(node => traversePath(node.id));
  
  console.log('Final message counts:', messageCounts); // Debug log
  return messageCounts;
};

// Update validateConnection to include message count check
export const validateConnection = (
  connection: { source: string; target: string; sourceHandle?: string | null},
  nodes: Node[],
  edges: Edge[]
): ValidationResult => {
  if (!connection.source || !connection.target) {
    return { isValid: false, message: 'Invalid connection: missing source or target' };
  }

  const sourceNode = nodes.find(node => node.id === connection.source);
  const targetNode = nodes.find(node => node.id === connection.target);

  if (!sourceNode || !targetNode) {
    return { isValid: false, message: 'Invalid nodes' };
  }

  // Create a temporary edge with explicit Edge type
  const tempEdge: Edge = {
    id: 'temp',
    source: connection.source,
    target: connection.target,
    sourceHandle: connection.sourceHandle || null,
    targetHandle: null,
    type: 'smoothstep'
  };
  
  /* Commenting out message count validation
  const messageCounts = countMessagesInPath(nodes, tempEdges);
  const maxMessages = Math.max(...messageCounts);
  
  if (maxMessages >= 4) {
    toast('Warning: One or more paths contain 4 or more messages. We do not recommend sending this many messages to a lead.', {
      duration: 5000,
      position: 'bottom-center',
      icon: '⚠️',
      style: {
        background: '#FEF3C7',
        color: '#92400E',
        border: '1px solid #F59E0B'
      }
    });
    return {
      isValid: true,
      warning: 'Path contains 4 or more messages'
    };
  }
  */

  // Rest of validation logic...
  return { isValid: true };
};
