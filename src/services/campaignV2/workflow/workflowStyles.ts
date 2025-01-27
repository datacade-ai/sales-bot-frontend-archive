import { CSSProperties } from 'react'

export const workflowStyles: Record<string, CSSProperties> = {
  // Base styles for the flow container
  flowContainer: {
    width: '100%',
    height: 'calc(100vh - 64px)',
    display: 'flex'
  },

  // Sidebar styles
  sidebar: {
    width: '280px',
    backgroundColor: '#ffffff',
    borderRight: '1px solid #e2e8f0',
    height: '100%',
    overflow: 'auto',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '24px'
  },

  sidebarTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: '4px'
  },

  // Search box styles
  searchContainer: {
    position: 'relative' as const
  },

  searchIcon: {
    position: 'absolute' as const,
    left: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#94a3b8'
  },

  searchInput: {
    width: '100%',
    padding: '10px 12px 10px 36px',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    backgroundColor: '#f8fafc',
    fontSize: '14px',
    color: '#1e293b',
    outline: 'none',
    transition: 'all 0.2s'
  },

  // Category styles
  categoryContainer: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '24px'
  },

  categoryTitle: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
    marginBottom: '12px',
    paddingBottom: '8px',
    borderBottom: '1px solid #f1f5f9'
  },

  nodeButtonsContainer: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px'
  },

  // Node button styles
  nodeButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    width: '100%',
    padding: '12px',
    textAlign: 'left' as const,
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },

  nodeIconContainer: {
    width: '32px',
    height: '32px',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },

  nodeContent: {
    flex: 1
  },

  nodeTitle: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#1e293b',
    marginBottom: '2px'
  },

  nodeDescription: {
    fontSize: '12px',
    color: '#64748b'
  },

  // Flow canvas styles
  flowCanvas: {
    flex: 1,
    height: '100%',
    position: 'relative' as const
  },

  // Toolbar styles
  toolbar: {
    position: 'absolute' as const,
    top: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'white',
    borderRadius: '8px',
    padding: '8px',
    display: 'flex',
    gap: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    zIndex: 1000
  },

  toolbarButton: {
    padding: '8px',
    borderRadius: '4px',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },

  saveButton: {
    padding: '8px 16px',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    transition: 'all 0.2s'
  }
}

// Export React Flow styles separately as a string
export const reactFlowStyles = `
    .react-flow__node {
      transition: all 0.2s;
    }
  
    .react-flow__node:hover {
      transform: translateY(-2px);
    }
  
    .react-flow__handle {
      width: 8px;
      height: 8px;
      background-color: #94a3b8;
      border: 2px solid white;
      transition: all 0.2s;
    }
  
    .react-flow__handle:hover {
      width: 10px;
      height: 10px;
      background-color: #3b82f6;
      box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.4);
    }
  
    .react-flow__edge {
      transition: stroke 0.3s, stroke-width 0.3s;
    }
  
    .react-flow__edge:hover {
      stroke: #3b82f6;
      stroke-width: 3;
    }
  
    .react-flow__edge.selected {
      stroke: #3b82f6;
      stroke-width: 3;
    }
  
    .react-flow__selection {
      background: rgba(59, 130, 246, 0.08);
      border: 2px solid #3b82f6;
      border-radius: 6px;
      box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
    }
  `

// Node-specific styles
export const nodeStyles: Record<string, CSSProperties> = {
  container: {
    background: 'white',
    border: '2px solid',
    borderRadius: '8px',
    padding: '12px 20px',
    minWidth: '220px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
  },

  handle: {
    width: '12px',
    height: '12px',
    border: '2px solid white'
  },

  content: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },

  icon: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },

  textContainer: {
    flex: 1
  },

  title: {
    fontWeight: '600',
    color: '#1a202c',
    fontSize: '14px',
    marginBottom: '4px'
  },

  description: {
    color: '#4a5568',
    fontSize: '12px',
    marginBottom: '8px'
  }
}
