import React from 'react'
import { List, ListItem, ListItemText, ListItemAvatar, Avatar, Typography, Box } from '@mui/material'
import { format } from 'date-fns'
import { motion } from 'framer-motion'

type EmailListProps = {
  threads: InboxThreadType[]
  onSelect: (threadId: string) => void
}

interface InboxThreadType {
  createdAt: string
  threadId: string
  subject: string
  firstName: string
  lastName: string
  photoURL: string
  email: string
}

const EmailList: React.FC<EmailListProps> = ({ threads, onSelect }) => {
  return (
    <List sx={{ p: 2, bgcolor: '#f9f9f9', width: '400px' }}>
      {threads.map((thread, index) => (
        <motion.div
          key={thread.threadId}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
        >
          <ListItem
            button
            onClick={() => onSelect(thread.threadId)}
            sx={{
              borderBottom: '1px solid #e0e0e0',
              '&:hover': { bgcolor: '#f0f0f0' },
              p: 2,
              transition: 'background-color 0.2s',
              borderRadius: '8px',
              my: 1,
              boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
            }}
          >
            <ListItemAvatar>
              <Avatar src={thread.photoURL} sx={{ width: 48, height: 48, mr: 2 }}>
                {thread.firstName ? thread.firstName.charAt(0).toUpperCase() : '?'}
              </Avatar>
            </ListItemAvatar>
            <ListItemText
              primary={
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant='subtitle1' fontWeight='medium'>
                    {thread.firstName && thread.lastName
                      ? `${thread.firstName} ${thread.lastName}`
                      : thread.email || 'Unknown'}
                  </Typography>
                  <Typography variant='caption' color='textSecondary'>
                    {thread.createdAt ? format(new Date(thread.createdAt), 'MMM d') : 'N/A'}
                  </Typography>
                </Box>
              }
              secondary={
                <Typography
                  variant='body2'
                  color='textSecondary'
                  sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                >
                  {thread.subject || 'No subject'}
                </Typography>
              }
            />
          </ListItem>
        </motion.div>
      ))}
    </List>
  )
}

export default EmailList
