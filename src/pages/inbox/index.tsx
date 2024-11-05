// src/pages/Inbox.tsx
import React from 'react'
import { Box, Card, CssBaseline } from '@mui/material'
import { InboxProvider } from 'src/context/inbox/InboxContext'
import InboxContent from './components/inboxContent'
import { Typography } from '@mui/material'
import { useTheme } from '@mui/material/styles'

const Inbox: React.FC = () => {
  const theme = useTheme()
  return (
    <>
      <div
        style={{
          backgroundColor: theme.palette.primary.white,
          borderBottom: '1px solid #EEEEEE',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'nowrap',
          width: '100%'
        }}
      >
        <div
          style={{
            // marginBottom: '25px',
            width: '100%',
            paddingTop: '25px',
            paddingBottom: '25px',

            paddingLeft: '35px'
          }}
        >
          <Typography
            fontSize={30}
            color={theme.palette.primary.black}
            fontWeight={600}
            // sx={{ sm: { pl: 15 }, md: { pl: 21 }, lg: { pl: 15 } }}
            sx={{}}
          >
            Inbox 📬
          </Typography>
          <Typography color={'primary.black'}>Managing Messages, Maximizing Productivity</Typography>
        </div>
      </div>
      <Card sx={{ height: 'auto', overflow: 'hidden', boxShadow: 'none', border: 'none', p: 0, m: 0 }}>
        <CssBaseline />
        <InboxProvider>
          <InboxContent />
        </InboxProvider>
      </Card>
    </>
  )
}

export default Inbox
