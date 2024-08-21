import React, { useState } from 'react'
import { Box, Paper, Slide, Typography, Avatar, TextField, Button, IconButton, Divider } from '@mui/material'
import { FiX } from 'react-icons/fi'
import { styled, keyframes } from '@mui/system'
import { makeStyles } from '@mui/styles'
import { useInbox } from 'src/context/inbox/InboxContext'
import DOMPurify from 'dompurify'

const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`

const Header = styled(Box)(({ theme }) => ({
  background: 'linear-gradient(45deg,#301934, #825AC9, #301934)',
  backgroundSize: '300% 300%',
  animation: `${gradientAnimation} 6s ease infinite`,
  color: '#FFF',
  display: 'flex',
  alignItems: 'center',
  padding: '16px'
}))

const useStyles = makeStyles({
  avatar: {
    marginRight: '16px',
    backgroundColor: '#FFF'
  },
  content: {
    flex: 1,
    overflow: 'auto',
    padding: '24px',
    maxHeight: 'calc(100vh - 120px)' // Adjust based on header/footer size
  },
  messageBox: {
    background: '#EBE4F6',
    borderRadius: '8px',
    padding: '16px',
    marginBottom: '16px'
  },
  footer: {
    borderTop: '1px solid #DDD',
    display: 'flex',
    alignItems: 'center',
    padding: '16px'
  },
  textField: {
    flexGrow: 1,
    marginRight: '16px'
  }
})

const extractSenderEmail = (fullName: string): string => {
  const emailPart = fullName.split('<')[1]
  return emailPart ? emailPart.split('>')[0].trim() : ''
}

const extractSenderName = (fullName: string): string => {
  return fullName.split('<')[0].trim()
}

const EmailDetails: React.FC<{ emails: any[] | null; onClose: () => void }> = ({ emails, onClose }) => {
  const classes = useStyles()
  const { sendEmail } = useInbox()
  const [message, setMessage] = useState('')

  const handleSendClick = () => {
    if (emails && emails.length > 0 && emails[0].id) {
      sendEmail(message)
    }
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

    return <Box className={classes.messageBox} dangerouslySetInnerHTML={{ __html: sanitizedBodyText }} />
  }

  return (
    <Slide direction='left' in={!!emails && emails.length > 0} mountOnEnter unmountOnExit>
      <Paper
        elevation={4}
        sx={{
          position: 'fixed',
          right: 0,
          top: 0,
          bottom: 0,
          width: '50%',
          zIndex: 1300,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        <Header>
          <Avatar className={classes.avatar}>{emails?.[0]?.senderName?.charAt(0)}</Avatar>
          <Box>
            <Typography variant='h6' sx={{ color: 'white' }}>
              {extractSenderName(emails?.[0]?.senderName || '')}
            </Typography>
            <Typography variant='body2' sx={{ color: 'white' }}>
              {extractSenderEmail(emails?.[0]?.senderName || '')}
            </Typography>
          </Box>
          <IconButton onClick={onClose} color='inherit' sx={{ ml: 'auto' }}>
            <FiX />
          </IconButton>
        </Header>
        <Box className={classes.content}>
          <Divider />
          {emails?.map(email => (
            <Box key={email.id}>{renderEmailBody(email)}</Box>
          ))}
        </Box>
        <Box className={classes.footer}>
          <TextField
            className={classes.textField}
            variant='outlined'
            placeholder='Type your message'
            multiline
            minRows={2}
            value={message}
            onChange={e => setMessage(e.target.value)}
          />
          <Button variant='contained' color='primary' onClick={handleSendClick}>
            Send
          </Button>
        </Box>
      </Paper>
    </Slide>
  )
}

export default EmailDetails
