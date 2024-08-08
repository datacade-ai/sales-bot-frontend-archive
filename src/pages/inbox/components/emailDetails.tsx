import React, { useState } from 'react'
import { Box, Paper, Slide, Typography, Avatar, TextField, Button, IconButton, Tooltip, Link } from '@mui/material'
import { FiX } from 'react-icons/fi'
import { styled, keyframes } from '@mui/system'
import { makeStyles } from '@mui/styles'
import { useInbox } from 'src/context/inbox/InboxContext'

type EmailDetailProps = {
  email: any | null
  onClose: () => void // Function to close the email details
}

// Gradient animation
const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`

const Header = styled(Box)(({ theme }) => ({
  background: 'linear-gradient(45deg, #825AC9, #301934)',
  backgroundSize: '300% 300%',
  animation: `${gradientAnimation} 3s ease infinite`,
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
    padding: '24px'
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

// Function to identify and replace URLs in text
const processTextWithUrls = (text: string): JSX.Element[] => {
  const urlPattern = /https?:\/\/[^\s/$.?#].[^\s]*/g
  const parts = text.split(urlPattern)
  const urls = text.match(urlPattern) || []

  const result: JSX.Element[] = []
  parts.forEach((part, index) => {
    result.push(<span key={`text-${index}`}>{part}</span>)
    if (urls[index]) {
      const shortenedUrl = urls[index].length > 30 ? `${urls[index].substring(0, 30)}...` : urls[index]
      result.push(
        <Tooltip key={`url-${index}`} title={urls[index]} arrow>
          <Link href={urls[index]} target="_blank" rel="noopener noreferrer" style={{ color: 'blue' }}>
            {shortenedUrl}
          </Link>
        </Tooltip>
      )
    }
  })
  return result
}

const EmailDetails: React.FC<EmailDetailProps> = ({ email, onClose }) => {
  const classes = useStyles()
  const { sendEmail } = useInbox()
  const [message, setMessage] = useState('')

  const handleSendClick = () => {
    if (email && email.id) {
      sendEmail( message)
    }
  }

  return (
    <Slide direction='left' in={!!email} mountOnEnter unmountOnExit>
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
          flexDirection: 'column'
        }}
      >
        <Header>
          <Avatar className={classes.avatar}>{email?.senderName?.charAt(0)}</Avatar>
          <Box>
            <Typography variant='h6' sx={{ color: 'white' }}>
              {extractSenderName(email?.senderName)}
            </Typography>
            <Typography variant='body2' sx={{ color: 'white' }}>
              {extractSenderEmail(email.senderName)}
            </Typography>
          </Box>
          <IconButton sx={{ ml: 'auto', color: 'white' }} onClick={onClose}>
            <FiX />
          </IconButton>
        </Header>
        <Box className={classes.content}>
          <Typography variant='h5' gutterBottom>
            {email?.subject}
          </Typography>
          <Typography variant='subtitle1' color='textSecondary' gutterBottom>
            {email?.receivedDateTime}
          </Typography>
          <Box className={classes.messageBox}>
            <Typography paragraph>{email?.snippet}</Typography>
            <Typography paragraph>{processTextWithUrls(email?.bodyText)}</Typography>
          </Box>
        </Box>
        <Box className={classes.footer}>
          <TextField
            className={classes.textField}
            placeholder='Start typing here'
            variant='outlined'
            multiline
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <Button variant='contained' style={{ backgroundColor: '#696CFF', color: '#FFF' }} onClick={handleSendClick}>
            Send
          </Button>
        </Box>
      </Paper>
    </Slide>
  )
}

export default EmailDetails
