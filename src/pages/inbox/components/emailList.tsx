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
  useMediaQuery,
  Chip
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
  classificationType: ClassificationType
}

// Add ClassificationType enum
export enum ClassificationType {
  VERY_POSITIVE = 'Very Positive',
  POSITIVE = 'Positive',
  NEUTRAL = 'Neutral',
  NEGATIVE = 'Negative',
  NO_RESPONSE = 'No Response',
  OUT_OF_OFFICE = 'Out of Office'
}

// Add this helper function at the top of the file
const getClassificationColor = (type: ClassificationType): string => {
  switch (type) {
    case ClassificationType.VERY_POSITIVE:
      return '#03BD6E' // dark green
    case ClassificationType.POSITIVE:
      return '#03BD6E' // green
    case ClassificationType.NEUTRAL:
      return '#FAC302' // amber
    case ClassificationType.NEGATIVE:
      return 'red' // red
    case ClassificationType.NO_RESPONSE:
      return '#9E9E9E' // grey
    case ClassificationType.OUT_OF_OFFICE:
      return '#2196F3' // blue
    default:
      return '#9E9E9E'
  }
}

type EmailListProps = {
  threads: InboxThreadType[]
  onSelect: (threadId: string) => void
  selectedThreadId?: string
}

const EmailList: React.FC<EmailListProps> = ({ threads, onSelect, selectedThreadId }) => {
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
        bgcolor: theme.palette.primary.white,
        width: '100%',
        color: theme.palette.text.primary,
        height: 'calc(100vh - 64px)',
        maxHeight: '100%',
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
              bgcolor: selectedThreadId === thread.threadId ? '#F7F3FC' : '#fff',
              // borderBottom: `1px solid ${theme.palette.divider}`,
              borderTop: `1px solid ${theme.palette.divider}`,
              borderRadius: '0px',
              height: '100px',
              '&:hover': {
                bgcolor: selectedThreadId === thread.threadId ? '#F7F3FC' : theme.palette.action.hover
              },
              width: '100% !important',
              // borderRadius: '8px',
              transition: 'background-color 0.2s',
              my: 0,
              padding: 2,
              position: 'relative',
              minHeight: '90px'
            }}
          >
            <Box sx={{ ml: 3, display: 'flex', width: '100%', pr: 8 }}>
              <ListItemAvatar>
                <Avatar src={thread.photoURL} sx={{ width: 48, height: 48 }}>
                  {thread.firstName.charAt(0).toUpperCase()}
                </Avatar>
              </ListItemAvatar>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: getClassificationColor(thread.classificationType),
                      display: 'inline-block',
                      position: 'relative',
                      left: '-80px',
                      top: '20px'
                    }}
                  />
                </Box>
                <Typography variant={isMobile ? 'body1' : 'subtitle1'} fontWeight={500}>
                  {`${thread.firstName} ${thread.lastName}`}
                </Typography>

                <Typography
                  variant='body2'
                  color='primary.black'
                  fontWeight={500}
                  sx={{
                    // overflow: 'hidden',
                    // textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: isMobile ? '100%' : '70%'
                  }}
                >
                  Subject: {thread.subject}
                </Typography>
              </Box>
            </Box>
            <Box
              sx={{
                position: 'absolute',
                top: 12,
                right: 12,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: 1
              }}
            >
              <Typography variant='caption' color='text.secondary' fontWeight={thread.isRead ? 'regular' : 'bold'}>
                {formatDistanceToNow(new Date(thread.lastInteractedAt || thread.createdAt), {
                  addSuffix: true
                })}
              </Typography>
              <Chip
                label={thread.isRead ? 'Read' : 'Unread'}
                size='small'
                sx={{
                  bgcolor: thread.isRead ? 'primary.white' : 'primary.main',
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: '4px',
                  color: thread.isRead ? 'text.secondary' : 'white',
                  height: '24px',
                  fontSize: '0.75rem'
                }}
              />
            </Box>
          </ListItem>
        </motion.div>
      ))}
    </List>
  )
}

export default EmailList
