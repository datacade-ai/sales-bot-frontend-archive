import React, { useCallback, useRef, useEffect, useState } from 'react'
import { List, ListItem, Avatar, Typography, Box, useTheme, useMediaQuery, Chip } from '@mui/material'
import { motion } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'
import { ScheduledMessage } from 'src/services/pending-approval/scheduled.service'
import { useInbox } from 'src/context/inbox/InboxContext'
import EmailListSkeleton from './EmailListSkeleton'
import { InboxLead } from 'src/services/inbox/inbox.service'
import { Linkedin, Mail } from 'lucide-react'

// Update the InboxThreadType interface
// interface InboxThreadType {
//   createdAt: string
//   threadId: string
//   subject: string
//   firstName: string
//   lastName: string
//   photoURL: string
//   email: string
//   lastInteractedAt: string | null
//   isRead: boolean // Added isRead property
//   classificationType: ClassificationType
// }

// Update the animation variants
const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1 // Controls delay between each child animation
    }
  }
}

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.95
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 15
    }
  }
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

interface EmailListProps {
  selectedThreadId?: string
  threads: InboxLead[] | ScheduledMessage[]
  onSelect: (threadId: string) => void
  viewType: 'conversations' | 'scheduled'
  isLoading: boolean
}

const EmailList: React.FC<EmailListProps> = ({ selectedThreadId, threads, onSelect, viewType, isLoading }) => {
  {
    viewType === 'scheduled' && console.log('scheduled threads in email list', threads)
  }
  const { fetchEmailThreads, hasMore, currentPage, loading, isLoadingMore, setSelectedId } = useInbox()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const observer = useRef<IntersectionObserver | null>(null)
  const lastElementRef = useRef<HTMLDivElement>(null)
  const loadingRef = useRef<HTMLDivElement>(null)

  // Improved intersection observer setup
  useEffect(() => {
    if (loading || isLoadingMore || !hasMore) return

    if (observer.current) {
      observer.current.disconnect()
    }

    observer.current = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !loading && !isLoadingMore) {
          fetchEmailThreads(currentPage + 1)
        }
      },
      { threshold: 0.5 }
    )

    if (lastElementRef.current) {
      observer.current.observe(lastElementRef.current)
    }

    return () => {
      if (observer.current) {
        observer.current.disconnect()
      }
    }
  }, [currentPage, hasMore, loading, isLoadingMore])

  const handleThreadClick = (thread: InboxLead | ScheduledMessage) => {
    if (viewType === 'scheduled') {
      const scheduledMessage = thread as ScheduledMessage
      setSelectedId(scheduledMessage.organizationLeadId)
      onSelect(scheduledMessage.organizationLeadId.toString())
    } else {
      const leadThread = thread as InboxLead
      onSelect(leadThread.organizationLeadId.toString())
    }
  }

  if (isLoading) {
    return (
      <List
        sx={{
          bgcolor: theme.palette.primary.white,
          width: '100%',
          color: theme.palette.text.primary,
          height: 'calc(100vh - 64px)',
          maxHeight: '100%',
          overflowY: 'auto'
        }}
      >
        <EmailListSkeleton size={20} />
      </List>
    )
  }

  const renderListItem = (item: InboxLead | ScheduledMessage, index: number) => {
    const isLastElement = index === threads.length - 1

    if (viewType === 'scheduled') {
      const message = item as ScheduledMessage
      console.log('message in list', message)
      return (
        <motion.div key={index} variants={itemVariants} ref={isLastElement ? lastElementRef : undefined}>
          <ListItem
            button
            onClick={() => handleThreadClick(message)}
            sx={{
              bgcolor: selectedThreadId === message.organizationLeadId.toString() ? '#F7F3FC' : '#fff',
              borderTop: `1px solid ${theme.palette.divider}`,
              borderRadius: '0px',
              height: '100px',
              '&:hover': {
                bgcolor:
                  selectedThreadId === message.organizationLeadId.toString() ? '#F7F3FC' : theme.palette.action.hover
              },
              width: '100% !important'
            }}
          >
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
                    src={message.photoURL || '/default-avatar.png'}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <Typography variant={isMobile ? 'body1' : 'subtitle1'} fontWeight={500} noWrap>
                    {`${message.name}`}
                  </Typography>
                  <Typography
                    variant='caption'
                    color='text.secondary'
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    {message.content[0].type === 'linkedin_message' ? (
                      <>
                        <Linkedin size={12} />
                        LinkedIn Message
                      </>
                    ) : message.content[0].type === 'linkedin_connection_message' ? (
                      <>
                        <Linkedin size={12} />
                        LinkedIn Connection
                      </>
                    ) : (
                      <>
                        <Mail size={12} />
                        Email
                      </>
                    )}
                  </Typography>
                </div>
              </div>
            </div>
          </ListItem>
        </motion.div>
      )
    }

    // Existing conversation thread rendering
    const thread = item as InboxLead
    return (
      <motion.div key={index} variants={itemVariants} ref={isLastElement ? lastElementRef : undefined}>
        <ListItem
          button
          onClick={() => handleThreadClick(thread)}
          sx={{
            bgcolor: selectedThreadId === thread.organizationLeadId.toString() ? '#F7F3FC' : '#fff',
            borderTop: `1px solid ${theme.palette.divider}`,
            borderRadius: '0px',
            height: '100px',
            '&:hover': {
              bgcolor:
                selectedThreadId === thread.organizationLeadId.toString() ? '#F7F3FC' : theme.palette.action.hover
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
                    backgroundColor: getClassificationColor(
                      thread.lastCommunicationClassification as ClassificationType
                    ),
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
                  {thread.name.charAt(0).toUpperCase()}
                </Avatar>
                <div
                  style={{
                    width: '75%',
                    minWidth: 0
                  }}
                >
                  <Typography variant={isMobile ? 'body1' : 'subtitle1'} fontWeight={500} noWrap>
                    {`${thread.name} `}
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
                    <span style={{ fontWeight: 'regular !important' }}>latest interaction :</span>{' '}
                    {thread.type === 'linkedin_connection_message'
                      ? 'Connection Request'
                      : thread.type.replace('_', ' ')}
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
                    {thread.lastContactedAt
                      ? formatDistanceToNow(new Date(thread.lastContactedAt), {
                          addSuffix: true
                        })
                      : 'Never contacted'}
                  </Typography>
                  <Chip
                    label={
                      thread.isRead || selectedThreadId === thread.organizationLeadId.toString() ? 'Read' : 'Unread'
                    }
                    size='small'
                    sx={{
                      bgcolor:
                        thread.isRead || selectedThreadId === thread.organizationLeadId.toString()
                          ? 'primary.white'
                          : 'primary.main',
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: '4px',
                      color:
                        thread.isRead || selectedThreadId === thread.organizationLeadId.toString()
                          ? 'text.secondary'
                          : 'white',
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
      </motion.div>
    )
  }

  // Sort threads by lastInteractedAt
  const sortedThreads = [...threads].sort((a, b) => {
    const dateA = new Date((a as InboxLead).lastContactedAt || new Date()).getTime()

    const dateB = new Date((b as InboxLead).lastContactedAt || new Date()).getTime()

    return dateB - dateA
  })

  // const sidebarVariants = {
  //   hidden: { x: '-100%', opacity: 0 },
  //   visible: { x: 0, opacity: 1 },
  //   exit: { x: '-100%', opacity: 0 }
  // }

  // const userVariants = {
  //   hidden: { opacity: 0, y: 10 },
  //   visible: { opacity: 1, y: 0 }
  // }

  const sidebarVariants = {
    hidden: { x: '-100%', opacity: 0 },
    visible: { x: 0, opacity: 1 },
    transition: {
      type: 'spring',
      stiffness: 60,
      damping: 15
    },
    exit: { x: '-100%', opacity: 0 }
  }

  const userVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1 }
  }

  return (
    <List
      sx={{
        pt: 0,
        bgcolor: theme.palette.primary.white,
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
      <motion.div variants={containerVariants} initial='hidden' animate='visible'>
        {viewType === 'conversations'
          ? sortedThreads.map((item, index) => renderListItem(item, index))
          : sortedThreads.map((item, index) => renderListItem(item, index))}
      </motion.div>

      {/* Loading indicator */}
      <div ref={loadingRef} style={{ height: '20px', margin: '20px 0' }}>
        {(loading || isLoadingMore) && (
          <Box sx={{ py: 2 }}>
            <EmailListSkeleton size={3} />
          </Box>
        )}
      </div>

      {/* No more items indicator */}
      {!hasMore && threads.length > 4 && (
        <Typography variant='body2' color='textSecondary' align='center' sx={{ py: 2 }}>
          No more items to load
        </Typography>
      )}
    </List>
  )
}

export default EmailList
