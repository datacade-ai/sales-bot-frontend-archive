import React from 'react'
import { LeadsProvider } from 'src/context/leads/LeadsContext'
import LeadDetailsChild from './leadDetailsChild'

const LeadDetails: React.FC = () => {
  return (
    <LeadsProvider>
      <LeadDetailsChild />
    </LeadsProvider>
  )
}

export default LeadDetails
