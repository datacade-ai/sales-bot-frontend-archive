import React, { useState } from 'react'
import { Box, Typography, Tabs, Tab, Divider, CardHeader } from '@mui/material'
import EmailList from './emailList'
import EmailDetails from './emailDetails'
import { useInbox } from 'src/context/inbox/InboxContext'

const InboxContent: React.FC = () => {
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null)
  const { emailData, fetchEmailsForThread, emailThreads } = useInbox()

  const handleSelectThread = (threadId: string) => {
    setSelectedThreadId(threadId)
    fetchEmailsForThread(threadId) // Fetch emails for the selected thread
  }

  const handleCloseEmailDetails = () => {
    setSelectedThreadId(null)
  }

  const selectedEmailDetail = selectedThreadId && emailData.length > 0 ? emailData : null

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      <Box sx={{ width: '60%', borderRight: '1px solid #ddd' }}>
        <CardHeader title='Inbox' />
        <Typography variant='body2' color='textSecondary' sx={{ pl: '25px' }}>
          Here are your email threads.
        </Typography>
        <Tabs centered>
          <Tab label='Emails' />
        </Tabs>
        <Box p={2}>
          <Divider sx={{ my: 2 }} />
          <EmailList threads={emailThreads} onSelect={handleSelectThread} />
        </Box>
      </Box>

      <Box sx={{ flexGrow: 1, p: 2 }}>
        {selectedEmailDetail ? (
          <EmailDetails emails={selectedEmailDetail} onClose={handleCloseEmailDetails} />
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <Typography variant='h6' color='textSecondary'>
              Select a thread to view its details
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default InboxContent
