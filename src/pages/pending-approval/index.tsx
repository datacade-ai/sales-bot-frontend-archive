import React from 'react'
import { PendingApprovalProvider } from 'src/context/PendingApproval/PendingApprovalContext'
import PendingApprovalList from './components/pendingApprovalList'

const PendingApprovals = () => {
  return (
    <PendingApprovalProvider>
      <PendingApprovalList />
    </PendingApprovalProvider>
  )
}

export default PendingApprovals
