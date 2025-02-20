import React from 'react'
import { Card, CssBaseline } from '@mui/material'
import { InboxProvider } from 'src/context/inbox/InboxContext'
import InboxContent from './components/inboxContent'
import { useTheme } from '@mui/material/styles'
import { motion } from 'framer-motion'

const Inbox: React.FC = () => {
  const theme = useTheme()
  return (
    <>
      <div style={{}}>
        <Card
          sx={{
            height: 'auto',
            overflow: 'hidden',
            boxShadow: 'none',
            border: 'none',
            p: 0,
            m: 0,
            bgColor: 'white !importatnt'
          }}
        >
          <CssBaseline />
          <InboxProvider>
            <InboxContent />
          </InboxProvider>
        </Card>
      </div>
    </>
  )
}

export default Inbox
