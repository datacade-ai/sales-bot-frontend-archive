import { useState, useCallback, useMemo, useEffect, useContext } from 'react'
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  Connection,
  addEdge,
  NodeChange,
  EdgeChange,
  applyNodeChanges,
  applyEdgeChanges,
  MarkerType,
  Handle,
  Position,
  MiniMap,
  EdgeMouseHandler,
  Panel,
  SelectionMode
} from 'reactflow'
import 'reactflow/dist/style.css'
import {
  MousePointer,
  Move,
  HelpCircle,
  X,
  // Add any other icons you need for node types
  Search,
  Mail,
  LinkedinIcon,
  Users,
  FileSearch,
  MessageCircle,
  ThumbsUp,
  GitBranch,
  Trash2,
  Clock,
  UserPlus
} from 'lucide-react'
import { validateConnection, countMessagesInPath } from '../../../../services/campaignV2/workflow/nodeRules'
import { Alert, Switch } from '@mui/material'
import { translateToWorkflowFormat, isValidWorkflow } from '../../../../services/campaignV2/workflow/treeTranslator'
import { postWorkflow, ContentType } from '../../../../services/campaignV2/workflow/workflow.service'
import { v4 as uuidv4 } from 'uuid'
import { useWorkflow, WorkflowContext } from 'src/context/campaignV2/workflow/workflowContext'
import { workflowStyles, nodeStyles, reactFlowStyles } from 'src/services/campaignV2/workflow/workflowStyles'
// import toast, { Toast } from 'react-hot-toast'
import { toast } from 'react-toastify'
// Define our own SelectionMode type
type CustomSelectionMode = 'inactive' | 'active'

// Add near the top of the file with other type definitions
type TimeUnit = 'minutes' | 'hours' | 'days' | 'weeks';

// Add required CSS
const styles = {
  reactFlow: `
    .react-flow {
      background-color: #f8fafc;
    }
    .react-flow__node {
      border-radius: 6px;
      padding: 8px;
      min-width: 150px;
    }
    .react-flow__handle {
      width: 8px;
      height: 8px;
      background-color: #555;
      border-radius: 50%;
    }
    .react-flow__handle-top {
      top: -4px;
    }
    .react-flow__handle-bottom {
      bottom: -4px;
    }
    .react-flow__edge-path {
      stroke-width: 2;
    }
    .react-flow__controls {
      box-shadow: 0 0 2px rgba(0,0,0,0.15);
    }
    .grab {
      cursor: url("data:image/svg+xml;utf8,<svg xmlns='https://example.invalid' width='24' height='24' viewBox='0 0 24 24' fill='white' stroke='black' stroke-width='1.5'><path d='M9 11V7c0-1.1.9-2 2-2h2c1.1 0 2 .9 2 2v4m-6 0v4c0 1.1.9 2 2 2h2c1.1 0 2-.9 2-2v-4m-6 0h6'/></svg>") 12 12, grab !important;
    }
    .grabbing {
      cursor: url("data:image/svg+xml;utf8,<svg xmlns='https://example.invalid' width='24' height='24' viewBox='0 0 24 24' fill='white' stroke='black' stroke-width='1.5'><path d='M9 11V7c0-1.1.9-2 2-2h2c1.1 0 2 .9 2 2v4m-6 0v4c0 1.1.9 2 2 2h2c1.1 0 2-.9 2-2v-4m-6 0h6'/></svg>") 12 12, grabbing !important;
    }
    .pointer {
      cursor: url("data:image/svg+xml;utf8,<svg xmlns='https://example.invalid' width='24' height='24' viewBox='0 0 24 24' fill='white' stroke='black' stroke-width='1.5'><path d='M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z'/></svg>") 0 0, pointer !important;
    }
    .default {
      cursor: url("data:image/svg+xml;utf8,<svg xmlns='https://example.invalid' width='24' height='24' viewBox='0 0 24 24' fill='white' stroke='black' stroke-width='1.5'><path d='M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z'/></svg>") 0 0, default !important;
    }
    .react-flow__pane {
      cursor: inherit !important;
    }
    .react-flow__edge {
      cursor: pointer;
    }
    .react-flow__edge:hover {
      stroke-width: 3;
    }
    .react-flow__edge.selected {
      stroke: #1a192b;
      stroke-width: 3;
    }
    .react-flow__edge-path:hover {
      stroke-width: 3;
    }
  `
}

// Add style tag to document
if (typeof document !== 'undefined') {
  const styleTag = document.createElement('style')
  styleTag.innerHTML = styles.reactFlow
  document.head.appendChild(styleTag)
}

// Add a new interface for LinkedIn Connect data
interface LinkedInConnectData {
  label: string
  description: string
  color: string
  icon: React.ReactNode
  connectionMessage: string
  onMessageChange: (message: string) => void
}

// Add a WaitTimeSelector component
const WaitTimeSelector = ({
  value,
  onChange,
  color
}: {
  value: number
  onChange: (value: number) => void
  color: string
}) => {
  const [isOpen, setIsOpen] = useState(false)

  const timeOptions: Array<{ label: string; value: number; unit: TimeUnit }> = [
    { label: '1 min', value: 1, unit: 'minutes' },
    { label: '2 min', value: 2, unit: 'minutes' },
    { label: '15 min', value: 15, unit: 'minutes' },
    { label: '1 hour', value: 60, unit: 'minutes' },
    { label: '3 hours', value: 180, unit: 'minutes' },
    { label: '6 hours', value: 360, unit: 'minutes' },
    { label: '12 hours', value: 720, unit: 'minutes' },
    { label: '1 day', value: 1440, unit: 'minutes' },
    { label: '3 days', value: 4320, unit: 'minutes' },
    { label: '5 days', value: 7200, unit: 'minutes' },
    { label: '1 week', value: 10080, unit: 'minutes' }
  ]

  const formatWaitTime = (minutes: number): string => {
    if (minutes < 60) return `${minutes}m`
    if (minutes === 60) return '1h'
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h`
    return `${Math.floor(minutes / 1440)}d`
  }

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          padding: '4px 8px',
          fontSize: '11px',
          color: '#64748b',
          background: 'transparent',
          border: `1px solid ${color}20`,
          borderRadius: '4px',
          cursor: 'pointer',
          transition: 'all 0.2s'
        }}
        onMouseEnter={e => {
          e.currentTarget.style.backgroundColor = `${color}10`
        }}
        onMouseLeave={e => {
          e.currentTarget.style.backgroundColor = 'transparent'
        }}
      >
        <Clock size={12} color={color} />
        Wait {formatWaitTime(value)}
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: '0',
            marginTop: '4px',
            background: 'white',
            borderRadius: '4px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            zIndex: 1000,
            width: '120px'
          }}
        >
          {timeOptions.map(option => (
            <button
              key={option.value}
              onClick={() => {
                onChange(option.value)
                setIsOpen(false)
              }}
              style={{
                width: '100%',
                padding: '6px 12px',
                textAlign: 'left',
                border: 'none',
                background: value === option.value ? `${color}10` : 'white',
                color: value === option.value ? color : '#64748b',
                fontSize: '12px',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = `${color}10`
              }}
              onMouseLeave={e => {
                if (value !== option.value) {
                  e.currentTarget.style.backgroundColor = 'white'
                }
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// Add DelayTimeSelector component
const DelayTimeSelector = ({
  value,
  onChange,
  color
}: {
  value: number
  onChange: (value: number) => void
  color: string
}) => {
  const timeOptions = [
    { label: '1 minute', value: 1 },
    { label: '2 minutes', value: 2 },
    { label: '1 hour', value: 60 },
    { label: '3 hours', value: 180 },
    { label: '6 hours', value: 360 },
    { label: '12 hours', value: 720 },
    { label: '1 day', value: 1440 },
    { label: '3 days', value: 4320 },
    { label: '5 days', value: 7200 },
    { label: '1 week', value: 10080 }
  ]

  return (
    <select
      value={value}
      onChange={e => onChange(Number(e.target.value))}
      style={{
        width: '100%',
        padding: '8px 12px',
        marginTop: '8px',
        borderRadius: '6px',
        border: `1px solid ${color}30`,
        backgroundColor: `${color}10`,
        color: color,
        fontSize: '13px',
        cursor: 'pointer',
        outline: 'none',
        appearance: 'none',
        backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='https://example.invalid' viewBox='0 0 24 24' fill='none' stroke='${color.replace(
          '#',
          '%23'
        )}' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 12px center',
        backgroundSize: '16px'
      }}
    >
      {timeOptions.map(option => (
        <option key={option.value} value={option.value}>
          Delay: {option.label}
        </option>
      ))}
    </select>
  )
}

// Custom Node Component with improved card design
const CustomNode = ({ data, type }: { data: any; type: string }) => {
  const isLinkedInConnect = type === 'linkedInConnect'

  return (
    <div style={{ ...nodeStyles.container, borderColor: data.color }}>
      <Handle
        type='target'
        position={Position.Top}
        style={{
          background: data.color,
          width: '12px',
          height: '12px',
          border: '2px solid white',
          top: '-6px'
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: `${data.color}15`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {data.icon}
        </div>
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontWeight: '600',
              color: '#1a202c',
              fontSize: '14px',
              marginBottom: '4px'
            }}
          >
            {data.label}
          </div>
          <div
            style={{
              color: '#4a5568',
              fontSize: '12px',
              marginBottom: '8px'
            }}
          >
            {data.description}
          </div>

          {/* Add WaitTimeSelector for non-wait nodes */}
          {type !== 'wait' && (
            <WaitTimeSelector value={data.waitTime || 0} onChange={data.onWaitTimeChange} color={data.color} />
          )}

          {/* Add DelayTimeSelector for wait nodes */}
          {type === 'wait' && (
            <DelayTimeSelector value={data.delayTime || 60} onChange={data.onDelayTimeChange} color={data.color} />
          )}
        </div>
      </div>

      {isLinkedInConnect ? (
        <>
          <Handle
            type='source'
            position={Position.Bottom}
            id='true'
            style={{
              left: '30%',
              background: '#10b981', // Success color (green)
              width: '12px',
              height: '12px',
              border: '2px solid white',
              bottom: '-6px'
            }}
          />
          <Handle
            type='source'
            position={Position.Bottom}
            id='false'
            style={{
              left: '70%',
              background: '#ef4444', // Failure color (red)
              width: '12px',
              height: '12px',
              border: '2px solid white',
              bottom: '-6px'
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: '-24px',
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'space-around',
              fontSize: '10px',
              color: '#64748b'
            }}
          >
            <span style={{ marginLeft: '25%' }}>Success</span>
            <span style={{ marginRight: '25%' }}>Failure</span>
          </div>
        </>
      ) : (
        <Handle
          type='source'
          position={Position.Bottom}
          style={{
            background: data.color,
            width: '12px',
            height: '12px',
            border: '2px solid white',
            bottom: '-6px'
          }}
        />
      )}
    </div>
  )
}

// Add a custom Research Node component
const ResearchNode = ({ data }: { data: any }) => {
  return (
    <div
      style={{
        background: 'white',
        border: `2px solid ${data.color}`,
        borderRadius: '8px',
        padding: '12px 20px',
        minWidth: '220px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
      }}
    >
      <Handle
        type='target'
        position={Position.Top}
        style={{
          background: data.color,
          width: '12px',
          height: '12px',
          border: '2px solid white',
          top: '-6px'
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: `${data.color}15`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {data.icon}
        </div>
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontWeight: '600',
              color: '#1a202c',
              fontSize: '14px',
              marginBottom: '4px'
            }}
          >
            {data.label}
          </div>
          <div
            style={{
              color: '#718096',
              fontSize: '12px',
              marginBottom: '8px'
            }}
          >
            {data.description}
          </div>
          <div
            style={{
              display: 'flex',
              gap: '4px',
              marginTop: '8px'
            }}
          >
            {[1, 2, 3].map(level => (
              <button
                key={level}
                onClick={() => data.onLevelChange(level)}
                style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  border: '1px solid',
                  borderColor: data.researchLevel === level ? data.color : '#e2e8f0',
                  background: data.researchLevel === level ? `${data.color}15` : 'white',
                  color: data.researchLevel === level ? data.color : '#718096',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                Level {level}
              </button>
            ))}
          </div>
          <div
            style={{
              fontSize: '11px',
              color: '#718096',
              marginTop: '4px'
            }}
          >
            {data.researchLevel === 1 && 'Basic: Name, Company, Position'}
            {data.researchLevel === 2 && 'Medium: + Recent Activity, Mutual Connections'}
            {data.researchLevel === 3 && 'Deep: + Interests, Posts, Engagement History'}
          </div>
        </div>
      </div>

      <Handle
        type='source'
        position={Position.Bottom}
        style={{
          background: data.color,
          width: '12px',
          height: '12px',
          border: '2px solid white',
          bottom: '-6px'
        }}
      />
    </div>
  )
}

// Add a custom Email Node component
const EmailNode = ({ data }: { data: any }) => {
  // Calculate if this is a follow-up email and which number
  const isFollowUp = data.incomingNodes?.some((node: any) => node.type === 'writeEmail')
  const followUpNumber = isFollowUp ? data.followUpNumber || 1 : null

  return (
    <div
      style={{
        background: 'white',
        border: `2px solid ${data.color}`,
        borderRadius: '8px',
        padding: '12px 20px',
        minWidth: '220px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
      }}
    >
      <Handle
        type='target'
        position={Position.Top}
        style={{
          background: data.color,
          width: '12px',
          height: '12px',
          border: '2px solid white',
          top: '-6px'
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: `${data.color}15`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {data.icon}
        </div>
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontWeight: '600',
              color: '#1a202c',
              fontSize: '14px',
              marginBottom: '4px'
            }}
          >
            {isFollowUp ? `Send Follow-up ` : data.label}
          </div>
          <div
            style={{
              color: '#718096',
              fontSize: '12px',
              marginBottom: '8px'
            }}
          >
            {data.description}
          </div>
        </div>
      </div>

      <Handle
        type='source'
        position={Position.Bottom}
        style={{
          background: data.color,
          width: '12px',
          height: '12px',
          border: '2px solid white',
          bottom: '-6px'
        }}
      />
    </div>
  )
}

// Add this near other node type definitions
const WaitNode = ({ data }: { data: any }) => {
  return (
    <div
      style={{
        background: 'white',
        border: `2px solid ${data.color}`,
        borderRadius: '8px',
        padding: '12px 20px',
        minWidth: '220px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
      }}
    >
      <Handle
        type='target'
        position={Position.Top}
        style={{
          background: data.color,
          width: '12px',
          height: '12px',
          border: '2px solid white',
          top: '-6px'
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: `${data.color}15`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {data.icon}
        </div>
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontWeight: '600',
              color: '#1a202c',
              fontSize: '14px',
              marginBottom: '4px'
            }}
          >
            {data.label}
          </div>
          <div
            style={{
              color: '#718096',
              fontSize: '12px',
              marginBottom: '8px'
            }}
          >
            {data.description}
          </div>

          <select
            value={data.delayTime || 60}
            onChange={e => data.onDelayTimeChange(Number(e.target.value))}
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: '6px',
              border: `1px solid ${data.color}30`,
              backgroundColor: `${data.color}10`,
              color: data.color,
              fontSize: '13px',
              cursor: 'pointer',
              outline: 'none',
              appearance: 'none',
              backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='https://example.invalid' viewBox='0 0 24 24' fill='none' stroke='${data.color.replace(
                '#',
                '%23'
              )}' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 12px center',
              backgroundSize: '16px'
            }}
          >
            <option value={60}>1 hour</option>
            <option value={180}>3 hours</option>
            <option value={360}>6 hours</option>
            <option value={720}>12 hours</option>
            <option value={1440}>1 day</option>
            <option value={2880}>2 days</option>
            <option value={4320}>3 days</option>
            <option value={10080}>1 week</option>
          </select>
        </div>
      </div>

      <Handle
        type='source'
        position={Position.Bottom}
        style={{
          background: data.color,
          width: '12px',
          height: '12px',
          border: '2px solid white',
          bottom: '-6px'
        }}
      />
    </div>
  )
}

// Updated NODE_TYPES without verifyEmails
export const NODE_TYPES = {
  writeEmail: {
    label: 'Send Email',
    description: 'Send an email to the prospect',
    color: '#10b981',
    icon: <Mail size={20} color='#10b981' />,
    contentType: ContentType.EMAIL
  },
  linkedInConnect: {
    label: 'LinkedIn Connect',
    description: 'Send connection request',
    color: '#0077B5',
    icon: <LinkedinIcon size={20} color='#0077B5' />,
    contentType: ContentType.LINKEDIN_CONNECTION_MESSAGE
  },
  linkedInMessage: {
    label: 'LinkedIn Message',
    description: 'Send LinkedIn message',
    color: '#0077B5',
    icon: <MessageCircle size={20} color='#0077B5' />,
    contentType: ContentType.LINKEDIN_MESSAGE
  },
  wait: {
    label: 'Time Delay',
    description: 'Add delay between actions',
    color: '#f59e0b',
    icon: <Clock size={20} color='#f59e0b' />,
    contentType: null // Add this to match the type, even though wait nodes don't need a content type
  }
} as const

// First, define a type for the node types
type WorkflowNodeType = keyof typeof NODE_TYPES

// Update the CATEGORIES constant with proper typing
const CATEGORIES: {
  [key: string]: {
    label: string
    nodes: readonly WorkflowNodeType[]
  }
} = {
  actions: {
    label: 'Actions',
    nodes: ['writeEmail', 'linkedInConnect', 'linkedInMessage']
  },
  flow: {
    label: 'Flow Control',
    nodes: ['wait']
  }
} as const

// Update the styles for edges
const edgeStyles = {
  stroke: '#2196F3',
  strokeWidth: 2,
  animated: true
}

const initialNodes: Node[] = [
  // You can define your initial nodes here without ifElse
]

// Add cursor types
type CursorType = 'default' | 'grab' | 'grabbing' | 'pointer'

// Update the type definition to remove linkedInInmail
type NodeType = 'writeEmail' | 'linkedInConnect' | 'linkedInMessage' | 'wait'

interface WorkflowBuilderProps {
  workflow: any
  onChange: (workflow: any) => void
}

const WorkflowBuilder: React.FC<WorkflowBuilderProps> = ({ workflow, onChange }) => {
  const { flowNodes, flowEdges, setWorkflow, updateFlowState } = useWorkflow();
  const [nodes, setNodes] = useState<Node[]>(flowNodes);
  const [edges, setEdges] = useState<Edge[]>(flowEdges);
  const [researchLevels, setResearchLevels] = useState<{ [key: string]: number }>({})
  const [emailStyles, setEmailStyles] = useState<{ [key: string]: string }>({})
  const [conditions, setConditions] = useState<{ [key: string]: string }>({})
  const [cursor, setCursor] = useState<CursorType>('default')
  const [isDragging, setIsDragging] = useState(false)
  const [isPanMode, setIsPanMode] = useState(false)
  const [showTutorial, setShowTutorial] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [contextMenu, setContextMenu] = useState<{
    x: number
    y: number
    nodeId: string
  } | null>(null)
  const [selectedNodes, setSelectedNodes] = useState<string[]>([])
  const [selectionMode, setSelectionMode] = useState<CustomSelectionMode>('inactive')
  const [connectionMessages, setConnectionMessages] = useState<{ [key: string]: string }>({})
  const [includeMessages, setIncludeMessages] = useState<{ [key: string]: boolean }>({})

  const nodeTypes = useMemo(
    () => ({
      findLeads: CustomNode,
      uploadLeads: CustomNode,
      writeEmail: EmailNode,
      linkedInConnect: CustomNode,
      linkedInMessage: CustomNode,
      research: ResearchNode,
      wait: WaitNode
    }),
    []
  )

  // Add useEffect to sync with context state
  useEffect(() => {
    if (flowNodes.length > 0 || flowEdges.length > 0) {
      setNodes(flowNodes);
      setEdges(flowEdges);
    }
  }, [flowNodes, flowEdges]);

  // Update the onNodesChange handler
  const onNodesChange = useCallback((changes: NodeChange[]) => {
    const updatedNodes = applyNodeChanges(changes, nodes);
    setNodes(updatedNodes);
    updateFlowState(updatedNodes, edges);
  }, [nodes, edges, updateFlowState]);

  // Update the onEdgesChange handler
  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    const updatedEdges = applyEdgeChanges(changes, edges);
    setEdges(updatedEdges);
    updateFlowState(nodes, updatedEdges);
  }, [nodes, edges, updateFlowState]);

  // Helper function to calculate follow-up number
  const calculateFollowUpNumber = (nodeId: string, nodes: Node[], edges: Edge[]): number => {
    // Find the first email node in the chain (node with no incoming email nodes)
    const findFirstEmailNode = (currentId: string, visited = new Set<string>()): string => {
      if (visited.has(currentId)) return currentId
      visited.add(currentId)

      const incomingEdge = edges.find(edge => edge.target === currentId)
      if (!incomingEdge?.source) return currentId

      const sourceNode = nodes.find(node => node.id === incomingEdge.source)
      if (sourceNode?.type !== 'writeEmail') return currentId

      return findFirstEmailNode(incomingEdge.source, visited)
    }

    // Find the first node
    const firstNodeId = findFirstEmailNode(nodeId)

    // Count forward from the first node to our target node
    let count = 1
    let currentId = firstNodeId

    while (currentId !== nodeId) {
      const outgoingEdge = edges.find(
        edge => edge.source === currentId && nodes.find(n => n.id === edge.target)?.type === 'writeEmail'
      )

      if (!outgoingEdge?.target) break
      count++
      currentId = outgoingEdge.target
    }

    return count
  }

  // Add helper function to determine content type
  const determineContentType = (node: Node, nodes: Node[], edges: Edge[]): ContentType => {
    const nodeType = node.type as string;
    
    // If it's not a message node, return the default content type
    if (nodeType === 'wait') return node.data.contentType;
    
    // Find all nodes of the same type that come before this node in any path
    const findPreviousNodesOfSameType = (currentNode: Node, visited = new Set<string>()): Node[] => {
      if (visited.has(currentNode.id)) return [];
      visited.add(currentNode.id);
      
      const incomingEdges = edges.filter(edge => edge.target === currentNode.id);
      const previousNodes: Node[] = [];
      
      for (const edge of incomingEdges) {
        const sourceNode = nodes.find(n => n.id === edge.source);
        if (sourceNode) {
          if (sourceNode.type === currentNode.type) {
            previousNodes.push(sourceNode);
          }
          previousNodes.push(...findPreviousNodesOfSameType(sourceNode, visited));
        }
      }
      
      return previousNodes;
    };

    const previousNodes = findPreviousNodesOfSameType(node);
    
    // Determine content type based on node type and position in sequence
    switch (nodeType) {
      case 'writeEmail':
        return previousNodes.length > 0 ? ContentType.FOLLOWUP : ContentType.EMAIL;
      case 'linkedInMessage':
        return previousNodes.length > 0 ? ContentType.LINKEDIN_FOLLOWUP : ContentType.LINKEDIN_MESSAGE;
      case 'linkedInConnect':
        return ContentType.LINKEDIN_CONNECTION_MESSAGE;
      default:
        return node.data.contentType;
    }
  };

  // Update the onConnect callback to handle content type changes
  const onConnect = useCallback(
    (connection: Connection) => {
      const validation = validateConnection(
        {
          source: connection.source || '',
          target: connection.target || '',
          sourceHandle: connection.sourceHandle
        },
        nodes,
        edges
      )

      if (!validation.isValid) {
        alert(validation.message)
        return
      }

      // Ensure source and target are strings (not null)
      if (!connection.source || !connection.target) {
        return;
      }

      const newEdge: Edge = {
        id: `e${connection.source}-${connection.target}`,
        source: connection.source,
        target: connection.target,
        sourceHandle: connection.sourceHandle || null,
        targetHandle: connection.targetHandle || null,
        type: 'smoothstep',
        animated: true,
        style: edgeStyles,
        markerEnd: { type: MarkerType.ArrowClosed }
      };

      setNodes(nds => {
        const updatedNodes = nds.map(node => {
          const contentType = determineContentType(node, nds, [...edges, newEdge]);
          return {
            ...node,
            data: {
              ...node.data,
              contentType
            }
          };
        });
        return updatedNodes;
      });

      setEdges(eds => addEdge(newEdge, eds));
    },
    [nodes, edges]
  )

  // Add edge context menu handler
  const onEdgeContextMenu = useCallback((event: React.MouseEvent, edge: Edge) => {
    event.preventDefault()
    // Remove the edge immediately on right click
    setEdges(eds => eds.filter(e => e.id !== edge.id))
  }, [])

  // Define selection modes as constants
  const SELECTION_MODE = {
    NONE: 0,
    DEFAULT: 1
  } as const

  // Update node context menu handler
  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault()
      event.stopPropagation()

      const currentSelection = selectedNodes.includes(node.id) ? selectedNodes : [node.id]
      console.log('Context menu selection:', currentSelection) // Debug log

      setContextMenu({
        x: event.clientX,
        y: event.clientY,
        nodeId: node.id
      })

      // Only update selection if the node isn't already selected
      if (!selectedNodes.includes(node.id)) {
        setSelectedNodes([node.id])
      }
    },
    [selectedNodes]
  )

  // Add pane context menu handler to clear context menu
  const onPaneContextMenu = useCallback((event: React.MouseEvent) => {
    event.preventDefault()
    setContextMenu(null)
  }, [])

  // Update delete handler to be more robust
  const handleDeleteNodes = useCallback((nodeIds: string[]) => {
    console.log('Deleting nodes:', nodeIds) // Debug log

    if (!nodeIds.length) return

    setNodes(prevNodes => {
      const remainingNodes = prevNodes.filter(node => !nodeIds.includes(node.id))
      console.log('Remaining nodes:', remainingNodes) // Debug log
      return remainingNodes
    })

    setEdges(prevEdges => {
      const remainingEdges = prevEdges.filter(edge => !nodeIds.includes(edge.source) && !nodeIds.includes(edge.target))
      return remainingEdges
    })

    setSelectedNodes([])
    setContextMenu(null)
  }, [])

  // Add keyboard delete handler
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.key === 'Delete' || event.key === 'Backspace') && selectedNodes.length > 0) {
        handleDeleteNodes(selectedNodes)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedNodes, handleDeleteNodes])

  // Simplify the onNodeClick handler
  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNodes([node.id])
  }, [])

  // Add handler for research level change
  const handleResearchLevelChange = useCallback((nodeId: string, level: number) => {
    setResearchLevels(prev => ({
      ...prev,
      [nodeId]: level
    }))
  }, [])

  // Update the nodes to include the necessary handlers
  const nodesWithSelection = useMemo(() => {
    return nodes.map(node => ({
      ...node,
      selected: selectedNodes.includes(node.id),
      data: {
        ...node.data,
        // Add handlers based on node type
        onLevelChange:
          node.type === 'research' ? (level: number) => handleResearchLevelChange(node.id, level) : undefined,
        researchLevel: researchLevels[node.id] || 1
      },
      style: {
        ...node.style,
        border: selectedNodes.includes(node.id) ? '2px solid #3b82f6' : undefined,
        boxShadow: selectedNodes.includes(node.id) ? '0 0 0 4px rgba(59, 130, 246, 0.1)' : undefined
      }
    }))
  }, [nodes, selectedNodes, researchLevels, handleResearchLevelChange])

  // Add handler to close context menu when clicking outside
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (contextMenu && !(e.target as Element).closest('.context-menu')) {
        setContextMenu(null)
      }
    }

    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [contextMenu])

  // Update the selection change handler
  const onSelectionChange = useCallback((params: { nodes: Node[]; edges: Edge[] }) => {
    const selectedIds = params.nodes.map(node => node.id)
    setSelectedNodes(selectedIds) // Always update selection state
    console.log('Selected nodes:', selectedIds) // Debug log
  }, [])

  // Update the pane click handler
  const onPaneClick = useCallback((event: React.MouseEvent) => {
    if (event.target === event.currentTarget) {
      setSelectedNodes([])
      setContextMenu(null)
    }
  }, [])

  // Update the message change handler to update both state and node data
  const handleConnectionMessageChange = useCallback((nodeId: string, message: string) => {
    setConnectionMessages(prev => ({
      ...prev,
      [nodeId]: message
    }))

    // Also update the node's data directly
    setNodes(nds =>
      nds.map(node => {
        if (node.id === nodeId) {
          return {
            ...node,
            data: {
              ...node.data,
              connectionMessage: message
            }
          }
        }
        return node
      })
    )
  }, [])

  // Update toggle handler
  const handleToggleChange = useCallback((nodeId: string, checked: boolean) => {
    setIncludeMessages(prev => ({
      ...prev,
      [nodeId]: checked
    }))

    // Update node data
    setNodes(nds =>
      nds.map(node => {
        if (node.id === nodeId) {
          return {
            ...node,
            data: {
              ...node.data,
              includeMessage: checked
            }
          }
        }
        return node
      })
    )
  }, [])

  // Update node creation to include content type
  const onDrop = useCallback((event: DragEvent) => {
    const type = event.dataTransfer?.getData('application/reactflow')
    if (type) {
      const nodeId = uuidv4()
      const newNode = {
        id: nodeId,
        type,
        position: { x: event.clientX, y: event.clientY },
        data: {
          ...NODE_TYPES[type as NodeType],
          type,
          contentType: NODE_TYPES[type as NodeType].contentType,
          incomingNodes: [],
          waitTime: 0,
          onWaitTimeChange: (minutes: number) => {
            setNodes(nds =>
              nds.map(node => (node.id === nodeId ? { ...node, data: { ...node.data, waitTime: minutes } } : node))
            )
          }
        }
      }
      
      // Update content types for all nodes after adding new node
      setNodes(nds => {
        const updatedNodes = [...nds, newNode].map(node => ({
          ...node,
          data: {
            ...node.data,
            contentType: determineContentType(node, [...nds, newNode], edges)
          }
        }));
        return updatedNodes;
      });
    }
  }, [edges])

  // Update the handleSaveWorkflow function
  const handleSaveWorkflow = async () => {
    if (!isValidWorkflow(nodes, edges)) {
      console.error('Invalid workflow configuration')
      return
    }

    const workflowPayload = translateToWorkflowFormat(nodes, edges)
    if (workflowPayload) {
      try {
        // Store the payload in context before making the API call
        setWorkflow(workflowPayload)

        // Make the API call
        const response = await postWorkflow(workflowPayload)
        onChange?.(workflowPayload)
        
        // Assuming the API returns a successful status code in the 200 range
        toast.success('Workflow saved successfully', {
          position: 'bottom-center',
          style: {
            background: '#F0FDF4', // Light green background
            color: '#166534',      // Dark green text
            border: '1px solid #22C55E', // Green border
            borderRadius: '6px',
            padding: '16px',
            boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
            fontSize: '14px',
            fontWeight: '500'
          }
        })
        
      } catch (error) {
        console.error('Failed to save workflow:', error)
        toast.error('Failed to save workflow', {
          position: 'bottom-center',
          style: {
            background: '#FEF2F2', // Light red background
            color: '#991B1B',      // Dark red text
            border: '1px solid #EF4444', // Red border
            borderRadius: '6px',
            padding: '16px',
            boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
            fontSize: '14px',
            fontWeight: '500'
          }
        })
      }
    }
  }

  // Add useEffect to check message counts whenever nodes or edges change
  // useEffect(() => {
  //   if (nodes.length === 0) return; // Skip if no nodes

  //   const messageCounts = countMessagesInPath(nodes, edges);
  //   const maxMessages = Math.max(...messageCounts);
    
  //   console.log('Current message counts:', messageCounts); // Debug log
  //   console.log('Max messages:', maxMessages); // Debug log
    
  //   if (maxMessages >= 4) {
  //     toast.warning('Warning: One or more paths contain 4 or more messages. We do not recommend sending this many messages to a lead.', {
  //       // duration: 5000,
  //       position: 'bottom-center',
  //       // icon: '⚠️',
  //       style: {
  //         background: '#FEF3C7',
  //         color: '#92400E',
  //         border: '1px solid #F59E0B'
  //       }
  //     });
  //   }
  // }, [nodes, edges]);

  return (
    <div style={workflowStyles.flowContainer}>
      {/* Tutorial Modal */}
      {showTutorial && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'white',
            padding: '24px',
            borderRadius: '8px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            maxWidth: '400px',
            zIndex: 1000
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '600' }}>How to Use</h3>
            <button
              onClick={() => setShowTutorial(false)}
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: '4px'
              }}
            >
              <X size={20} />
            </button>
          </div>
          <ul style={{ marginTop: '16px', marginBottom: '24px' }}>
            <li>Drag nodes from the sidebar to create your workflow</li>
            <li>Connect nodes by dragging from one handle to another</li>
            <li>Right-click connections to delete them</li>
            <li>Use the toolbar to switch between selection and pan mode</li>
            <li>Press Delete to remove selected nodes</li>
          </ul>
          <button
            onClick={() => setShowTutorial(false)}
            style={{
              padding: '8px 16px',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Got it!
          </button>
        </div>
      )}

      {/* Sidebar */}
      <div style={workflowStyles.sidebar}>
        <h2 style={workflowStyles.sidebarTitle}>Workflow Nodes</h2>

        {/* Search Box */}
        <div style={workflowStyles.searchContainer}>
          <Search size={16} style={workflowStyles.searchIcon} />
          <input
            type='text'
            placeholder='Search nodes...'
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={workflowStyles.searchInput}
            onFocus={e => {
              e.target.style.borderColor = '#94a3b8'
              e.target.style.backgroundColor = '#ffffff'
            }}
            onBlur={e => {
              e.target.style.borderColor = '#e2e8f0'
              e.target.style.backgroundColor = '#f8fafc'
            }}
          />
        </div>

        {/* Categories */}
        <div style={workflowStyles.categoryContainer}>
          {Object.entries(CATEGORIES).map(([categoryKey, category]) => (
            <div key={categoryKey}>
              <h3 style={workflowStyles.categoryTitle}>{category.label}</h3>
              <div style={workflowStyles.nodeButtonsContainer}>
                {category.nodes
                  .filter((nodeType: WorkflowNodeType) =>
                    NODE_TYPES[nodeType].label.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  .map(nodeType => (
                    <button
                      key={nodeType}
                      onClick={() => {
                        const nodeId = uuidv4()
                        const newNode = {
                          id: nodeId,
                          type: nodeType,
                          position: {
                            x: Math.random() * 300 + 100,
                            y: Math.random() * 300 + 100
                          },
                          data: {
                            label: NODE_TYPES[nodeType].label,
                            description: NODE_TYPES[nodeType].description,
                            color: NODE_TYPES[nodeType].color,
                            icon: NODE_TYPES[nodeType].icon,
                            includeMessage: false,
                            waitTime: 0,
                            delayTime: nodeType === 'wait' ? 60 : 0,
                            onWaitTimeChange: (minutes: number) => {
                              setNodes(nds =>
                                nds.map(node =>
                                  node.id === nodeId ? { ...node, data: { ...node.data, waitTime: minutes } } : node
                                )
                              )
                            },
                            onDelayTimeChange: (minutes: number) => {
                              setNodes(nds =>
                                nds.map(node =>
                                  node.id === nodeId ? { ...node, data: { ...node.data, delayTime: minutes } } : node
                                )
                              )
                            },
                            onToggleChange: (checked: boolean) => handleToggleChange(nodeId, checked)
                          }
                        }
                        setNodes(nds => [...nds, newNode])
                        setIncludeMessages(prev => ({
                          ...prev,
                          [nodeId]: false
                        }))
                      }}
                      style={workflowStyles.nodeButton}
                      onMouseEnter={e => {
                        e.currentTarget.style.backgroundColor = '#f8fafc'
                        e.currentTarget.style.borderColor = NODE_TYPES[nodeType].color
                        e.currentTarget.style.transform = 'translateY(-1px)'
                        e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.backgroundColor = '#ffffff'
                        e.currentTarget.style.borderColor = '#e2e8f0'
                        e.currentTarget.style.transform = 'translateY(0)'
                        e.currentTarget.style.boxShadow = 'none'
                      }}
                    >
                      <div style={workflowStyles.nodeIconContainer}>{NODE_TYPES[nodeType].icon}</div>
                      <div style={workflowStyles.nodeContent}>
                        <div style={workflowStyles.nodeTitle}>{NODE_TYPES[nodeType].label}</div>
                        <div style={workflowStyles.nodeDescription}>{NODE_TYPES[nodeType].description}</div>
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <div
          className='context-menu'
          style={{
            position: 'fixed',
            top: contextMenu.y,
            left: contextMenu.x,
            background: 'white',
            borderRadius: '4px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            zIndex: 1000,
            overflow: 'hidden'
          }}
          onClick={e => e.stopPropagation()}
        >
          <button
            onClick={() => handleDeleteNodes(selectedNodes)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              border: 'none',
              background: 'white',
              width: '100%',
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
            onMouseOver={e => {
              e.currentTarget.style.backgroundColor = '#f1f5f9'
            }}
            onMouseOut={e => {
              e.currentTarget.style.backgroundColor = 'white'
            }}
          >
            <Trash2 size={16} color='#ef4444' />
            <span style={{ color: '#ef4444' }}>
              Delete {selectedNodes.length > 1 ? `${selectedNodes.length} Nodes` : 'Node'}
            </span>
          </button>
        </div>
      )}

      {/* Flow Canvas */}
      <div style={workflowStyles.flowCanvas}>
        {/* Floating Toolbar */}
        <div style={workflowStyles.toolbar}>
          <button
            onClick={() => {
              setIsPanMode(false)
              setCursor('default')
              setSelectionMode('active')
            }}
            style={workflowStyles.toolbarButton}
            title='Selection Mode'
          >
            <MousePointer size={20} />
          </button>

          <button
            onClick={() => {
              setIsPanMode(true)
              setCursor('grab')
              setSelectionMode('inactive')
            }}
            style={workflowStyles.toolbarButton}
            title='Pan Mode'
          >
            <Move size={20} />
          </button>

          <button
            onClick={() => setShowTutorial(true)}
            style={workflowStyles.toolbarButton}
            title='Help'
            onMouseOver={e => {
              e.currentTarget.style.backgroundColor = '#f1f5f9'
            }}
            onMouseOut={e => {
              e.currentTarget.style.backgroundColor = 'white'
            }}
          >
            <HelpCircle size={20} />
          </button>

          <button
            onClick={handleSaveWorkflow}
            disabled={!isValidWorkflow(nodes, edges)}
            style={{
              ...workflowStyles.saveButton,
              backgroundColor: isValidWorkflow(nodes, edges) ? '#3b82f6' : '#94a3b8',
              cursor: isValidWorkflow(nodes, edges) ? 'pointer' : 'not-allowed'
            }}
          >
            Save Workflow
          </button>
        </div>

        <ReactFlow
          nodes={nodesWithSelection}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          onNodeContextMenu={onNodeContextMenu}
          onPaneContextMenu={e => {
            e.preventDefault()
            setContextMenu(null)
          }}
          onNodeClick={onNodeClick}
          onClick={onPaneClick}
          selectionMode={selectionMode as unknown as SelectionMode}
          panOnScroll={isPanMode}
          panOnDrag={isPanMode}
          selectionOnDrag={!isPanMode}
          className={`${cursor} selection-mode`}
          defaultViewport={{ x: 0, y: 0, zoom: 1 }}
          minZoom={0.1}
          maxZoom={4}
          preventScrolling={true}
          onSelectionChange={onSelectionChange}
          selectNodesOnDrag={true}
          multiSelectionKeyCode={null}
          selectionKeyCode={null}
          onEdgeContextMenu={onEdgeContextMenu}
        >
          <Background />
          <Controls position='top-right' />
          {/* <MiniMap 
            nodeColor={(n) => {
              return n.data?.color || '#eee';
            }}
            nodeStrokeWidth={2}
            zoomable
            pannable
          /> */}
        </ReactFlow>

        {/* Add tooltip for edge deletion */}
        <div
          style={{
            position: 'absolute',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(0, 0, 0, 0.7)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '4px',
            fontSize: '12px',
            pointerEvents: 'none',
            opacity: edges.length > 0 ? 1 : 0,
            transition: 'opacity 0.2s'
          }}
        >
          Right-click on a connection line to delete it
        </div>

        {/* Add tooltip for node deletion */}
        {/* <div
          style={{
            position: 'absolute',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(0, 0, 0, 0.7)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '4px',
            fontSize: '12px',
            pointerEvents: 'none',
            opacity: nodesWithSelection.length > 0 ? 1 : 0,
            transition: 'opacity 0.2s'
          }}
        >
          Click and drag to select multiple nodes • Hold Shift for additional selection • Right-click to delete
        </div> */}

        {/* Add a debug overlay to show current selection */}
        {selectedNodes.length > 0 && (
          <div
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              background: 'rgba(0, 0, 0, 0.7)',
              color: 'white',
              padding: '8px 12px',
              borderRadius: '4px',
              fontSize: '12px'
            }}
          >
            Selected: {selectedNodes.length} nodes
          </div>
        )}
      </div>

      {/* Add CSS for selection box styling */}
      <style>
        {`
          .selection-mode .react-flow__selection {
            background: rgba(59, 130, 246, 0.08);
            border: 1px solid #3b82f6;
            border-radius: 4px;
          }

          .selection-mode .react-flow__nodesselection-rect {
            background: rgba(59, 130, 246, 0.08);
            border: 1px solid #3b82f6;
            border-radius: 4px;
          }
        `}
      </style>
    </div>
  )
}

export default WorkflowBuilder
