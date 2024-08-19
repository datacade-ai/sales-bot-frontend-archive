import React, { useState } from 'react'
import { Box, Paper, Slide, Typography, Avatar, TextField, Button, IconButton, Divider } from '@mui/material'
import { FiX } from 'react-icons/fi'
import { styled, keyframes } from '@mui/system'
import { makeStyles } from '@mui/styles'
import { useInbox } from 'src/context/inbox/InboxContext'
import parse from 'html-react-parser'

type EmailDetailProps = {
  emails: any[] | null // Now handling an array of emails
  onClose: () => void
}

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

const EmailDetails: React.FC<EmailDetailProps> = ({ emails, onClose }) => {
  const classes = useStyles()
  const { sendEmail } = useInbox()
  const [message, setMessage] = useState('')

  const handleSendClick = () => {
    if (emails && emails.length > 0 && emails[0].id) {
      sendEmail(message)
    }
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
          flexDirection: 'column'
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
          <IconButton sx={{ ml: 'auto', color: 'white' }} onClick={onClose}>
            <FiX />
          </IconButton>
        </Header>
        <Box className={classes.content}>
          {emails?.map((email, index) => (
            <Box key={index} className={classes.messageBox}>
              <Typography variant='h5' gutterBottom>
                {email.subject}
              </Typography>
              <Typography variant='subtitle1' color='textSecondary' gutterBottom>
                {email.receivedDateTime}
              </Typography>
              <Box>
                {email.bodyHtml && <div>{parse(email.bodyHtml)}</div>}
                {email.bodyText && <Typography paragraph>{email.bodyText}</Typography>}
              </Box>

              {email.attachments && email.attachments.length > 0 && (
                <Box>
                  <Typography variant='body2' color='textSecondary'>
                    Attachments: {email.attachments.length}
                  </Typography>
                  <ul>
                    {email.attachments.map((attachment: { filename: string; mimeType: string }, idx: React.Key) => (
                      <li key={idx}>
                        <Typography variant='body2'>
                          {attachment.filename} ({attachment.mimeType})
                        </Typography>
                      </li>
                    ))}
                  </ul>
                </Box>
              )}
              <Divider sx={{ my: 2 }} />
            </Box>
          ))}
        </Box>
        <Box className={classes.footer}>
          <TextField
            className={classes.textField}
            placeholder='Start typing here'
            variant='outlined'
            multiline
            rows={3}
            value={message}
            onChange={e => setMessage(e.target.value)}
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
