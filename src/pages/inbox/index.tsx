// src/pages/Inbox.tsx
import React from 'react'
import { Box, Card, CssBaseline } from '@mui/material'
import { InboxProvider } from 'src/context/inbox/InboxContext'
import InboxContent from './components/inboxContent'

const Inbox: React.FC = () => {
  return (
    <Card>
      <Box sx={{ display: 'flex', height: '100vh' }}>
        <CssBaseline />
        <InboxProvider>
          <InboxContent />
        </InboxProvider>
      </Box>
    </Card>
  )
}

export default Inbox
