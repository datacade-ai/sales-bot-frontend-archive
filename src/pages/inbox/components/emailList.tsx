// src/components/emailList.tsx
import React from 'react'
import { List, ListItem, ListItemText, useTheme } from '@mui/material'

type EmailListProps = {
  threads: InboxThreadType[]
  onSelect: (threadId: string) => void
}

interface InboxThreadType {
  id: number
  threadId: string
  sentTo: string
  createdAt: string
}

const EmailList: React.FC<EmailListProps> = ({ threads, onSelect }) => {
  const theme = useTheme()

  return (
    <List
      sx={{
        overflowY: 'auto',
        maxHeight: 'calc(100vh - 200px)', // Adjust based on header size
        '&::-webkit-scrollbar': {
          width: '8px'
        },
        '&::-webkit-scrollbar-track': {
          background: 'transparent'
        },
        '&::-webkit-scrollbar-thumb': {
          backgroundColor: theme.palette.primary.main,
          borderRadius: '4px'
        },
        '&::-webkit-scrollbar-thumb:hover': {
          backgroundColor: theme.palette.primary.dark
        }
      }}
    >
      {threads.map(thread => (
        <ListItem button key={thread.threadId} onClick={() => onSelect(thread.threadId)}>
          <ListItemText
            primary={`To: ${thread.sentTo}`}
            secondary={`Received: ${new Date(thread.createdAt).toLocaleDateString()}`}
          />
        </ListItem>
      ))}
    </List>
  )
}

export default EmailList
