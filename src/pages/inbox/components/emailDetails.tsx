import parse, { HTMLReactParserOptions, Element } from 'html-react-parser'
import DOMPurify from 'dompurify'
import {
  Box,
  Typography,
  useTheme,
  Avatar,
  Chip,
  Paper,
  Divider,
  Button,
  CircularProgress,
  Alert,
  Snackbar
} from '@mui/material'
import { formatDistanceToNow } from 'date-fns'
import { motion, AnimatePresence } from 'framer-motion'
import { useInbox } from 'src/context/inbox/InboxContext'
import { EmailMessage, getFollowUpMessagesApi, FollowUpMessage } from 'src/services/inbox/inbox.service'
import { EditorState, convertToRaw, ContentState } from 'draft-js'
import dynamic from 'next/dynamic'
import draftToHtml from 'draftjs-to-html'
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css'
import { replyToEmailApi } from 'src/services/inbox/inbox.service'
import { domToReact } from 'html-react-parser'
import { decodeEmailBody } from 'src/context/inbox/InboxContext'
import { SendHorizonal } from 'lucide-react'
import LeadInfoDrawer from 'src/sharedComponents/leadInfoDrawer'
import { useEffect, useMemo } from 'react'
import { useRef } from 'react'
import { useState } from 'react'
import CommunicationTimeline from './communicationTimeline'
import TimelineInteraction from './timelineInteraction'
import { Timeline } from '@mui/lab'

// Dynamically import the Editor component
const Editor = dynamic(() => import('react-draft-wysiwyg').then(mod => mod.Editor), { ssr: false })

interface InboxThreadType {
  createdAt: string
  threadId: string
  subject: string
  firstName: string
  lastName: string
  photoURL: string
  email: string
  lastInteractedAt: string | null
  isRead: boolean
  generatedMessage?: {
    id: number
    subject: string
    lead?: {
      id: number
      firstName: string
      lastName: string
      photoURL: string
      email: string
    }
  }
}

// Define the EmailDetailsProps interface
interface EmailDetailsProps {
  thread?: InboxThreadType
  threadId: string
  subject: string
  onClose: () => void
  viewType: 'conversations' | 'scheduled'
}

interface EmailGroup {
  type: 'group' | 'single' | 'collapsed'
  messages: EmailMessage[]
  count?: number
  date?: string
}

interface InteractionType {
  id: string
  type: 'email' | 'linkedin_connect' | 'linkedin_accept' | 'linkedin_inmail' | 'linkedin_message'
  direction: 'incoming' | 'outgoing'
  content: string
  timestamp: string
  status?: 'pending' | 'sent' | 'delivered' | 'read' | 'accepted'
  metadata?: {
    subject?: string
    connectionNote?: string
    sentTo?: string
    profileUrl?: string
    mailBoxAccount: {
      email: string
    }
  }
}

const EmailDetails: React.FC<EmailDetailsProps> = ({ thread, threadId, subject, onClose, viewType }) => {
  const theme = useTheme()
  const [isCollapsed, setIsCollapsed] = useState(true)
  const [editorState, setEditorState] = useState(EditorState.createEmpty())
  const { emailData, scheduledMessages, fetchEmailsForThread, selectedId } = useInbox()
  console.log('scheduledMessages in emailDetails', scheduledMessages)
  console.log('selectedId in emailDetails', selectedId)
  const [lastVisibleEmailId, setLastVisibleEmailId] = useState<string | null>(null)
  const [visibleEmailId, setVisibleEmailId] = useState<string | null>(null)
  const observerRef = useRef<IntersectionObserver | null>(null)
  const emailRefs = useRef<Map<string, HTMLDivElement>>(new Map())
  const [isSending, setIsSending] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isLoadingThread, setIsLoadingThread] = useState(false)
  const [currentThreadId, setCurrentThreadId] = useState(threadId)
  const [currentEmailData, setCurrentEmailData] = useState<EmailMessage[]>([])
  const [isAnimating, setIsAnimating] = useState(false)
  const [followUpMessages, setFollowUpMessages] = useState<FollowUpMessage[]>([])
  const [showCollapseButton, setShowCollapseButton] = useState(false)
  const [lastScrollTop, setLastScrollTop] = useState(0)
  const [isLeadDrawerOpen, setIsLeadDrawerOpen] = useState(false)
  const [alertState, setAlertState] = useState<{
    open: boolean
    message: string
    severity: 'success' | 'error'
  }>({
    open: false,
    message: '',
    severity: 'success'
  })
  const [interactions, setInteractions] = useState<InteractionType[]>([])

  // Add these helper functions
  const getSenderDisplay = (email: EmailMessage) => {
    if (!email.sendFrom) return 'You' // Default to 'You' if sendFrom is undefined
    return email.isIncoming ? email.sendFrom.split('@')[0] : 'You'
  }

  const parseEmailBody = (body: string, isScheduled: boolean = false) => {
    if (isScheduled) {
      const sanitizedHtml = DOMPurify.sanitize(body, {
        ALLOWED_TAGS: [
          'div',
          'p',
          'br',
          'strong',
          'em',
          'i',
          'b',
          'u',
          'a',
          'ul',
          'ol',
          'li',
          'img',
          'span',
          'blockquote'
        ],
        ALLOWED_ATTR: ['href', 'src', 'alt', 'style', 'dir', 'data-smartmail', 'class']
      })
      return <div dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />
    }

    try {
      const decodedHtml = decodeEmailBody(body)

      // Look for common quote indicators
      const quotePatterns = [
        '<div class="gmail_quote"',
        '<blockquote class="gmail_quote"',
        'On .* wrote:',
        '________________________________',
        '------ Original Message ------',
        '-----Original Message-----'
      ]

      let cleanedHtml = decodedHtml
      for (const pattern of quotePatterns) {
        const regex = new RegExp(`(${pattern}).*$`, 's') // 's' flag for multiline
        cleanedHtml = cleanedHtml.replace(regex, '')
      }

      // Sanitize the final HTML
      const sanitizedHtml = DOMPurify.sanitize(cleanedHtml.trim(), {
        ALLOWED_TAGS: ['div', 'p', 'br', 'strong', 'em', 'i', 'b', 'u', 'a', 'ul', 'ol', 'li', 'img', 'span'],
        ALLOWED_ATTR: ['href', 'src', 'alt', 'style', 'dir', 'data-smartmail', 'class']
      })

      return <div dangerouslySetInnerHTML={{ __html: sanitizedHtml || body }} />
    } catch (error) {
      console.error('Error parsing email body:', error)
      // Fallback to displaying the raw body if parsing fails
      return <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(body) }} />
    }
  }

  const handleEditorChange = (state: EditorState) => {
    setEditorState(state)
  }

  const handleSendReply = async () => {
    const content = draftToHtml(convertToRaw(editorState.getCurrentContent()))
    if (!content.trim()) return

    setIsSending(true)

    try {
      await replyToEmailApi({
        threadId: threadId,
        reply: content
      })

      const newEmail: EmailMessage = {
        messageId: `sent-${Date.now()}`,
        createdAt: new Date().toISOString(),
        body: content,
        isIncoming: false,
        sendFrom: 'You',
        sentTo: thread?.email || ''
      }

      setCurrentEmailData(prevEmails => [...prevEmails, newEmail])
      setEditorState(EditorState.createEmpty())

      // Show success alert
      setAlertState({
        open: true,
        message: 'Reply sent but it may take a minute to update the thread',
        severity: 'success'
      })

      setTimeout(() => {
        const container = document.querySelector('.email-details-container')
        if (container) {
          container.scrollTo({
            top: container.scrollHeight,
            behavior: 'smooth'
          })
        }
      }, 100)
    } catch (error) {
      console.error('Error sending reply:', error)
      // Show error alert
      setAlertState({
        open: true,
        message: 'Failed to send reply. Please try again.',
        severity: 'error'
      })
    } finally {
      setIsSending(false)
    }
  }

  const handleCloseAlert = () => {
    setAlertState(prev => ({ ...prev, open: false }))
  }

  // Find the scheduled message if in scheduled view
  const scheduledMessage =
    // viewType === 'scheduled' ? scheduledMessages.find(msg => mREDACTED() === threadId) : undefined
    viewType === 'scheduled' ? scheduledMessages.find(msg => msg.messageId === selectedId) : undefined

  const groupEmails = (emails: EmailMessage[]): EmailGroup[] => {
    if (emails.length <= 1) {
      return [
        {
          type: 'group',
          messages: emails
        }
      ]
    }

    // For 2 emails, show first and last
    if (emails.length === 2) {
      return [
        {
          type: 'group',
          messages: emails
        }
      ]
    }

    // For 3 emails, show first, last, and second last
    if (emails.length === 3) {
      return [
        {
          type: 'group',
          messages: emails
        }
      ]
    }

    // For more than 3 emails
    if (window.innerWidth <= 600) {
      // Mobile view - show only latest
      return [
        {
          type: 'collapsed',
          messages: emails.slice(0, -1),
          count: emails.length - 1
        },
        {
          type: 'group',
          messages: [emails[emails.length - 1]]
        }
      ]
    } else if (window.innerWidth <= 960) {
      // Tablet view - show first and last
      return [
        {
          type: 'single',
          messages: [emails[0]]
        },
        {
          type: 'collapsed',
          messages: emails.slice(1, -1),
          count: emails.length - 2
        },
        {
          type: 'group',
          messages: [emails[emails.length - 1]]
        }
      ]
    } else {
      // Desktop view - show first, last, and second last
      return [
        {
          type: 'single',
          messages: [emails[0]]
        },
        {
          type: 'collapsed',
          messages: emails.slice(1, -2),
          count: emails.length - 3
        },
        {
          type: 'group',
          messages: emails.slice(-2)
        }
      ]
    }
  }

  // Add this effect to handle thread changes
  useEffect(() => {
    const loadThreadData = async () => {
      if (threadId !== currentThreadId) {
        setIsLoadingThread(true)
        try {
          await fetchEmailsForThread(threadId)
          setCurrentThreadId(threadId)
        } finally {
          setIsLoadingThread(false)
        }
      }
    }

    loadThreadData()
  }, [threadId])

  // Update email data only after loading is complete
  useEffect(() => {
    if (!isLoadingThread) {
      setCurrentEmailData(emailData)
    }
  }, [emailData, isLoadingThread])

  // Update the groupedEmails memo to use currentEmailData
  const groupedEmails = useMemo(() => {
    if (isLoadingThread) return []

    if (viewType === 'scheduled' && scheduledMessage) {
      return [
        {
          type: 'group' as const,
          messages: [
            {
              messageId: scheduledMessage.messageId.toString(),
              createdAt: scheduledMessage.sendingFrom,
              body: scheduledMessage.body,
              isIncoming: false,
              sendFrom: 'You',
              sentTo: scheduledMessage.sendingTo
            }
          ] as EmailMessage[]
        }
      ] as EmailGroup[]
    }
    return groupEmails(currentEmailData)
  }, [currentEmailData, scheduledMessage, viewType, isLoadingThread])

  const renderEmailMessage = (email: EmailMessage, isLastMessage: boolean, hasCollapsedNext: boolean) => (
    <Box
      key={email.messageId}
      ref={(element: HTMLDivElement | null) => {
        if (element) {
          emailRefs.current.set(email.messageId.toString(), element)
          observerRef.current?.observe(element)
        }
      }}
      data-email-id={email.messageId}
      sx={{
        mb: 3,
        bgcolor: 'white',
        borderRadius: 1,
        position: 'relative',
        scrollMarginTop: '100px'
      }}
    >
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar
            src={email.isIncoming ? thread?.photoURL : '/path/to/your/avatar.png'}
            alt={getSenderDisplay(email)}
            sx={{
              width: 56,
              height: 56,
              mr: 2
            }}
          />
          <Box sx={{ flex: 1 }}>
            <Typography variant='subtitle2' color={email.isIncoming ? 'text.primary' : 'primary.main'}>
              {email.isIncoming ? thread?.firstName || 'Lead' : 'You'}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {new Date(email.createdAt).toLocaleString()}
            </Typography>
          </Box>
        </Box>
        <Box
          sx={{
            flex: 1,
            pb: 3,
            borderBottom: !isCollapsed || !isLastMessage ? '1px solid' : 'none',
            borderColor: 'divider'
          }}
        >
          {viewType === 'scheduled' ? parseEmailBody(email.body, true) : parseEmailBody(email.body)}
        </Box>
      </Box>
    </Box>
  )

  // Update the renderCollapsedSection function to restore original styling
  const renderCollapsedSection = (count: number) => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
      <Box
        onClick={handleExpand}
        sx={{
          my: 10,
          mt: 0,
          py: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          '&:hover': {
            bgcolor: 'rgba(0, 0, 0, 0.02)'
          }
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              p: 3
            }}
          >
            <Typography variant='body2' color='primary' fontWeight={500} sx={{ fontSize: '16px' }}>
              {count} more emails
            </Typography>
          </Box>
          <div style={{ flex: 1, borderTop: '1px solid', borderColor: '#e0e0e0', marginLeft: 5 }} />
        </div>
      </Box>
    </motion.div>
  )

  // Update the renderReplySection function to include the Lead Details button

  const renderReplySection = () => (
    <Box
      sx={{
        mt: 2,
        borderRadius: 3,
        opacity: isSending ? 0.7 : 1,
        transition: 'opacity 0.3s ease'
      }}
    >
      <Box
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 3
        }}
      >
        <div style={{ backgroundColor: '#F2F6FC', padding: 10, borderRadius: '25px 25px 0 0' }}>
          <Typography variant='body2' color='primary.black' fontWeight={500} sx={{ pl: 4, my: 2 }}>
            Write your reply here...
          </Typography>
        </div>
        <Box sx={{ position: 'relative', mb: 6 }}>
          <Editor
            editorState={editorState}
            onEditorStateChange={handleEditorChange}
            toolbar={{
              options: ['inline', 'list'],
              inline: {
                options: ['bold', 'italic', 'underline']
              }
            }}
            editorStyle={{
              minHeight: '180px',
              paddingLeft: 25,
              paddingRight: 25
            }}
            toolbarStyle={{
              border: 'none',
              position: 'absolute',
              bottom: '-40.5%',
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'none',
              width: 'fit-content'
            }}
            readOnly={isSending} // Disable editor while sending
          />
        </Box>
        <Box
          sx={{
            mt: 2,
            display: 'flex',
            justifyContent: 'flex-end',
            borderTop: '1px solid',
            borderColor: 'divider',
            py: 3,
            gap: 2 // Add gap between buttons
          }}
        >
          {/* Lead Details Button */}
          <Button
            variant='outlined'
            size='medium'
            onClick={() => setIsLeadDrawerOpen(true)}
            sx={{
              textTransform: 'none',
              px: 3,
              mr: 1,
              borderRadius: 5,
              background: 'none',
              bgcolor: 'primary.white',
              borderColor: 'primary.main',
              color: 'primary.main',
              '&:hover': {
                borderColor: 'primary.dark',
                bgcolor: 'primary.white'
              }
            }}
          >
            Lead Details
          </Button>

          {/* Existing Send Button */}
          <Button
            variant='contained'
            size='medium'
            sx={{
              textTransform: 'none',
              px: 3,
              mr: 3,
              borderRadius: 5,
              background: 'none',
              bgcolor: 'primary.main',
              '&:hover': {
                bgcolor: 'primary.main'
              },
              '&:disabled': {
                bgcolor: 'rgba(0, 0, 0, 0.12)',
                color: 'rgba(0, 0, 0, 0.26)'
              }
            }}
            onClick={handleSendReply}
            disabled={isSending}
            endIcon={isSending ? <CircularProgress size={20} color='inherit' /> : <SendHorizonal size={20} />}
          >
            {isSending ? 'Sending...' : 'Send'}
          </Button>
        </Box>
      </Box>
    </Box>
  )

  // Add this useEffect to scroll to bottom on render
  useEffect(() => {
    if (!isTransitioning && containerRef.current) {
      const scrollTimeout = setTimeout(() => {
        containerRef.current?.scrollTo({
          top: containerRef.current.scrollHeight,
          behavior: 'smooth'
        })
      }, 300) // Delay scroll until after transition

      return () => clearTimeout(scrollTimeout)
    }
  }, [emailData, isTransitioning])

  // Update the scroll handler to show button on any scroll when expanded
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget
    const scrollTop = container.scrollTop

    // Show button as soon as user starts scrolling (when not collapsed)
    setShowCollapseButton(!isCollapsed && scrollTop > 100)
  }

  // Update the renderFloatingCollapseButton function
  const renderFloatingCollapseButton = () => {
    if (isCollapsed) return null

    return (
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{
          opacity: showCollapseButton ? 1 : 0,
          y: showCollapseButton ? 0 : -20
        }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.2 }}
        style={{
          position: 'sticky',
          top: '16px', // Position near the top
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 1000,
          pointerEvents: showCollapseButton ? 'auto' : 'none',
          width: 'fit-content',
          margin: '0 auto'
        }}
      >
        <Button
          variant='contained'
          size='small'
          onClick={handleCollapse}
          sx={{
            textTransform: 'none',
            color: 'primary.white',
            bgcolor: 'theme.palette.primary.main',
            '&:hover': {
              bgcolor: 'primary.dark',
              transform: 'translateY(-2px)'
            },
            borderRadius: 5,

            px: 3,
            py: 1,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            minWidth: 'auto',
            transition: 'all 0.2s ease',
            backdropFilter: 'blur(8px)',
            background: 'rgba(25, 118, 210, 0.95)' // Semi-transparent background
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='body2' sx={{ fontWeight: 500, color: theme.palette.primary.white }}>
              Collapse Thread
            </Typography>
          </Box>
        </Button>
      </motion.div>
    )
  }

  // Add this useEffect to set up the Intersection Observer
  useEffect(() => {
    const options: IntersectionObserverInit = {
      root: document.querySelector('.email-details-container'),
      threshold: 0.5
    }

    observerRef.current = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const element = entry.target as HTMLDivElement
        const emailId = element.dataset.emailId

        if (entry.isIntersecting && emailId) {
          setVisibleEmailId(emailId)
        }
      })
    }, options)

    // Clean up observer on unmount
    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect()
      }
    }
  }, [])

  // Update handleCollapse function
  const handleCollapse = () => {
    if (isAnimating) return
    setIsAnimating(true)

    // Start fade out animation
    setShowCollapseButton(false)
    setIsTransitioning(true)

    // Animate collapse with a slight delay
    setTimeout(() => {
      setIsCollapsed(true)
      if (visibleEmailId) {
        setLastVisibleEmailId(visibleEmailId)
      }
      setIsTransitioning(false)
    }, 300)

    // Reset animation state after completion
    setTimeout(() => setIsAnimating(false), 400)
  }

  // Update handleExpand function
  const handleExpand = async () => {
    if (isAnimating) return
    setIsAnimating(true)
    setIsTransitioning(true)
    setIsCollapsed(false)

    // Wait for the content to render
    await new Promise(resolve => setTimeout(resolve, 300))

    const element = emailRefs.current.get(visibleEmailId || '')
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      })
    }

    setIsTransitioning(false)
    setIsAnimating(false)
  }

  // Clean up refs when emails change
  useEffect(() => {
    return () => {
      emailRefs.current.clear()
    }
  }, [emailData])

  // Main transition animation - made shorter and simpler
  const pageTransition = {
    initial: {
      opacity: 0,
      x: 20,
      scale: 0.98
    },
    animate: {
      opacity: 1,
      x: 0,
      scale: 1
    },
    exit: {
      opacity: 0,
      x: -20,
      scale: 0.98
    },
    transition: {
      duration: 0.25 // Shortened duration
    }
  }

  // Update expand/collapse animations
  const renderEmailGroup = (group: EmailGroup, groupIndex: number) => {
    const isLastGroup = groupIndex === groupedEmails.length - 1

    return (
      <motion.div
        key={`group-${groupIndex}-${currentThreadId}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <Box sx={{ mb: isLastGroup ? 0 : 4 }}>
          <AnimatePresence mode='wait'>
            {group.type === 'collapsed' && isCollapsed ? (
              <motion.div
                key='collapsed'
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {renderCollapsedSection(group.count || 0)}
              </motion.div>
            ) : (
              <motion.div
                key='expanded'
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {group.messages.map((email, emailIndex) => (
                  <motion.div
                    key={`${email.messageId}-${currentThreadId}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {renderEmailMessage(email, emailIndex === group.messages.length - 1, !isLastGroup)}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </Box>
      </motion.div>
    )
  }

  useEffect(() => {
    const fetchFollowUps = async () => {
      if (viewType === 'scheduled' && threadId) {
        try {
          const followUps = await getFollowUpMessagesApi(parseInt(threadId))
          setFollowUpMessages(followUps)
        } catch (error) {
          console.error('Error fetching follow-up messages:', error)
        }
      }
    }

    fetchFollowUps()
  }, [threadId, viewType])

  useEffect(() => {
    // Create interactions array based on view type
    if (viewType === 'scheduled' && scheduledMessage) {
      // Handle scheduled message view
      const scheduledInteraction: InteractionType = {
        id: scheduledMessage.messageId.toString(),
        type: 'email',
        direction: 'outgoing', // Scheduled messages are always outgoing
        content: scheduledMessage.body,
        timestamp: scheduledMessage.sendingFrom,
        metadata: {
          subject: scheduledMessage.subject,
          sentTo: scheduledMessage.sendingTo,
          mailBoxAccount: {
            // email: scheduledMessage.mailboxAccount?.email || ''
            email: scheduledMessage.lead.email
          }
        }
      }
      setInteractions([scheduledInteraction])
    } else if (currentEmailData.length > 0) {
      // Handle regular email thread view
      const emailInteractions: InteractionType[] = currentEmailData.map(email => ({
        id: String(email.messageId),
        type: 'email',
        direction: email.isIncoming ? 'incoming' : 'outgoing',
        content: email.body,
        timestamp: email.createdAt,
        metadata: {
          subject: thread?.subject || '',
          sentTo: email.sentTo || thread?.email,
          mailBoxAccount: {
            email: email.thread?.mailboxAccount?.email || ''
          }
        }
      }))

      setInteractions(emailInteractions)
    }
  }, [currentEmailData, scheduledMessage, viewType, thread?.subject])

  return (
    <AnimatePresence mode='wait'>
      <motion.div
        key={currentThreadId}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{
          duration: 0.3,
          ease: 'easeInOut'
        }}
      >
        <Box
          ref={containerRef}
          className='email-details-container'
          onScroll={handleScroll}
          sx={{
            maxWidth: '100%',
            height: '100vh',
            overflowY: 'auto',
            scrollBehavior: 'smooth',
            position: 'relative',
            msOverflowStyle: 'none',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': {
              display: 'none'
            },
            willChange: 'transform',
            transform: 'translateZ(0)',
            WebkitOverflowScrolling: 'touch'
          }}
        >
          {/* Render collapse button at the top */}
          <AnimatePresence>{renderFloatingCollapseButton()}</AnimatePresence>

          {isLoadingThread ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100%'
              }}
            >
              <CircularProgress />
            </Box>
          ) : (
            <>
              <Timeline
                sx={{
                  p: 0,
                  m: 0,
                  '& .MuiTimelineItem-root': {
                    minHeight: 'auto'
                  }
                }}
              >
                <AnimatePresence mode='wait'>
                  {interactions.map((interaction, index) => (
                    <motion.div
                      key={interaction.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.2, delay: index * 0.05 }}
                    >
                      <TimelineInteraction interaction={interaction} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </Timeline>

              {/* Reply section */}
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2, delay: 0.1 }}>
                {renderReplySection()}
              </motion.div>
            </>
          )}
        </Box>

        <Snackbar
          open={alertState.open}
          autoHideDuration={6000}
          onClose={handleCloseAlert}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <Alert onClose={handleCloseAlert} severity={alertState.severity} sx={{ width: '100%' }}>
            {alertState.message}
          </Alert>
        </Snackbar>

        <LeadInfoDrawer
          open={isLeadDrawerOpen}
          onClose={() => setIsLeadDrawerOpen(false)}
          leadId={thread?.generatedMessage?.lead?.id}
        />
      </motion.div>
    </AnimatePresence>
  )
}

export default EmailDetails
