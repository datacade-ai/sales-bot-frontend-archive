import React from 'react'
import { ScheduledProvider } from '../../../context/PendingApproval/ScheduledContext'
import ScheduledMessagesList from './components/scheduledMessagesList'

const ScheduledMessagesPage: React.FC = () => {
  return (
    <ScheduledProvider>
      <div className='container mx-auto px-4 py-8'>
        <ScheduledMessagesList />
      </div>
    </ScheduledProvider>
  )
}

export default ScheduledMessagesPage
