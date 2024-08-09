import React, { useState, useEffect } from 'react'
import { List, ListItem, ListItemAvatar, ListItemText, Avatar, Typography, MenuItem, Select, FormControl, InputLabel, Box, CircularProgress, SelectChangeEvent } from '@mui/material'
import { green, red, orange } from '@mui/material/colors'
import { useInbox } from 'src/context/inbox/InboxContext'

type EmailListProps = {
  onSelect: (id: number) => void
}

const formatDate = (receivedDateTime: string): string => {
  const date = new Date(receivedDateTime)
  return date.toLocaleDateString('en-US', { day: 'numeric', month: 'numeric', year: 'numeric' })
}

const getStatusColor = (status: 'online' | 'offline' | 'away'): string => {
  switch (status) {
    case 'online':
      return green[500]
    case 'offline':
      return red[500]
    case 'away':
      return orange[500]
    default:
      return 'gray'
  }
}

const EmailList: React.FC<EmailListProps> = ({ onSelect }) => {
  const { emailData, loading, mailboxes, fetchEmail } = useInbox()
  const [selectedMailbox, setSelectedMailbox] = useState<number | string>('')

  useEffect(() => {
    if (mailboxes.length > 0) {
      setSelectedMailbox(mailboxes[0].id)
      fetchEmail(mailboxes[0].id.toString())
    }
  }, [mailboxes])

  const handleMailboxChange = (event: SelectChangeEvent<number | string>) => {
    const mailboxId = event.target.value as number
    setSelectedMailbox(mailboxId)
    const selectedMailbox = mailboxes.find(mailbox => mailbox.id === mailboxId)
    if (selectedMailbox) {
      fetchEmail(selectedMailbox.id.toString())
    }
  }

  const extractSenderName = (fullName: string): string => {
    return fullName.split('<')[0].trim()
  }

  return (
    <Box sx={{ maxHeight: 'calc(100vh - 100px)', overflowY: 'auto', p: 2 }}>
      <FormControl variant='outlined' fullWidth margin='normal'>
        <InputLabel id='mailbox-select-label'>Mailbox</InputLabel>
        <Select
          labelId='mailbox-select-label'
          value={selectedMailbox}
          onChange={handleMailboxChange}
          label='Mailbox'
        >
          {mailboxes.map(mailbox => (
            <MenuItem key={mailbox.id} value={mailbox.id}>
              {mailbox.email}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {loading || !emailData || emailData.length === 0 ? (
        <Box textAlign="center" sx={{ mt: 4 }}>
          <CircularProgress />
          <Typography variant="caption" color="textSecondary" sx={{ mt: 2 }}>
            Fetching Emails
          </Typography>
        </Box>
      ) : (
        <List>
          {emailData.map(email => (
            <ListItem button key={email.id} onClick={() => {
              console.log('Selected Email ID:', email.id);
              console.log('Selected Email Data:', email);
              onSelect(email.id);
            }}>
              <ListItemAvatar>
                <Avatar sx={{ border: `2px solid ${getStatusColor(email.status)}` }} />
              </ListItemAvatar>
              <ListItemText
                primary={extractSenderName(email.senderName)}
                secondary={
                  <>
                    <Typography variant='body2' color='textSecondary'>
                      {email.subject}
                    </Typography>
                  </>
                }
              />
              <Typography variant='body2' color='textSecondary'>
                {formatDate(email.receivedDateTime)}
              </Typography>
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  )
}

export default EmailList
