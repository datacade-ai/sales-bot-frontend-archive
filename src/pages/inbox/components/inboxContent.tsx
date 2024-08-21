// src/components/inboxContent.tsx
import React, { useState } from 'react'
import { Box, Typography, Tabs, Tab, Divider, CardHeader } from '@mui/material'
import EmailList from './emailList'
import EmailDetails from './emailDetails'
import { useInbox } from 'src/context/inbox/InboxContext'

const InboxContent: React.FC = () => {
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null)
  const [tabIndex, setTabIndex] = useState(0)
  const { emailData, fetchEmailsForThread, emailThreads } = useInbox()

  const handleSelectThread = (threadId: string) => {
    setSelectedThreadId(threadId)
    fetchEmailsForThread(threadId)
  }

  const handleCloseEmailDetails = () => {
    setSelectedThreadId(null)
  }

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabIndex(newValue)
  }

  const selectedEmailDetail = selectedThreadId && emailData.length > 0 ? emailData : null

  return (
    <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      <Box
        sx={{
          width: '30%',
          borderRight: '1px solid #ddd',
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto'
        }}
      >
        <CardHeader title='Inbox' />
        <Tabs value={tabIndex} onChange={handleTabChange} centered>
          <Tab label='Emails' />
          <Tab label='LinkedIn' />
        </Tabs>
        <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
          <Box p={2} sx={{ width: '100%' }}>
            <Divider sx={{ my: 2 }} />
            {tabIndex === 0 && <EmailList threads={emailThreads} onSelect={handleSelectThread} />}
            {tabIndex === 1 && (
              <Typography variant='body2' color='textSecondary'>
                LinkedIn content goes here.
              </Typography>
            )}
          </Box>
        </Box>
      </Box>

      <Box sx={{ flexGrow: 1, p: 2, overflowY: 'auto' }}>
        {selectedThreadId && selectedEmailDetail ? (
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
