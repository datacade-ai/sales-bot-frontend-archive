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
  Snackbar,
  IconButton
} from '@mui/material'
import { formatDistanceToNow } from 'date-fns'
import { motion, AnimatePresence } from 'framer-motion'
import { useInbox } from 'src/context/inbox/InboxContext'
import {
  EmailMessage,
  getFollowUpMessagesApi,
  FollowUpMessage,
  CommunicationDetail,
  InboxLead
} from 'src/services/inbox/inbox.service'
import { EditorState, convertToRaw, ContentState } from 'draft-js'
import dynamic from 'next/dynamic'
import draftToHtml from 'draftjs-to-html'
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css'
import { replyToEmailApi, replyToLinkedinApi } from 'src/services/inbox/inbox.service'
import { domToReact } from 'html-react-parser'
import { decodeEmailBody } from 'src/context/inbox/InboxContext'
import { SendHorizonal, X, Mail, Linkedin, Paperclip, Image } from 'lucide-react'
import LeadInfoDrawer from 'src/sharedComponents/leadInfoDrawer'
import { useEffect, useMemo } from 'react'
import { useRef } from 'react'
import { useState } from 'react'
import CommunicationTimeline from './communicationTimeline'
import TimelineInteraction from './timelineInteraction'
import { Timeline } from '@mui/lab'
import { InteractionType } from './timelineInteraction'
import { Position } from 'reactflow'

// Dynamically import the Editor component
const Editor = dynamic(() => import('react-draft-wysiwyg').then(mod => mod.Editor), { ssr: false })

interface EmailGroup {
  type: 'group' | 'single' | 'collapsed'
  messages: CommunicationDetail[]
  count?: number
  date?: string
}

// interface InteractionType {
//   id: string
//   type: 'email' | 'linkedin_connect' | 'linkedin_accept' | 'linkedin_inmail' | 'linkedin_message'
//   direction: 'incoming' | 'outgoing'
//   content: string
//   timestamp: string
//   status?: 'pending' | 'sent' | 'delivered' | 'read' | 'accepted'
//   metadata?: {
//     subject?: string
//     connectionNote?: string
//     sentTo?: string
//     profileUrl?: string
//     mailBoxAccount: {
//       email: string
//     }
//   }
// }

// Update the EmailDetailsProps interface
interface EmailDetailsProps {
  thread?: InboxLead
  threadId: string
  onClose: () => void
  viewType: 'conversations' | 'scheduled'
}

const EmailDetails: React.FC<EmailDetailsProps> = ({ thread, threadId, onClose, viewType }) => {
  console.log('thread in emailDetails', thread)
  const theme = useTheme()
  const [isCollapsed, setIsCollapsed] = useState(true)
  const [editorState, setEditorState] = useState(EditorState.createEmpty())
  const { emailData, scheduledMessages, fetchEmailsForThread, selectedId, hashId } = useInbox()
  console.log('scheduledMessages in emailDetails', scheduledMessages)
  const [lastVisibleEmailId, setLastVisibleEmailId] = useState<string | null>(null)
  const [visibleEmailId, setVisibleEmailId] = useState<string | null>(null)
  const observerRef = useRef<IntersectionObserver | null>(null)
  const emailRefs = useRef<Map<string, HTMLDivElement>>(new Map())
  const [isSending, setIsSending] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isLoadingThread, setIsLoadingThread] = useState(false)
  const [currentThreadId, setCurrentThreadId] = useState(threadId)
  const [currentEmailData, setCurrentEmailData] = useState<CommunicationDetail[]>([])
  const [isAnimating, setIsAnimating] = useState(false)
  const [followUpMessages, setFollowUpMessages] = useState<FollowUpMessage[]>([])
  const [showCollapseButton, setShowCollapseButton] = useState(false)
  const [lastScrollTop, setLastScrollTop] = useState(0)
  const [isLeadDrawerOpen, setIsLeadDrawerOpen] = useState(false)
  const [mode, setMode] = useState<'email' | 'linkedin'>('email')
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
  const [isReplyOpen, setIsReplyOpen] = useState(false)

  // Add these helper functions
  // const getSenderDisplay = (email: CommunicationDetail) => {
  //   if (!email.sendFrom) return 'You' // Default to 'You' if sendFrom is undefined
  //   return email.isIncoming ? email.sendFrom.split('@')[0] : 'You'
  // }

  const parseEmailBody = (body: string, isScheduled: boolean = false) => {
    if (isScheduled) {
      const sanitizedHtml = DOMPurify.sanitize(body, {
        ALLOWED_TAGS: ['div', 'p', 'br', 'strong', 'em', 'i', 'b', 'u', 'a', 'ul', 'ol', 'li', 'img', 'span'],
        ALLOWED_ATTR: ['href', 'src', 'alt', 'style', 'dir', 'data-smartmail', 'class']
      })
      return <div dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />
    }

    try {
      // Create a temporary div to parse the HTML
      const parser = new DOMParser()

      // Clean up escaped characters
      let cleanedHtml = body.replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\"/g, '"')

      // Parse the HTML string
      const doc = parser.parseFromString(cleanedHtml, 'text/html')

      // Remove all gmail_quote elements and their contents
      const quoteElements = doc.querySelectorAll('.gmail_quote, .gmail_quote_container, blockquote')
      quoteElements.forEach(element => element.remove())

      // Get the first div[dir="auto"] if it exists
      const firstMessage = doc.querySelector('div[dir="auto"]')

      if (firstMessage) {
        const sanitizedHtml = DOMPurify.sanitize(firstMessage.innerHTML, {
          ALLOWED_TAGS: ['div', 'p', 'br', 'strong', 'em', 'i', 'b', 'u', 'a', 'ul', 'ol', 'li', 'img', 'span'],
          ALLOWED_ATTR: ['href', 'src', 'alt', 'style', 'dir', 'data-smartmail', 'class']
        })

        return <div dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />
      }

      return <div></div>
    } catch (error) {
      console.error('Error parsing email body:', error)
      return <div></div>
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
      if (mode === 'email') {
        console.log('threadId in handleSendReply', threadId)
        console.log('thread in handleSendReply', thread)
        console.log('content in handleSendReply', content)
        console.log('hashId in handleSendReply', hashId)

        await replyToEmailApi({
          threadId: hashId,
          reply: content
        })
      } else {
        // For LinkedIn, strip HTML tags and convert HTML entities
        const tempDiv = document.createElement('div')
        tempDiv.innerHTML = content
        const plainText = tempDiv.textContent || tempDiv.innerText || ''

        await replyToLinkedinApi({
          organizationLeadId: Number(threadId),
          message: plainText
        })
      }

      const newInteraction: InteractionType = {
        id: Date.now().toString(),
        type: mode === 'email' ? 'email' : 'REDACTED',
        direction: 'outgoing',
        content: content,
        createdAt: new Date().toISOString(),
        metadata: {
          subject: null,
          mailbox: thread?.type || '',
          classificationType: 'No Response'
        }
      }

      setInteractions(prev => [...prev, newInteraction])
      setEditorState(EditorState.createEmpty())
      setIsReplyOpen(false)

      setAlertState({
        open: true,
        message: `${mode === 'email' ? 'Email' : 'REDACTED'} sent successfully`,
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
      setAlertState({
        open: true,
        message: `Failed to send ${mode === 'email' ? 'email' : 'REDACTED'}. Please try again.`,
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
    viewType === 'scheduled' ? scheduledMessages.find(msg => mREDACTED === selectedId) : undefined

  const groupEmails = (emails: CommunicationDetail[]): EmailGroup[] => {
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
    const fetchThreadData = async () => {
      if (threadId) {
        // Convert threadId to number
        await fetchEmailsForThread(Number(threadId))
      }
    }

    fetchThreadData()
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
      console.log('Sm', scheduledMessage)
      return [
        {
          // type: 'group' as const,
          // messages: [
          //   {
          //     messageId: scheduledMessage.organizationLeadId.toString(),
          //     createdAt: scheduledMessage.sendingFrom,
          //     body: scheduledMessage.body,
          //     isIncoming: false,
          //     sendFrom: 'You',
          //     sentTo: scheduledMessage.sendingTo
          //   }
          // ] as CommunicationDetail[]
        }
      ] as EmailGroup[]
    }
    return groupEmails(currentEmailData)
  }, [currentEmailData, scheduledMessage, viewType, isLoadingThread])

  const renderEmailMessage = (email: CommunicationDetail, isLastMessage: boolean, hasCollapsedNext: boolean) => (
    <Box
      key={email.mailbox}
      ref={(element: HTMLDivElement | null) => {
        if (element) {
          emailRefs.current.set(email.mailbox, element)
          observerRef.current?.observe(element)
        }
      }}
      data-email-id={email.mailbox}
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
            alt={email.isIncoming ? thread?.name || 'Lead' : 'You'}
            sx={{
              width: 56,
              height: 56,
              mr: 2
            }}
          />
          <Box sx={{ flex: 1 }}>
            <Typography variant='subtitle2' color={email.isIncoming ? 'text.primary' : 'primary.main'}>
              {email.isIncoming ? thread?.name || 'Lead' : 'You'}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              via {email.type === 'email' ? 'Email' : 'REDACTED'}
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
          {parseEmailBody(email.body)}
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

  const toggleReply = () => {
    setIsReplyOpen(!isReplyOpen)
  }

  const renderReplySection = () => (
    <Box
      sx={{
        mt: 2,
        position: 'sticky',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        bgcolor: '#FAF8FE',
        borderRadius: '16px'
        // p: 2
      }}
    >
      {!isReplyOpen ? (
        // Collapsed state - show reply button
        <Button
          fullWidth
          onClick={toggleReply}
          startIcon={<SendHorizonal size={16} />}
          sx={{
            bgcolor: '#FFFFFF',
            border: '1px solid rgba(226, 232, 240, 0.8)',
            color: '#6B4E99',
            textTransform: 'none',
            py: 1.5,
            borderRadius: '12px',
            '&:hover': {
              bgcolor: '#FFFFFF',
              borderColor: '#6B4E99'
            }
          }}
        >
          Reply to this conversation
        </Button>
      ) : (
        // Expanded state - show full reply box
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            <Box
              sx={{
                border: '1px solid',
                borderColor: 'rgba(226, 232, 240, 0.8)',
                borderRadius: '12px',
                bgcolor: '#FFFFFF',
                overflow: 'hidden'
              }}
            >
              {/* Channel Selector */}
              <Box
                sx={{
                  display: 'flex',
                  gap: 1,
                  p: 2,
                  borderBottom: '1px solid',
                  borderColor: 'rgba(226, 232, 240, 0.8)',
                  bgcolor: '#F8FAFC'
                }}
              >
                <Button
                  size='small'
                  startIcon={<Mail size={16} />}
                  onClick={() => setMode('email')}
                  variant={mode === 'email' ? 'contained' : 'outlined'}
                  sx={{}}
                >
                  Reply via Email
                </Button>
                <Button
                  size='small'
                  startIcon={<Linkedin size={16} />}
                  onClick={() => setMode('linkedin')}
                  variant={mode === 'linkedin' ? 'contained' : 'outlined'}
                  sx={{}}
                >
                  Reply on LinkedIn
                </Button>
                <IconButton
                  onClick={toggleReply}
                  size='small'
                  sx={{
                    ml: 'auto',
                    color: 'text.secondary',
                    '&:hover': { color: 'text.primary' }
                  }}
                >
                  <X size={16} />
                </IconButton>
              </Box>

              {/* Rest of the existing reply box content */}
              <Box sx={{ px: 2, pt: 2 }}>
                <Editor
                  editorState={editorState}
                  onEditorStateChange={handleEditorChange}
                  toolbar={{
                    options: ['inline', 'list', 'link'],
                    inline: {
                      options: ['bold', 'italic', 'underline'],
                      bold: { className: 'bordered-option-classname' },
                      italic: { className: 'bordered-option-classname' },
                      underline: { className: 'bordered-option-classname' }
                    },
                    link: {
                      showOpenOptionOnHover: true
                    }
                  }}
                  editorStyle={{
                    minHeight: '120px',
                    maxHeight: '300px',
                    padding: '0 8px',
                    fontSize: '14px',
                    lineHeight: '1.5',
                    overflowY: 'auto'
                  }}
                  toolbarStyle={{
                    border: 'none',
                    borderTop: '1px solid rgba(226, 232, 240, 0.8)',
                    marginTop: '12px',
                    padding: '8px 0'
                  }}
                  placeholder='Write your reply here...'
                />
              </Box>

              {/* Action Buttons */}
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  p: 2,
                  borderTop: '1px solid rgba(226, 232, 240, 0.8)',
                  bgcolor: '#F8FAFC'
                }}
              >
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <IconButton
                    size='small'
                    sx={{
                      color: 'text.secondary',
                      '&:hover': { color: 'text.primary' }
                    }}
                  >
                    <Paperclip size={18} />
                  </IconButton>
                  <IconButton
                    size='small'
                    sx={{
                      color: 'text.secondary',
                      '&:hover': { color: 'text.primary' }
                    }}
                  >
                    <Image size={18} />
                  </IconButton>
                </Box>

                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    variant='outlined'
                    size='small'
                    onClick={() => setIsLeadDrawerOpen(true)}
                    sx={{
                      textTransform: 'none',
                      px: 3,
                      py: 1,
                      borderRadius: '8px',
                      borderColor: 'rgba(226, 232, 240, 0.8)',
                      color: 'text.secondary',
                      '&:hover': {
                        borderColor: 'text.primary',
                        bgcolor: 'transparent'
                      }
                    }}
                  >
                    Lead Details
                  </Button>

                  <Button
                    variant='contained'
                    size='small'
                    onClick={handleSendReply}
                    disabled={isSending}
                    startIcon={isSending ? <CircularProgress size={16} color='inherit' /> : <SendHorizonal size={16} />}
                    sx={{
                      textTransform: 'none',
                      px: 3,
                      py: 1,
                      borderRadius: '8px',
                      bgcolor: '#6B4E99',
                      '&:hover': {
                        bgcolor: '#5B4183'
                      },
                      '&:disabled': {
                        bgcolor: 'rgba(107, 78, 153, 0.5)'
                      }
                    }}
                  >
                    {isSending ? 'Sending...' : 'Send'}
                  </Button>
                </Box>
              </Box>
            </Box>
          </motion.div>
        </motion.div>
      )}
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

  // Add this helper function to format the date
  const formatInteractionDate = (date: string) => {
    const now = new Date()
    const interactionDate = new Date(date)
    const diffInDays = Math.floor((now.getTime() - interactionDate.getTime()) / (1000 * 60 * 60 * 24))

    if (diffInDays > 2) {
      // Format as date and time for older interactions
      return interactionDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    // Use formatDistanceToNow for recent interactions
    return formatDistanceToNow(interactionDate, { addSuffix: true })
  }

  // Update the expand/collapse animations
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
                    key={`${email.mailbox}-${currentThreadId}`}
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
    const transformedInteractions: InteractionType[] =
      viewType === 'scheduled'
        ? [
            {
              id: '0',
              type: mapCommunicationType(scheduledMessage?.type || 'email'),
              direction: 'outgoing' as const,
              content: scheduledMessage?.content || '', // Access content directly
              createdAt: scheduledMessage?.estimaatedSendingFromTime || new Date().toISOString(),
              estimatedTime: scheduledMessage?.estimaatedSendingToTime || '',
              metadata: {
                subject: scheduledMessage?.subject || '',
                mailbox: scheduledMessage?.to || ''
                // sendingTime: scheduledMessage?.estimaatedSendingFromTime
              }
            }
          ]
        : emailData
            .map((comm, index) => {
              const isLinkedIn = comm.type.toLowerCase().includes('linkedin')

              return {
                id: `${index}`,
                type: mapCommunicationType(comm.type),
                direction: comm.isIncoming ? ('incoming' as const) : ('outgoing' as const),
                content: comm.body || '',
                createdAt: comm.createdAt || new Date().toISOString(),
                metadata: {
                  subject: comm.subject || '',
                  mailbox: comm.mailbox || '',
                  classificationType: comm.classificationType || '',
                  linkedInAccountName: isLinkedIn ? comm.linkedInAccountName : undefined
                }
              }
            })
            .sort((a, b) => {
              // Sort by createdAt timestamp
              const dateA = new Date(a.createdAt || '').getTime()
              const dateB = new Date(b.createdAt || '').getTime()
              return dateA - dateB // This will sort from oldest to newest
            })

    setInteractions(transformedInteractions)
  }, [emailData, viewType])

  // Update the mapCommunicationType function to ensure it returns valid types
  const mapCommunicationType = (type: string): InteractionType['type'] => {
    const mappedType = type.toLowerCase()

    switch (mappedType) {
      case 'email':
        return 'email'
      case 'linkedin_message':
      case 'linkedin':
        return 'linkedin_message'
      case 'linkedin_connection_message':
      case 'linkedin_connect':
        return 'linkedin_connection_message'
      default:
        console.log('Defaulting to email for type:', type)
        return 'email'
    }
  }

  const renderHeader = () => (
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
      <Typography variant='h6'>{thread?.name || 'Thread Details'}</Typography>
      <IconButton onClick={onClose} sx={{ ml: 'auto' }}>
        <X />
      </IconButton>
    </Box>
  )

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
            // pt: 10,
            maxWidth: '100%',
            height: viewType === 'scheduled' ? '100%' : '80vh',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* Main scrollable content area */}
          <Box
            sx={{
              flex: 1,
              overflowY: 'auto',
              scrollBehavior: 'smooth',
              msOverflowStyle: 'none',
              scrollbarWidth: 'none',
              '&::-webkit-scrollbar': {
                display: 'none'
              },
              willChange: 'transform',
              transform: 'translateZ(0)',
              WebkitOverflowScrolling: 'touch',
              mt: 2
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
                  {interactions.map(interaction => (
                    <motion.div
                      key={interaction.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.2 }}
                    >
                      <TimelineInteraction key={interaction.id} viewType={viewType} interaction={interaction} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </Timeline>
            )}
          </Box>

          {/* Fixed reply section */}
          {viewType !== 'scheduled' ? (
            <Box sx={{ flexShrink: 0 }}>{renderReplySection()}</Box>
          ) : (
            <Box sx={{ flexShrink: 0 }}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    p: 4,
                    mt: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    bgcolor: '#f8f9fa'
                  }}
                >
                  <Typography variant='body1' color='text.primary' align='center'>
                    This is a scheduled message that will be sent automatically at the specified time.
                  </Typography>
                </Box>
              </motion.div>
            </Box>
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
          leadId={thread?.organizationLeadId}
        />
      </motion.div>
    </AnimatePresence>
  )
}

export default EmailDetails
