import { Node, Edge, MarkerType } from 'reactflow';
import { NodeType, WorkflowNode, WorkflowPayload } from './workflow.service';
import { NODE_TYPES } from '../../../pages/campaignV2/components/workflow';

interface WorkflowTranslatorProps {
  nodes: Node[];
  edges: Edge[];
}

const mapNodeTypeToEnum = (reactFlowType: string): NodeType => {
  const typeMap: { [key: string]: NodeType } = {
    writeEmail: NodeType.EMAIL,
    linkedInConnect: NodeType.LINKEDIN_CONNECTION,
    linkedInMessage: NodeType.LINKEDIN_MESSAGE,
    linkedInInmail: NodeType.LINKEDIN_INMAIL,
    linkedInConnectWithMessage: NodeType.LINKEDIN_CONNECTION_WITH_MESSAGE,
  };

  const mappedType = typeMap[reactFlowType];
  if (!mappedType) {
    console.warn(`Unknown node type: ${reactFlowType}, defaulting to EMAIL`);
    return NodeType.EMAIL;
  }
  return mappedType;
};

const findStartNode = (nodes: Node[], edges: Edge[]): Node | undefined => {
  return nodes.find(node => 
    !edges.some(edge => edge.target === node.id)
  );
};

const minutesToSeconds = (minutes: number): number => minutes * 60;
const hoursToSeconds = (hours: number): number => hours * 3600;
const daysToSeconds = (days: number): number => days * 86400;
const weeksToSeconds = (weeks: number): number => weeks * 604800;

const convertToSeconds = (value: number, unit: 'minutes' | 'hours' | 'days' | 'weeks'): number => {
  switch (unit) {
    case 'minutes':
      return minutesToSeconds(value);
    case 'hours':
      return hoursToSeconds(value);
    case 'days':
      return daysToSeconds(value);
    case 'weeks':
      return weeksToSeconds(value);
    default:
      return value;
  }
};

export const translateToWorkflowFormat = (nodes: Node[], edges: Edge[]): WorkflowPayload | null => {
  const startNode = findStartNode(nodes, edges);
  
  if (!startNode) {
    console.error('No start node found in workflow');
    return null;
  }

  if (nodes.length === 0) {
    return null;
  }

  const findNextNonWaitNode = (nodeId: string, sourceHandle?: string): string | null => {
    const edge = edges.find(e => 
      e.source === nodeId && 
      (sourceHandle ? e.sourceHandle === sourceHandle : true)
    );
    
    if (!edge) return null;

    const targetNode = nodes.find(n => n.id === edge.target);
    if (!targetNode) return null;

    if (targetNode.type === 'wait') {
      return findNextNonWaitNode(targetNode.id);
    }

    return targetNode.id;
  };

  const workflowNodes: WorkflowNode[] = nodes
    .filter(node => node.type !== 'wait')
    .map(node => {
      let successNextId = null;
      let failureNextId = null;

      if (node.type === 'linkedInConnect') {
        successNextId = findNextNonWaitNode(node.id, 'true');
        failureNextId = findNextNonWaitNode(node.id, 'false');
      } else {
        failureNextId = findNextNonWaitNode(node.id);
      }

      const incomingWaitNode = edges
        .filter(edge => edge.target === node.id)
        .map(edge => nodes.find(n => n.id === edge.source))
        .find(n => n?.type === 'wait');

      const waitTime = typeof node.data?.waitTime === 'number' 
        ? convertToSeconds(node.data.waitTime, node.data.waitTimeUnit || 'minutes')
        : 0;

      const delayTime = incomingWaitNode 
        ? convertToSeconds(incomingWaitNode.data?.delayTime || 0, incomingWaitNode.data?.delayTimeUnit || 'hours')
        : 0;

      return {
        uniqueId: node.id,
        type: mapNodeTypeToEnum(node.type as string),
        waitTime: Math.max(0, waitTime),
        delayTime: Math.max(0, delayTime),
        onSuccessId: successNextId,
        onFailureId: failureNextId,
        ...(node.data?.includeMessage && {
          message: node.data.connectionMessage || '',
        }),
      };
    });

  return {
    startNodeId: startNode.id,
    nodes: workflowNodes,
  };
};

export const isValidWorkflow = (nodes: Node[], edges: Edge[]): boolean => {
  if (nodes.length === 0) return false;

  const startNode = findStartNode(nodes, edges);
  if (!startNode) return false;

  const connectedNodeIds = new Set<string>();
  
  const addConnectedNodes = (nodeId: string) => {
    if (connectedNodeIds.has(nodeId)) return;
    connectedNodeIds.add(nodeId);
    
    edges
      .filter(edge => edge.source === nodeId)
      .forEach(edge => {
        if (!connectedNodeIds.has(edge.target)) {
          addConnectedNodes(edge.target);
        }
      });
  };

  addConnectedNodes(startNode.id);

  const allNodesConnected = nodes.every(node => connectedNodeIds.has(node.id));
  
  const allNodesValid = nodes.every(node => {
    const waitTime = node.data?.waitTime;
    const hasValidWaitTime = typeof waitTime === 'number' && waitTime >= 0;

    const hasValidMessage = node.type === 'linkedInConnect' && node.data?.includeMessage 
      ? !!node.data?.connectionMessage
      : true;

    return hasValidWaitTime && hasValidMessage;
  });

  return allNodesConnected && allNodesValid;
};

const reverseMapNodeType = (nodeType: NodeType): string => {
  const reverseTypeMap: { [key in NodeType]: string } = {
    [NodeType.EMAIL]: 'writeEmail',
    [NodeType.LINKEDIN_CONNECTION]: 'linkedInConnect',
    [NodeType.LINKEDIN_MESSAGE]: 'linkedInMessage',
    [NodeType.LINKEDIN_INMAIL]: 'linkedInInmail',
    [NodeType.LINKEDIN_CONNECTION_WITH_MESSAGE]: 'linkedInConnectWithMessage',
    [NodeType.WAIT]: 'wait'
  };

  return reverseTypeMap[nodeType] || 'writeEmail';
};

export const translateFromWorkflowFormat = (workflow: WorkflowPayload): { nodes: Node[], edges: Edge[] } => {
  if (!workflow || !workflow.nodes.length) {
    return { nodes: [], edges: [] };
  }

  const nodes: Node[] = [];
  const edges: Edge[] = [];
  let nodePosition = { x: 100, y: 100 };

  // Create nodes
  workflow.nodes.forEach((workflowNode) => {
    const nodeType = reverseMapNodeType(workflowNode.type);
    const nodeData = NODE_TYPES[nodeType as keyof typeof NODE_TYPES];

    // Create main node
    const node: Node = {
      id: workflowNode.uniqueId,
      type: nodeType,
      position: { ...nodePosition },
      data: {
        label: nodeData.label,
        description: nodeData.description,
        color: nodeData.color,
        icon: nodeData.icon,
        waitTime: workflowNode.waitTime || 0,
        delayTime: workflowNode.delayTime || 0,
        waitTimeUnit: 'minutes',
        delayTimeUnit: 'hours',
        onWaitTimeChange: (minutes: number) => {
          console.log('Wait time changed:', minutes);
        },
        onDelayTimeChange: (minutes: number) => {
          console.log('Delay time changed:', minutes);
        },
        ...(workflowNode.type === NodeType.LINKEDIN_CONNECTION_WITH_MESSAGE && {
          includeMessage: true,
          connectionMessage: workflowNode.message || '',
        }),
      }
    };
    nodes.push(node);

    // Create edges
    if (workflowNode.onSuccessId) {
      edges.push({
        id: `${workflowNode.uniqueId}-${workflowNode.onSuccessId}-success`,
        source: workflowNode.uniqueId,
        target: workflowNode.onSuccessId,
        sourceHandle: 'true',
        type: 'smoothstep',
        animated: true,
        style: {
          stroke: '#2196F3',
          strokeWidth: 2,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
        },
      });
    }

    if (workflowNode.onFailureId) {
      edges.push({
        id: `${workflowNode.uniqueId}-${workflowNode.onFailureId}-failure`,
        source: workflowNode.uniqueId,
        target: workflowNode.onFailureId,
        sourceHandle: workflowNode.onSuccessId ? 'false' : undefined,
        type: 'smoothstep',
        animated: true,
        style: {
          stroke: '#2196F3',
          strokeWidth: 2,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
        },
      });
    }

    // Update position for next node
    nodePosition.x += 250;
    if (nodePosition.x > 1000) {
      nodePosition.x = 100;
      nodePosition.y += 200;
    }
  });

  return { nodes, edges };
};
