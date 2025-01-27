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
  
  const tempEdges = [...edges, tempEdge];
  
  // Add debug logs
  console.log('Checking connection:', {
    source: sourceNode.type,
    target: targetNode.type
  });
  
  const messageCounts = countMessagesInPath(nodes, tempEdges);
  const maxMessages = Math.max(...messageCounts);
  
  console.log('Max messages in path:', maxMessages); // Debug log
  
  if (maxMessages >= 4) {
    console.log('Showing warning toast for too many messages'); // Debug log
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

  // Add special validation for LinkedIn Message to LinkedIn Message connections
  if (sourceNode.type === 'linkedInMessage' && targetNode.type === 'linkedInMessage') {
    // Check if there's a successful LinkedIn connect in the path
    if (!hasSuccessfulLinkedInConnectInPath(connection.source, nodes, edges)) {
      return {
        isValid: false,
        message: 'LinkedIn message chains are only allowed after a successful LinkedIn connection'
      };
    }
  }

  // Convert start/end node validations to warnings
  const isStartNode = !edges.some(edge => edge.target === connection.source);
  if (isStartNode && sourceNode.type === 'wait') {
    return {
      isValid: true,
      warning: 'Warning: Wait nodes should not be start nodes'
    };
  }

  const isEndNode = !edges.some(edge => edge.source === connection.target);
  if (isEndNode && targetNode.type === 'wait') {
    return {
      isValid: true,
      warning: 'Warning: Wait nodes should not be end nodes'
    };
  }

  // Check connections rules for wait nodes
  if (sourceNode.type === 'wait' || targetNode.type === 'wait') {
    const waitNode = sourceNode.type === 'wait' ? sourceNode : targetNode;
    const otherNode = sourceNode.type === 'wait' ? targetNode : sourceNode;
    
    const waitNodeType = waitNode.type as keyof typeof nodeRules;
    if (!nodeRules[waitNodeType]) {
      return {
        isValid: false,
        message: `Invalid node type: ${waitNode.type}`
      };
    }

    const rules = nodeRules[waitNodeType];
    if (rules.connections) {
      const allowedTypes = sourceNode.type === 'wait' 
        ? rules.connections.allowedTargets 
        : rules.connections.allowedSources;
      
      const otherNodeType = otherNode.type as NodeType;
      if (!allowedTypes?.includes(otherNodeType)) {
        return {
          isValid: false,
          message: `Wait nodes cannot connect with ${otherNode.type} nodes`
        };
      }
    }
  }

  // Check other node rules
  const targetNodeType = targetNode.type as keyof typeof nodeRules;
  const targetRules = nodeRules[targetNodeType];
  if (!targetRules) {
    return { isValid: true };
  }

  // Check if connecting to the correct handle type
  if (targetRules.branchRules) {
    const isSuccessHandle = connection.sourceHandle === 'true';
    const isFailureHandle = connection.sourceHandle === 'false';

    if (targetRules.branchRules.requiresSuccessPath && !isSuccessHandle) {
      return {
        isValid: false,
        message: 'This node can only connect to success (true) handles'
      };
    }

    if (targetRules.branchRules.requiresFailurePath && !isFailureHandle) {
      return {
        isValid: false,
        message: 'This node can only connect to failure (false) handles'
      };
    }
  }

  return { isValid: true };
};
