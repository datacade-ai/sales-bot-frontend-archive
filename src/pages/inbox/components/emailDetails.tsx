import React from 'react'
import { Box, Paper, Typography, Divider, Avatar, Chip } from '@mui/material'
import { motion } from 'framer-motion'
import { useInbox } from 'src/context/inbox/InboxContext'
import DOMPurify from 'dompurify'
// import { Mail as MailIcon } from '@mui/icons-material'

interface EmailDetailsProps {
  threadId: string
  onClose: () => void
}

const EmailDetails: React.FC<EmailDetailsProps> = ({ threadId, onClose }) => {
  const { emailData } = useInbox()

  const sanitizeHtml = (html: string): string => {
    return DOMPurify.sanitize(html)
  }

  const parseEmailBody = (body: string): string => {
    if (typeof body !== 'string') {
      console.error('Email body is not a string:', body)
      return ''
    }

    // Decode the base64 content if necessary
    let decodedBody = body
    try {
      decodedBody = atob(body)
    } catch (e) {
      // If decoding fails, assume it's already decoded
    }

    // Split the body into lines
    const lines = decodedBody.split('\n')
    let parsedBody = []
    let isQuotedContent = false

    for (const line of lines) {
      // Check for the start of quoted content
      if (line.match(/^On .* wrote:$/) || line.match(/^>/) || isQuotedContent) {
        isQuotedContent = true
        continue
      }

      // Check for signature-like lines
      if (line.match(/^(Regards|Sincerely|Best|Cheers|Thanks)/i)) {
        break
      }

      // Add non-quoted lines to our parsed body
      parsedBody.push(line)
    }

    return parsedBody.join('\n').trim()
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <Paper elevation={3} sx={{ p: 4, mb: 3, maxWidth: 800, mx: 'auto', borderRadius: 2 }}>
        {emailData.map((email, index) => (
          <Box key={email.messageId} sx={{ mb: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>{/* <MailIcon /> */}</Avatar>
              <Box>
                <Typography variant='h6' fontWeight='bold'>
                  {email.thread?.sentTo || 'Unknown Sender'}
                </Typography>
                <Typography variant='caption' color='text.secondary'>
                  {new Date(email.createdAt).toLocaleString()}
                </Typography>
              </Box>
              <Chip
                label={email.isIncoming ? 'Received' : 'Sent'}
                color={email.isIncoming ? 'primary' : 'secondary'}
                size='small'
                sx={{ ml: 'auto' }}
              />
            </Box>
            <Typography
              variant='body1'
              component='div'
              sx={{
                mb: 2,
                p: 2,
                bgcolor: 'background.paper',
                borderRadius: 1,
                '& a': { color: 'primary.main', textDecoration: 'none' },
                '& p': { mt: 1, mb: 1 }
              }}
            >
              <div
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(parseEmailBody(email.body))
                }}
              />
            </Typography>
            {index < emailData.length - 1 && <Divider sx={{ my: 3 }} />}
          </Box>
        ))}
      </Paper>
    </motion.div>
  )
}

export default EmailDetails
