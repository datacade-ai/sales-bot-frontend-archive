import React, { useState } from 'react'
import { Box, Paper, Typography, Avatar, TextField, Button, IconButton, Divider } from '@mui/material'
import { FiX, FiSend, FiMoreVertical } from 'react-icons/fi'
import { styled } from '@mui/system'
import { useInbox } from 'src/context/inbox/InboxContext'
import DOMPurify from 'dompurify'
import { motion } from 'framer-motion'
import { Chip } from '@mui/material'

const Header = styled(Box)(({ theme }) => ({
  background: '#ffffff',
  color: '#000000',
  display: 'flex',
  alignItems: 'center',
  padding: '16px',
  borderBottom: '1px solid #e0e0e0'
}))

interface EmailDetailsProps {
  threadId: string
  onClose: () => void
}

const EmailDetails: React.FC<EmailDetailsProps> = ({ threadId, onClose }) => {
  const { sendEmail, emailData, emailThreads } = useInbox()
  const [message, setMessage] = useState('')

  const thread = emailThreads.find(t => t.threadId === threadId) || {
    subject: 'Unavailable',
    firstName: '',
    lastName: '',
    email: 'REDACTED',
    photoURL: ''
  }

  // Update this line to use the entire emailData array
  const emails = emailData

  console.log('Thread in EmailDetails:', thread)
  console.log('Emails in EmailDetails:', emails)

  const handleSendClick = async () => {
    if (threadId && message.trim()) {
      try {
        await sendEmail({ message, threadId })
        setMessage('')
      } catch (error) {
        console.error('Failed to send email:', error)
        // Handle error (e.g., show an error message to the user)
      }
    }
  }

  if (!thread) {
    return <Typography>Thread not found</Typography>
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
    >
      <Paper
        elevation={0}
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          bgcolor: 'white',
          borderRadius: 2,
          width: '700px',
          maxWidth: '100%',
          margin: 'auto'
        }}
      >
        <Header sx={{ p: 3 }}>
          <Typography variant='h6' fontWeight='bold' sx={{ flexGrow: 1 }}>
            {thread.subject || 'Unavailable'}
          </Typography>
          <Chip
            label='Campaign Name'
            color='primary'
            size='small'
            // sx={{ bgcolor: theme => theme.palette.primary.main, color: 'white', fontWeight: 'medium' }}
            variant='outlined'
          />
          <IconButton color='inherit'>
            <FiMoreVertical />
          </IconButton>
          <IconButton onClick={onClose} color='inherit'>
            <FiX />
          </IconButton>
        </Header>
        <Box sx={{ flexGrow: 1, overflow: 'auto', p: 4 }}>
          {emails.length > 0 ? (
            emails.map((email, index) => (
              <motion.div
                key={email.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Box sx={{ mb: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar src={thread.photoURL} sx={{ width: 48, height: 48, mr: 2 }}>
                      {thread.firstName ? thread.firstName.charAt(0).toUpperCase() : '?'}
                    </Avatar>

                    <Box>
                      <Typography variant='subtitle1' fontWeight='medium'>
                        {email.senderName || `${thread.firstName} ${thread.lastName}`.trim() || 'Unknown'}
                      </Typography>
                      <Typography variant='body2' color='textSecondary'>
                        {thread.email || 'No email'}
                      </Typography>
                    </Box>
                    <Typography variant='body2' color='textSecondary' sx={{ ml: 'auto' }}>
                      {email.receivedDateTime ? new Date(email.receivedDateTime).toLocaleString() : 'N/A'}
                    </Typography>
                  </Box>
                  <Typography variant='body1' sx={{ mt: 2, mb: 1 }}>
                    {email.subject || 'No subject'}
                  </Typography>
                  {email.bodyText ? (
                    <Typography
                      variant='body1'
                      sx={{ mt: 2, lineHeight: 1.6 }}
                      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(email.bodyText) }}
                    />
                  ) : (
                    <Typography
                      variant='body1'
                      sx={{ mt: 2, lineHeight: 1.6, fontStyle: 'italic', color: 'text.secondary' }}
                    >
                      (No content available)
                    </Typography>
                  )}
                  {index < emails.length - 1 && <Divider sx={{ my: 4 }} />}
                </Box>
              </motion.div>
            ))
          ) : (
            <Typography variant='body1'>No emails available for this thread.</Typography>
          )}
        </Box>
        <Box sx={{ p: 3, borderTop: '1px solid #e0e0e0' }}>
          <TextField
            variant='outlined'
            placeholder='Type your message'
            multiline
            minRows={3}
            fullWidth
            value={message}
            onChange={e => setMessage(e.target.value)}
            sx={{ mb: 2 }}
          />
          <Button
            variant='contained'
            color='primary'
            onClick={handleSendClick}
            startIcon={<FiSend />}
            sx={{ borderRadius: 20, textTransform: 'none', bgcolor: '#301934', px: 4, py: 1 }}
          >
            Reply
          </Button>
        </Box>
      </Paper>
    </motion.div>
  )
}

export default EmailDetails
