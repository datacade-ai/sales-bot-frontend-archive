// src/components/inboxContent.tsx
import React, { useState } from 'react'
import { Box, Typography, Tabs, Tab, Divider, CardHeader, Chip } from '@mui/material'
import EmailList from './emailList'
import EmailDetails from './emailDetails'
import { useInbox } from 'src/context/inbox/InboxContext'
import { AtSign, Linkedin } from 'lucide-react'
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
    <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden', bgcolor: '#f5f7fa' }}>
      <Box
        sx={{
          width: '350px',
          borderRight: '1px solid #e0e0e0',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: 'white'
        }}
      >
        <CardHeader
          title={
            <Typography variant='h6' fontWeight='bold'>
              Inbox
            </Typography>
          }
          sx={{ borderBottom: '1px solid #e0e0e0', p: 2 }}
        />
        <Tabs
          value={tabIndex}
          onChange={handleTabChange}
          variant='fullWidth'
          sx={{ borderBottom: '1px solid #e0e0e0' }}
        >
          <Tab icon={<AtSign size={16} />} iconPosition='start' label='Emails' sx={{ textTransform: 'none' }} />
          <Tab icon={<Linkedin size={16} />} iconPosition='start' label='LinkedIn' sx={{ textTransform: 'none' }} />
        </Tabs>
        <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
          {tabIndex === 0 && <EmailList threads={emailThreads as any[]} onSelect={handleSelectThread} />}
          {tabIndex === 1 && (
            <Typography variant='body2' color='textSecondary' sx={{ p: 2 }}>
              LinkedIn content goes here.
            </Typography>
          )}
        </Box>
      </Box>

      <Box sx={{ flexGrow: 1, p: 3, overflowY: 'auto', bgcolor: 'white' }}>
        {selectedThreadId ? (
          <EmailDetails threadId={selectedThreadId} onClose={handleCloseEmailDetails} />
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
