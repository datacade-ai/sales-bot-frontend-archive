import React from 'react'
import {
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Typography,
  Box,
  useTheme,
  useMediaQuery
} from '@mui/material'
import { motion } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'

// Update the InboxThreadType interface
interface InboxThreadType {
  createdAt: string
  threadId: string
  subject: string
  firstName: string
  lastName: string
  photoURL: string
  email: string
  lastInteractedAt: string | null
  isRead: boolean // Added isRead property
}

type EmailListProps = {
  threads: InboxThreadType[]
  onSelect: (threadId: string) => void
}

const EmailList: React.FC<EmailListProps> = ({ threads, onSelect }) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  // Remove the sorting based on isRead
  const sortedThreads = [...threads].sort((a, b) => {
    const dateA = new Date(a.lastInteractedAt || a.createdAt)
    const dateB = new Date(b.lastInteractedAt || b.createdAt)
    return dateB.getTime() - dateA.getTime()
  })

  return (
    <List
      sx={{
        p: 2,
        // bgcolor: theme.palette.background.paper,
        bgcolor: theme.palette.primary.white,
        width: '100%',
        color: theme.palette.text.primary,
        height: '100vh',
        overflowY: 'auto',
        '&::-webkit-scrollbar': {
          width: '8px'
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
      {sortedThreads.map((thread, index) => (
        <motion.div
          key={thread.threadId}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
        >
          <ListItem
            button
            onClick={() => onSelect(thread.threadId)}
            sx={{
              bgcolor: theme.palette.primary.white,
              borderBottom: `1px solid ${theme.palette.divider}`,
              '&:hover': {
                bgcolor: theme.palette.action.hover
              },
              p: 2,
              transition: 'background-color 0.2s',
              borderRadius: '8px',
              my: 1,
              boxShadow: theme.shadows[1],
              // bgcolor: theme.palette.background.paper,
              borderLeft: thread.isRead ? 'none' : `4px solid ${theme.palette.primary.main}` // Left border for unread
            }}
          >
            <ListItemAvatar>
              <Avatar src={thread.photoURL} sx={{ width: 48, height: 48, mr: 2 }}>
                {thread.firstName.charAt(0).toUpperCase()}
              </Avatar>
            </ListItemAvatar>
            <ListItemText
              primary={
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 1,
                    flexWrap: 'wrap'
                  }}
                >
                  <Typography
                    variant={isMobile ? 'body1' : 'subtitle1'}
                    fontWeight={thread.isRead ? 'regular' : 'bold'}
                    sx={{ mr: 2 }}
                  >
                    {`${thread.firstName} ${thread.lastName}`}
                  </Typography>
                  <Typography variant='caption' color='text.secondary' fontWeight={thread.isRead ? 'regular' : 'bold'}>
                    {formatDistanceToNow(new Date(thread.lastInteractedAt || thread.createdAt), { addSuffix: true })}
                  </Typography>
                </Box>
              }
              secondary={
                <Typography
                  variant='body2'
                  color='text.secondary'
                  fontWeight={thread.isRead ? 'regular' : 'bold'}
                  sx={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: isMobile ? '100%' : '70%'
                    // fontWeight: thread.isRead ? 'regular' : 'medium'
                  }}
                >
                  {thread.subject}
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
