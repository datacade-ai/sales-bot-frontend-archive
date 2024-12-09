import React from 'react'
import { ScheduledProvider } from '../../../context/PendingApproval/ScheduledContext'


const ScheduledMessagesPage: React.FC = () => {
  return (
    <ScheduledProvider>
      <div className='container mx-auto px-4 py-8'>
        <>something</>
      </div>
    </ScheduledProvider>
  )
}

export default ScheduledMessagesPage
