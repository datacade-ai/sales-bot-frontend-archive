import React, { useEffect, useState, useMemo } from 'react'
import parse, { HTMLReactParserOptions, Element } from 'html-react-parser'
import DOMPurify from 'dompurify'
import { Box, Typography, useTheme, Avatar, Chip, Paper, Divider, Button } from '@mui/material'
import { formatDistanceToNow } from 'date-fns'
import { motion, AnimatePresence } from 'framer-motion'
import { useInbox } from 'src/context/inbox/InboxContext'
import { EmailMessage } from 'src/services/inbox/inbox.service'
import { EditorState, convertToRaw } from 'draft-js'
import dynamic from 'next/dynamic'
import draftToHtml from 'draftjs-to-html'
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css'
import { replyToEmailApi } from 'src/services/inbox/inbox.service'
import { domToReact } from 'html-react-parser'
import { decodeEmailBody } from 'src/context/inbox/InboxContext'

// Dynamically import the Editor component
const Editor = dynamic(() => import('react-draft-wysiwyg').then(mod => mod.Editor), { ssr: false })

// Define the EmailDetailsProps interface
interface EmailDetailsProps {
  threadId: string
  subject: string
  onClose: () => void
}

interface EmailGroup {
  type: 'single' | 'group' | 'collapsed';
  messages: EmailMessage[];
  count?: number;
}

const EmailDetails: React.FC<EmailDetailsProps> = ({ threadId, subject, onClose }) => {
  const { emailData, emailThreads, markEmailAsRead } = useInbox()
  const theme = useTheme()
  const [editorState, setEditorState] = useState(EditorState.createEmpty())
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 0);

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
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getSenderDisplay = (email: EmailMessage): string => {
    return email.isIncoming ? threadReceiver : threadSender
  }

  const getReceiverDisplay = (email: EmailMessage): string => {
    return email.isIncoming ? threadSender: threadReceiver
  }

  const getAvatarLetter = (email: EmailMessage): string => {
    const senderDisplay = getSenderDisplay(email)
    return senderDisplay ? senderDisplay.charAt(0).toUpperCase() : '?'
  }

  const sanitizeHtml = (html: string): string => {
    return DOMPurify.sanitize(html)
  }

  const parseEmailBody = (body: string, isFirstEmail: boolean): React.ReactNode => {
    if (typeof body !== 'string') {
      console.error('Email body is not a string:', body)
      return ''
    }

    // Sanitize the HTML content
    const sanitizedHtml = DOMPurify.sanitize(body, {
      ALLOWED_TAGS: ['div', 'p', 'br', 'strong', 'em', 'u', 'a', 'ul', 'ol', 'li', 'img', 'span', 'blockquote'],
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
          // Handle links
          if (domNode.name === 'a' && domNode.attribs && domNode.attribs.href) {
            return (
              <a
                href={domNode.attribs.href}
                target="_blank"
                rel="noopener noreferrer"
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
      return [{
        type: 'group',
        messages: emails
      }];
    }

    // For 2 emails, show first and last
    if (emails.length === 2) {
      return [{
        type: 'group',
        messages: emails
      }];
    }

    // For 3 emails, show first, last, and second last
    if (emails.length === 3) {
      return [{
        type: 'group',
        messages: emails
      }];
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
      ];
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
      ];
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
      ];
    }
  };

  // Update groupedEmails when window size changes
  const groupedEmails = useMemo(() => groupEmails(emailData), [emailData, windowWidth]);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <Paper
        elevation={3}
        sx={{
          py: 3,
          px: 4,
          my: 3,
          maxWidth: 1000,
          mx: 'auto',
          borderRadius: 2,
          bgcolor: theme.palette.primary.white,
          color: theme.palette.text.primary
        }}
      >
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold',paddingBottom:'30px',paddingTop:'30px' }}>
          {subject}
        </Typography>
        {groupedEmails.map((group, groupIndex) => (
          <React.Fragment key={groupIndex}>
            {group.type === 'collapsed' && isCollapsed ? (
              <Box
                onClick={() => setIsCollapsed(false)}
                sx={{
                  py: 2,
                  px: 3,
                  my: 2,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 1,
                  bgcolor: theme.palette.action.hover,
                  '&:hover': {
                    bgcolor: theme.palette.action.selected
                  }
                }}
              >
                <Typography color="primary">
                  {group.count} more emails
                </Typography>
              </Box>
            ) : (
              <AnimatePresence>
                {group.messages.map((email, index) => (
                  <motion.div
                    key={email.messageId}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <Box sx={{ mb: 4, bgcolor: theme.palette.primary.white }}>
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
                          <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
                            To: {getReceiverDisplay(email)}
                          </Typography>
                          
                        </Box>
                        <Chip
                          label={email.isIncoming ? 'Received' : 'Sent'}
                          color={email.isIncoming ? 'primary' : 'success'}
                          size='small'
                          // sx={{  }}
                        />
                      </Box>
                      <Typography variant='caption' color='text.secondary' sx={{ float: 'right',marginTop:'-20px' }}>
                        {formatDistanceToNow(new Date(email.createdAt), { addSuffix: true })}
                      </Typography>
                      <Box
                        sx={{
                          mt: 4,
                          mb: 2,
                          p: 2,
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
                      {index < group.messages.length - 1 && <Divider sx={{ my: 3 }} />}
                    </Box>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </React.Fragment>
        ))}
        {/* Add collapse button when expanded */}
        <AnimatePresence>
          {!isCollapsed && emailData.length > 3 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Box
                onClick={() => setIsCollapsed(true)}
                sx={{
                  py: 2,
                  px: 3,
                  my: 2,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 1,
                  bgcolor: theme.palette.action.hover,
                  '&:hover': {
                    bgcolor: theme.palette.action.selected
                  }
                }}
              >
                <Typography color="primary">
                  Collapse conversation
                </Typography>
              </Box>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Add reply field using Draft.js */}
        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Reply</Typography>
          <Box
            sx={{
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 1,
              mb: 2,
              '.rdw-editor-main': {
                minHeight: 100,
                maxHeight: 300,
                overflow: 'auto',
                padding: '0 1rem'
              },
              '.rdw-editor-toolbar': {
                border: 'none',
                borderBottom: `1px solid ${theme.palette.divider}`,
                marginBottom: 0,
                padding: '0.5rem'
              }
            }}
          >
            <Editor
              editorState={editorState}
              onEditorStateChange={handleEditorChange}
              toolbar={{
                options: ['inline', 'list', 'link', 'emoji'],
                inline: {
                  options: ['bold', 'italic', 'underline'],
                },
                list: {
                  options: ['unordered', 'ordered'],
                },
              }}
            />
          </Box>
          <Button variant="contained" color="primary" onClick={handleSendReply}  >
            Send
          </Button>
        </Box>
      </Paper>
    </motion.div>
  )
}

export default EmailDetails
