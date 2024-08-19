import React from 'react'
import { List, ListItem, ListItemText, Typography, ListItemAvatar, Avatar } from '@mui/material'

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
  return (
    <List>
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
