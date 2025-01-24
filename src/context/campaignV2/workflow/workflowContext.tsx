import React, { createContext, useState, ReactNode, useEffect, useCallback } from 'react'
import {
  postWorkflow,
  WorkflowPayload,
  WorkflowNode,
  NodeType
} from 'src/services/campaignV2/workflow/workflow.service'
import {
  translateToWorkflowFormat,
  translateFromWorkflowFormat
} from '../../../services/campaignV2/workflow/treeTranslator'
import { Node, Edge } from 'reactflow'

interface WorkflowContextProps {
  workflow: WorkflowPayload | null
  setWorkflow: (workflow: WorkflowPayload) => void
  loading: boolean
  error: string | null
  // ReactFlow state management
  flowNodes: Node[]
  flowEdges: Edge[]
  setFlowNodes: React.Dispatch<React.SetStateAction<Node[]>>
  setFlowEdges: React.Dispatch<React.SetStateAction<Edge[]>>
  updateFlowState: (nodes: Node[], edges: Edge[]) => void
}

const defaultWorkflow: WorkflowPayload = {
  startNodeId: '',
  nodes: []
}

export const WorkflowContext = createContext<WorkflowContextProps | undefined>(undefined)

interface WorkflowProviderProps {
  children: ReactNode
}

export const WorkflowProvider: React.FC<WorkflowProviderProps> = ({ children }) => {
  const [workflow, setWorkflow] = useState<WorkflowPayload | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [flowNodes, setFlowNodes] = useState<Node[]>([])
  const [flowEdges, setFlowEdges] = useState<Edge[]>([])

  // Load from localStorage on mount
  useEffect(() => {
    const savedWorkflow = localStorage.getItem('workflowData')
    if (savedWorkflow) {
      try {
        const parsedWorkflow = JSON.parse(savedWorkflow) as WorkflowPayload
        setWorkflow(parsedWorkflow)

        // Convert workflow to ReactFlow format
        const { nodes, edges } = translateFromWorkflowFormat(parsedWorkflow)
        setFlowNodes(nodes)
        setFlowEdges(edges)
      } catch (err) {
        console.error('Error loading workflow from localStorage:', err)
        setError('Failed to load saved workflow')
      }
    }
  }, [])

  // Save to localStorage whenever workflow changes through explicit updates
  const updateWorkflow = useCallback((newWorkflow: WorkflowPayload) => {
    setWorkflow(newWorkflow)
    localStorage.setItem('workflowData', JSON.stringify(newWorkflow))
  }, [])

  // Update workflow whenever nodes or edges change
  useEffect(() => {
    if (flowNodes.length > 0 || flowEdges.length > 0) {
      const translatedWorkflow = translateToWorkflowFormat(flowNodes, flowEdges)
      if (translatedWorkflow) {
        setWorkflow(translatedWorkflow)
      }
    }
    // console.log('workflow updated in the context', workflow)
  }, [flowNodes, flowEdges])

  // Add method to update both nodes and edges at once
  const updateFlowState = useCallback((nodes: Node[], edges: Edge[]) => {
    setFlowNodes(nodes)
    setFlowEdges(edges)
  }, [])

  const value = {
    workflow,
    setWorkflow: updateWorkflow, // Use the new updateWorkflow function
    loading,
    error,
    flowNodes,
    flowEdges,
    setFlowNodes,
    setFlowEdges,
    updateFlowState
  }

  return <WorkflowContext.Provider value={value}>{children}</WorkflowContext.Provider>
}

// Custom hook for using the workflow context
export const useWorkflow = () => {
  const context = React.useContext(WorkflowContext)
  if (context === undefined) {
    throw new Error('useWorkflow must be used within a WorkflowProvider')
  }
  return context
}
