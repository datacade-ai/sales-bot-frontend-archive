import React from 'react'
import LeadDetails from './leadDetails/[id]'
import LeadGrid from './components/leadGrid'
import { LeadsProvider } from 'src/context/leads/LeadsContext'

const Leads: React.FC = () => {
  return (
    <LeadsProvider>
      <LeadGrid />
    </LeadsProvider>
  )
}

export default Leads
