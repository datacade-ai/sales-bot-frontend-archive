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
import { ScheduledMessage } from 'src/services/pending-approval/scheduled.service'
import { formatDate } from 'src/@core/utils/format'
import { useInbox } from 'src/context/inbox/InboxContext'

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
      return '#4CAF50' // dark green
    case ClassificationType.POSITIVE:
      return '#8BC34A' // green
    case ClassificationType.NEUTRAL:
      return '#FFC107' // amber
    case ClassificationType.NEGATIVE:
      return '#F44336' // red
    case ClassificationType.NO_RESPONSE:
      return '#9E9E9E' // grey
    case ClassificationType.OUT_OF_OFFICE:
      return '#2196F3' // blue
    default:
      return '#9E9E9E'
  }
}

type EmailListProps = {
  threads: (InboxThreadType | ScheduledMessage)[]
  onSelect: (id: string) => void
  selectedThreadId?: string
  viewType: 'conversations' | 'scheduled'
}

const EmailList: React.FC<EmailListProps> = ({ threads, onSelect, selectedThreadId, viewType }) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const { markEmailAsRead, setSelectedId } = useInbox()

  const handleThreadClick = async (thread: InboxThreadType | ScheduledMessage) => {
    if (viewType === 'scheduled') {
      const scheduledMessage = thread as ScheduledMessage
      setSelectedId(scheduledMessage.messageId)
      onSelect(scheduledMessage.messageId.toString())
    } else {
      const emailThread = thread as InboxThreadType
      // Mark as read before calling onSelect
      if (!emailThread.isRead) {
        await markEmailAsRead(emailThread.threadId)
      }
      onSelect(emailThread.threadId)
    }
  }

  const renderListItem = (item: InboxThreadType | ScheduledMessage) => {
    if (viewType === 'scheduled') {
      const message = item as ScheduledMessage
      console.log('message in list', message)
      return (
        <ListItem
          button
          onClick={() => handleThreadClick(message)}
          sx={{
            bgcolor: selectedThreadId === message.messageId.toString() ? '#F7F3FC' : '#fff',
            borderTop: `1px solid ${theme.palette.divider}`,
            borderRadius: '0px',
            height: '100px',
            '&:hover': {
              bgcolor: selectedThreadId === message.messageId.toString() ? '#F7F3FC' : theme.palette.action.hover
            },
            width: '100% !important'
          }}
        >
          {/* <ListItemAvatar>
            <Avatar src={message.lead.photoURL || '/default-avatar.png'} />
          </ListItemAvatar> */}
          {/* <ListItemText /> */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              justifyContent: 'space-between',
              width: '100%'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div>
                <Avatar
                  sx={{
                    width: 56,
                    height: 56,
                    flexShrink: 0
                  }}
                  src={message.lead.photoURL || '/default-avatar.png'}
                />
              </div>
              <div>
                <Typography variant={isMobile ? 'body1' : 'subtitle1'} fontWeight={500} noWrap>
                  {`${message.lead.firstName} ${message.lead.lastName}`}
                </Typography>
                <Typography component='span' variant='body2' color='textPrimary'>
                  {message.subject}
                </Typography>
              </div>
            </div>
            <div>
              <Typography component='span' variant='body2' color='textSecondary'>
                {message.sendingFrom} - {message.sendingTo}
              </Typography>
            </div>
          </div>
        </ListItem>
      )
    }

    // Existing conversation thread rendering
    const thread = item as InboxThreadType
    return (
      <ListItem
        button
        onClick={() => handleThreadClick(thread)}
        sx={{
          bgcolor: selectedThreadId === thread.threadId ? '#F7F3FC' : '#fff',
          borderTop: `1px solid ${theme.palette.divider}`,
          borderRadius: '0px',
          height: '100px',
          '&:hover': {
            bgcolor: selectedThreadId === thread.threadId ? '#F7F3FC' : theme.palette.action.hover
          },
          width: '100% !important',
          transition: 'background-color 0.2s',
          my: 0,
          // padding: 2,
          position: 'relative',
          minHeight: '90px'
        }}
      >
        <Box width='100%'>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
              gap: '8px'
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-start',
                gap: 10,
                flex: 1,
                minWidth: 0
              }}
            >
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: getClassificationColor(thread.classificationType),
                  flexShrink: 0
                }}
              />
              <Avatar
                src={thread.photoURL}
                sx={{
                  width: 56,
                  height: 56,
                  flexShrink: 0
                }}
              >
                {thread.firstName.charAt(0).toUpperCase()}
              </Avatar>
              <div
                style={{
                  width: '70%',
                  minWidth: 0
                }}
              >
                <Typography variant={isMobile ? 'body1' : 'subtitle1'} fontWeight={500} noWrap>
                  {`${thread.firstName} ${thread.lastName}`}
                </Typography>
                <Typography
                  variant='body2'
                  color='primary.black'
                  fontWeight={thread.isRead ? 'regular' : 'bold'}
                  sx={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  <span style={{ fontWeight: 'regular !important' }}>Subject:</span> {thread.subject}
                </Typography>
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                justifyContent: 'flex-end',
                gap: '8px'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end' }}>
                <Typography variant='caption' color='text.secondary' fontWeight={thread.isRead ? 'regular' : 'bold'}>
                  {formatDistanceToNow(new Date(thread.lastInteractedAt || thread.createdAt), {
                    addSuffix: true
                  })}
                </Typography>
                <Chip
                  label={thread.isRead || selectedThreadId === thread.threadId ? 'Read' : 'Unread'}
                  size='small'
                  sx={{
                    bgcolor: thread.isRead || selectedThreadId === thread.threadId ? 'primary.white' : 'primary.main',
                    border: `1px solid ${theme.palette.divider}`,
                    borderRadius: '4px',
                    color: thread.isRead || selectedThreadId === thread.threadId ? 'text.secondary' : 'white',
                    height: '24px',
                    maxWidth: '70px',
                    fontSize: '0.75rem',
                    flexShrink: 0
                  }}
                />
              </div>
            </div>
          </div>
        </Box>
      </ListItem>
    )
  }

  // Sort threads by lastInteractedAt
  const sortedThreads = [...threads].sort((a, b) => {
    const dateA =
      viewType === 'scheduled'
        ? new Date((a as ScheduledMessage).sendingTo).getTime()
        : (a as InboxThreadType).lastInteractedAt
        ? new Date((a as InboxThreadType).lastInteractedAt!).getTime()
        : new Date((a as InboxThreadType).createdAt).getTime()

    const dateB =
      viewType === 'scheduled'
        ? new Date((b as ScheduledMessage).sendingTo).getTime()
        : (b as InboxThreadType).lastInteractedAt
        ? new Date((b as InboxThreadType).lastInteractedAt!).getTime()
        : new Date((b as InboxThreadType).createdAt).getTime()

    return dateB - dateA // Sort in descending order (newest first)
  })

  return (
    <List
      sx={{
        bgcolor: theme.palette.primary.white,
        // bgcolor: theme.palette.primary.main,
        width: '100%',
        color: theme.palette.text.primary,
        height: 'calc(100vh - 64px)',
        maxHeight: '100%',
        overflowY: 'auto',
        '&::-webkit-scrollbar': {
          display: 'none'
        },
        msOverflowStyle: 'none',
        scrollbarWidth: 'none'
      }}
    >
      {sortedThreads.map((item, index) => (
        <motion.div
          key={
            viewType === 'scheduled'
              ? `scheduled-${(item as ScheduledMessage).messageId}`
              : `thread-${(item as InboxThreadType).threadId}`
          }
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
        >
          {renderListItem(item)}
        </motion.div>
      ))}
    </List>
  )
}

export default EmailList
