import React, { useEffect } from 'react'
import parse, { HTMLReactParserOptions, Element } from 'html-react-parser'
import DOMPurify from 'dompurify'
import { Box, Typography, useTheme, Avatar, Chip, Paper, Divider } from '@mui/material'
import { formatDistanceToNow } from 'date-fns'
import { motion } from 'framer-motion'
import { useInbox } from 'src/context/inbox/InboxContext'
import { EmailMessage } from 'src/services/inbox/inbox.service'

const decodeHTMLEntities = (text: string): string => {
  const textArea = document.createElement('textarea')
  textArea.innerHTML = text
  return textArea.value
}

interface EmailDetailsProps {
  threadId: string
  onClose: () => void
}

const EmailDetails: React.FC<EmailDetailsProps> = ({ threadId, onClose }) => {
  const { emailData, emailThreads, markEmailAsRead } = useInbox()
  const theme = useTheme()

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

  const thread = emailThreads.find(t => t.threadId === threadId)
  const initialMessage = emailData[0]

  const getSenderDisplay = (email: EmailMessage): string => {
    return email.isIncoming ? initialMessage.sentTo : initialMessage.sendFrom
  }

  const getReceiverDisplay = (email: EmailMessage): string => {
    return email.isIncoming ? initialMessage.sendFrom : initialMessage.sentTo
  }

  const getAvatarLetter = (email: EmailMessage): string => {
    const senderDisplay = getSenderDisplay(email)
    return senderDisplay ? senderDisplay.charAt(0).toUpperCase() : '?'
  }

  const sanitizeHtml = (html: string): string => {
    return DOMPurify.sanitize(html)
  }

  const parseEmailBody = (body: string, isInitial: boolean): React.ReactNode => {
    if (typeof body !== 'string') {
      console.error('Email body is not a string:', body)
      return ''
    }

    let contentToRender: string

    if (isInitial) {
      contentToRender = body
    } else {
      // Extract content before <div class="gmail_quote">
      const parts = body.split('<div class="gmail_quote">')
      contentToRender = parts[0]
    }

    // Decode HTML entities
    contentToRender = decodeHTMLEntities(contentToRender)

    // Sanitize the HTML content
    const sanitizedHtml = DOMPurify.sanitize(contentToRender, {
      ALLOWED_TAGS: ['div', 'p', 'br', 'strong', 'em', 'u', 'a', 'ul', 'ol', 'li', 'img', 'span'],
      ALLOWED_ATTR: ['href', 'src', 'alt', 'style', 'dir', 'data-smartmail']
    })

    // Parse options
    const options: HTMLReactParserOptions = {
      replace: domNode => {
        if (domNode instanceof Element && domNode.attribs) {
          // Handle links
          if (domNode.name === 'a' && domNode.attribs.href) {
            domNode.attribs.target = '_blank'
            domNode.attribs.rel = 'noopener noreferrer'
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

    // Parse the sanitized HTML
    return parse(sanitizedHtml, options)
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

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <Paper
        elevation={3}
        sx={{
          py: 3,
          px: 4,
          my: 3,

          maxWidth: 800,
          mx: 'auto',
          borderRadius: 2,
          // bgcolor: theme.palette.primary.white,
          bgcolor: theme.palette.primary.white,
          color: theme.palette.text.primary
        }}
      >
        {thread && (
          <Box sx={{ mb: 4 }}>
            <Typography variant='h5' fontWeight='bold' sx={{ mb: 2 }}>
              {thread.subject}
            </Typography>
          </Box>
        )}
        {emailData.map((email, index) => (
          <Box key={email.messageId} sx={{ mb: 4, bgcolor: theme.palette.primary.white }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Avatar
                sx={{
                  bgcolor: theme.palette.primary.main,
                  mr: 2,
                  width: 48,
                  height: 48
                }}
              >
                {getAvatarLetter(email)}
              </Avatar>
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant='subtitle1' fontWeight='bold'>
                  {getSenderDisplay(email)}
                </Typography>
                <Typography variant='caption' color='text.secondary'>
                  {formatDistanceToNow(new Date(email.createdAt), { addSuffix: true })}
                </Typography>
              </Box>
              <Chip
                label={email.isIncoming ? 'Received' : 'Sent'}
                color={email.isIncoming ? 'primary' : 'secondary'}
                size='small'
                sx={{ ml: 2 }}
              />
            </Box>
            <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
              To: {getReceiverDisplay(email)}
            </Typography>
            <Box
              sx={{
                mt: 4,
                mb: 2,
                p: 2,
                // bgcolor: theme.palette.action.hover,
                bgcolor: theme.palette.primary.white,
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: 1,
                '& a': { color: theme.palette.primary.main, textDecoration: 'none' },
                '& p': { mt: 1, mb: 1 },
                '& img': { maxWidth: '100%', height: 'auto' },
                '& div': { whiteSpace: 'pre-wrap' }
              }}
            >
              {parseEmailBody(email.body, index === 0)}
            </Box>
            {index < emailData.length - 1 && <Divider sx={{ my: 3 }} />}
          </Box>
        ))}
      </Paper>
    </motion.div>
  )
}

export default EmailDetails
