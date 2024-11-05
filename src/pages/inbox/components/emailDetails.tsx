import React, { useEffect, useState, useMemo } from 'react'
import parse, { HTMLReactParserOptions, Element } from 'html-react-parser'
import DOMPurify from 'dompurify'
import { Box, Typography, useTheme, Avatar, Chip, Paper, Divider, Button } from '@mui/material'
import { formatDistanceToNow } from 'date-fns'
import { motion, AnimatePresence } from 'framer-motion'
import { useInbox } from 'src/context/inbox/InboxContext'
import { EmailMessage } from 'src/services/inbox/inbox.service'
import { EditorState, convertToRaw, ContentState } from 'draft-js'
import dynamic from 'next/dynamic'
import draftToHtml from 'draftjs-to-html'
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css'
import { replyToEmailApi } from 'src/services/inbox/inbox.service'
import { domToReact } from 'html-react-parser'
import { decodeEmailBody } from 'src/context/inbox/InboxContext'
import { SendHorizonal } from 'lucide-react'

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
  isRead: boolean // Added isRead property
}

// Define the EmailDetailsProps interface
interface EmailDetailsProps {
  thread?: InboxThreadType
  threadId: string
  subject: string
  onClose: () => void
}

interface EmailGroup {
  type: 'single' | 'group' | 'collapsed'
  messages: EmailMessage[]
  count?: number
}

const EmailDetails: React.FC<EmailDetailsProps> = ({ thread, threadId, subject, onClose }) => {
  const { emailData, emailThreads, markEmailAsRead } = useInbox()
  const theme = useTheme()
  const [editorState, setEditorState] = useState(EditorState.createEmpty())
  const [isCollapsed, setIsCollapsed] = useState(true)
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 0)

  // Define threadSender and threadReceiver here
  const firstEmail = emailData[0]
  const threadSender = firstEmail ? firstEmail.sendFrom : ''
  const threadReceiver = firstEmail ? firstEmail.sentTo : ''

  useEffect(() => {
    const markAsRead = async () => {
      try {
        await markEmailAsRead(threadId)
      } catch (error) {
        console.error('Error marking email as read:', error)
      }
    }

    markAsRead()
  }, [threadId])

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth)
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    if (thread?.firstName) {
      const initialContent = EditorState.createWithContent(ContentState.createFromText(`Dear ${thread.firstName},\n\n`))
      setEditorState(initialContent)
    }
  }, [thread?.firstName])

  const getSenderDisplay = (email: EmailMessage): string => {
    console.log('email', email)
    console.log('threadReceiver', threadReceiver)
    return email.isIncoming ? threadReceiver : 'You'
  }

  const getEmailSubtext = (email: EmailMessage): string => {
    return email.isIncoming ? 'Go ahead, share what you have in mind with me.' : email.sendFrom
  }

  const getReceiverDisplay = (email: EmailMessage): string => {
    return email.isIncoming ? threadSender : threadReceiver
  }

  const getAvatarLetter = (email: EmailMessage): string => {
    const senderDisplay = getSenderDisplay(email)
    return senderDisplay ? senderDisplay.charAt(0).toUpperCase() : '?'
  }

  const sanitizeHtml = (html: string): string => {
    return DOMPurify.sanitize(html, {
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
  }

  const parseEmailBody = (body: string, isFirstEmail: boolean): React.ReactNode => {
    if (typeof body !== 'string') {
      console.error('Email body is not a string:', body)
      return ''
    }

    // Sanitize the HTML content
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

    // Create a temporary DOM element to parse the HTML
    const parser = new DOMParser()
    const doc = parser.parseFromString(sanitizedHtml, 'text/html')

    // Remove quoted content (gmail_quote class)
    const quotedContent = doc.querySelectorAll('.gmail_quote')
    quotedContent.forEach(element => element.remove())

    // Get the first meaningful content
    let contentToRender = ''
    const firstDiv = doc.querySelector('div')
    if (firstDiv) {
      // Remove signature if present
      const signature = firstDiv.querySelector('[data-smartmail="gmail_signature"]')
      if (signature) {
        signature.remove()
      }
      contentToRender = firstDiv.innerHTML
    }

    // Parse options
    const options: HTMLReactParserOptions = {
      replace: domNode => {
        if (domNode instanceof Element) {
          // Handle text formatting
          if (['b', 'strong'].includes(domNode.name)) {
            return <strong>{domToReact(domNode.children as any, options)}</strong>
          }
          if (['i', 'em'].includes(domNode.name)) {
            return <em>{domToReact(domNode.children as any, options)}</em>
          }
          if (domNode.name === 'u') {
            return <u>{domToReact(domNode.children as any, options)}</u>
          }

          // Handle links
          if (domNode.name === 'a' && domNode.attribs && domNode.attribs.href) {
            return (
              <a
                href={domNode.attribs.href}
                target='_blank'
                rel='noopener noreferrer'
                style={{ color: theme.palette.primary.main, textDecoration: 'none' }}
              >
                {domToReact(domNode.children as any, options)}
              </a>
            )
          }
          // Handle images
          if (domNode.name === 'img') {
            return (
              <img
                src={domNode.attribs.src}
                alt={domNode.attribs.alt || ''}
                style={{ maxWidth: '100%', height: 'auto' }}
              />
            )
          }
        }
      }
    }

    // Parse the cleaned HTML
    return parse(contentToRender || sanitizedHtml, options)
  }

  const renderEmailBody = (email: any) => {
    const bodyText = email.bodyText

    if (!bodyText) {
      return (
        <Typography paragraph color='textSecondary'>
          No content available.
        </Typography>
      )
    }

    // Sanitize and render HTML content
    const sanitizedBodyText = DOMPurify.sanitize(bodyText)

    return <Box dangerouslySetInnerHTML={{ __html: sanitizedBodyText }} />
  }

  const handleEditorChange = (state: EditorState) => {
    setEditorState(state)
  }

  const handleSendReply = async () => {
    const htmlContent = draftToHtml(convertToRaw(editorState.getCurrentContent()))
    try {
      await replyToEmailApi({
        threadId,
        reply: htmlContent
      })
      console.log('Reply sent successfully')
      // You might want to update the UI here, e.g., clear the editor, refresh the thread, etc.
      setEditorState(EditorState.createEmpty())
    } catch (error) {
      console.error('Error sending reply:', error)
      // Handle the error, e.g., show an error message to the user
    }
  }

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

  // Update groupedEmails when window size changes
  const groupedEmails = useMemo(() => groupEmails(emailData), [emailData, windowWidth])

  const renderEmailMessage = (email: EmailMessage, isLastMessage: boolean, hasCollapsedNext: boolean) => (
    <Box
      sx={{
        mb: 3,
        bgcolor: 'white',
        borderRadius: 1
      }}
    >
      {/* Message header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 1.5,
          mb: 2
        }}
      >
        {email.isIncoming ? (
          <Avatar
            src={thread?.photoURL}
            sx={{
              width: 30,
              height: 30,
              fontSize: '14px'
            }}
          >
            {getAvatarLetter(email)}
          </Avatar>
        ) : (
          <Avatar
            sx={{
              width: 30,
              height: 30,
              fontSize: '14px',
              bgcolor: theme.palette.grey[200],
              color: theme.palette.grey[700]
            }}
          >
            Y
          </Avatar>
        )}
        <Box sx={{ flex: 1 }}>
          {/* <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}> */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <Typography variant='body2' color='primary.black' sx={{ fontWeight: 500 }}>
              {getSenderDisplay(email)}
            </Typography>
            <Typography variant='caption' color='primary.black'>
              {formatDistanceToNow(new Date(email.createdAt), { addSuffix: true })}
            </Typography>
          </Box>
          {/* <Typography variant='caption' color='primary.black'>
            {getEmailSubtext(email)}
          </Typography> */}
          <Typography variant='caption' color='primary.black'>
            {email.sendFrom}
          </Typography>
        </Box>
      </Box>

      {/* Message content with vertical line */}
      <Box sx={{ display: 'flex' }}>
        <Box
          sx={{
            width: '2px',
            bgcolor: theme.palette.divider,
            ml: '16px',
            mr: '24px'
          }}
        />
        <Box
          sx={{
            flex: 1,
            pb: 3,
            borderBottom: hasCollapsedNext ? 'none' : isLastMessage ? 'none' : '1px solid',
            borderColor: 'divider'
          }}
        >
          {parseEmailBody(email.body, false)}
        </Box>
      </Box>
    </Box>
  )

  // Update the collapsed messages section
  const renderCollapsedSection = (count: number) => (
    <Box
      onClick={() => setIsCollapsed(false)}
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
            // borderTop: 'none',
          }}
        >
          <Typography variant='body2' color='primary' fontWeight={500} sx={{ fontSize: '16px' }}>
            {count}
          </Typography>
        </Box>
        <div style={{ flex: 1, borderTop: '1px solid', borderColor: '#e0e0e0', marginLeft: 5 }} />
      </div>
      <Button
        size='small'
        sx={{
          ml: 2,
          textTransform: 'none',
          color: 'primary.main'
        }}
        onClick={e => {
          e.stopPropagation()
          setIsCollapsed(false)
        }}
      ></Button>
    </Box>
  )

  // Add a collapse button when expanded
  const renderExpandedControls = () => (
    <Box
      sx={{
        my: 2,
        display: 'flex',
        justifyContent: 'center'
      }}
    >
      <Button
        size='small'
        sx={{
          textTransform: 'none',
          color: 'primary.white',
          bgcolor: 'primary.main',
          '&:hover': {
            bgcolor: 'primary.main'
          },
          borderRadius: 5
        }}
        onClick={() => setIsCollapsed(true)}
      >
        Collapse
      </Button>
    </Box>
  )

  // Update the reply section to match design
  const renderReplySection = () => (
    <Box sx={{ mt: 2, borderRadius: 3 }}>
      <Box
        sx={{
          // p: 2,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 3
        }}
      >
        <div style={{ backgroundColor: '#F2F6FC', padding: 10, borderRadius: '25px 25px 0 0' }}>
          <Typography variant='body2' color='primary.black' fontWeight={500} sx={{ pl: 4, my: 2 }}>
            {/* Dear {threadReceiver.split('@')[0]}, */}
            {/* Dear {thread?.firstName}, */}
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
              // marginBottom: '50px'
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
          />
        </Box>
        <Box
          sx={{
            mt: 2,
            display: 'flex',
            justifyContent: 'flex-end',
            borderTop: '1px solid',
            borderColor: 'divider',
            py: 3
          }}
        >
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
              }
            }}
            onClick={handleSendReply}
            endIcon={<SendHorizonal size={20} />}
          >
            Send
          </Button>
        </Box>
      </Box>
    </Box>
  )

  // Add this useEffect to scroll to bottom on render
  useEffect(() => {
    const scrollTimeout = setTimeout(() => {
      const container = document.querySelector('.email-details-container')
      if (container) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: 'smooth'
        })
      }
    }, 100) // 100ms delay

    return () => clearTimeout(scrollTimeout) // Cleanup timeout
  }, [emailData])

  return (
    <Box
      className='email-details-container'
      sx={{
        maxWidth: '100%',
        height: '100vh',
        p: 3,
        overflowY: 'auto',
        scrollBehavior: 'smooth',
        // Hide scrollbar for Chrome, Safari and Opera
        '&::-webkit-scrollbar': {
          display: 'none'
        },
        // Hide scrollbar for IE, Edge and Firefox
        msOverflowStyle: 'none', // IE and Edge
        scrollbarWidth: 'none' // Firefox
      }}
    >
      {/* <Box sx={{ mb: 4 }}>
        <Typography variant='h6' color='primary.black' sx={{ mb: 1 }}>
          {subject}
        </Typography>
      </Box> */}

      {groupedEmails.map((group, index) => (
        <React.Fragment key={index}>
          {group.type === 'collapsed' ? (
            isCollapsed ? (
              renderCollapsedSection(group.count || 0)
            ) : (
              <>
                {group.messages.map((email, emailIndex) =>
                  renderEmailMessage(
                    email,
                    index === groupedEmails.length - 1 && emailIndex === group.messages.length - 1,
                    groupedEmails[index + 1]?.type === 'collapsed' && isCollapsed
                  )
                )}
                {renderExpandedControls()}
              </>
            )
          ) : (
            group.messages.map((email, emailIndex) =>
              renderEmailMessage(
                email,
                index === groupedEmails.length - 1 && emailIndex === group.messages.length - 1,
                groupedEmails[index + 1]?.type === 'collapsed' && isCollapsed
              )
            )
          )}
        </React.Fragment>
      ))}
      {renderReplySection()}
    </Box>
  )
}

export default EmailDetails
