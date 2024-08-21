// src/pages/Inbox.tsx
import React from 'react'
import { Box, Card, CssBaseline } from '@mui/material'
import { InboxProvider } from 'src/context/inbox/InboxContext'
import InboxContent from './components/inboxContent'

const Inbox: React.FC = () => {
  return (
    <Card sx={{ height: '100vh', overflow: 'hidden' }}>
      <CssBaseline />
      <InboxProvider>
        <InboxContent />
      </InboxProvider>
    </Card>
  )
}

export default Inbox
