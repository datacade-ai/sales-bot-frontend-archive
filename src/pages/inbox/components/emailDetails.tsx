import React from 'react'
import { Box, Paper, Typography, Divider, Avatar, Chip, useTheme } from '@mui/material'
import { motion } from 'framer-motion'
import { useInbox } from 'src/context/inbox/InboxContext'
import DOMPurify from 'dompurify'
import { formatDistanceToNow } from 'date-fns'

interface EmailDetailsProps {
  threadId: string
  onClose: () => void
}

const EmailDetails: React.FC<EmailDetailsProps> = ({ threadId, onClose }) => {
  const { emailData, emailThreads } = useInbox()
  const theme = useTheme()

  const thread = emailThreads.find(t => t.threadId === threadId)

  const sanitizeHtml = (html: string): string => {
    return DOMPurify.sanitize(html)
  }

  const parseEmailBody = (body: string): string => {
    if (typeof body !== 'string') {
      console.error('Email body is not a string:', body)
      return ''
    }

    let decodedBody = body
    try {
      decodedBody = atob(body)
    } catch (e) {
      // If decoding fails, assume it's already decoded
    }

    const lines = decodedBody.split('\n')
    let parsedBody = []
    let isQuotedContent = false

    for (const line of lines) {
      if (line.match(/^On .* wrote:$/) || line.match(/^>/) || isQuotedContent) {
        isQuotedContent = true
        continue
      }

      if (line.match(/^(Regards|Sincerely|Best|Cheers|Thanks)/i)) {
        break
      }

      parsedBody.push(line)
    }

    return parsedBody.join('\n').trim()
  }

  const getSenderDisplay = (email: any) => {
    if (email.thread?.sentTo) {
      return email.thread.sentTo
    }
    return email.from || 'No sender information'
  }

  const getAvatarLetter = (email: any) => {
    const senderDisplay = getSenderDisplay(email)
    return senderDisplay.charAt(0).toUpperCase()
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <Paper
        elevation={3}
        sx={{
          p: 4,
          mb: 3,
          maxWidth: 800,
          mx: 'auto',
          borderRadius: 2,
          bgcolor: theme.palette.background.paper,
          color: theme.palette.text.primary
        }}
      >
        {thread && (
          <Box sx={{ mb: 4 }}>
            <Typography variant='h5' fontWeight='bold' sx={{ mb: 2 }}>
              {thread.subject}
            </Typography>
            <Typography variant='subtitle1' color='text.secondary' sx={{ mb: 2 }}>
              {`${thread.firstName} ${thread.lastName} <${thread.email}>`}
            </Typography>
          </Box>
        )}
        {emailData.map((email, index) => (
          <Box key={email.messageId} sx={{ mb: 4 }}>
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
            <Typography
              variant='body1'
              component='div'
              sx={{
                mb: 2,
                p: 2,
                bgcolor: theme.palette.action.hover,
                borderRadius: 1,
                '& a': { color: theme.palette.primary.main, textDecoration: 'none' },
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
