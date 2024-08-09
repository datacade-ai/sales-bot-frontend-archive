import React, { useEffect, useState } from 'react'
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Divider,
  CardHeader,
  Select,
  FormControl,
  InputLabel,
  SelectChangeEvent,
  MenuItem
} from '@mui/material'
import EmailList from './emailList'
import EmailDetails from './emailDetails'
import { useInbox } from 'src/context/inbox/InboxContext'

const InboxContent: React.FC = () => {
  const [selectedEmail, setSelectedEmail] = useState<number | null>(null)
  const [tabIndex, setTabIndex] = useState<number>(0)
  const { fetchEmail, emailData, mailboxes, fetchMailboxes } = useInbox()
  const [selectedMailbox, setSelectedMailbox] = useState<number | string>('')

  useEffect(() => {
    fetchMailboxes()
  }, [])

  useEffect(() => {
    if (mailboxes.length > 0) {
      const firstMailboxId = mailboxes[0].id
      setSelectedMailbox(firstMailboxId)
      fetchEmail(firstMailboxId.toString())
    }
  }, [mailboxes])

  const handleCloseEmailDetails = () => {
    setSelectedEmail(null)
  }

  const handleSelectEmail = (id: number) => {
    setSelectedEmail(id)
  }

  const selectedEmailDetail = emailData?.find(email => email.id === selectedEmail) || null

  const handleTabChange = (event: React.ChangeEvent<{}>, newValue: number) => {
    setTabIndex(newValue)
  }

  const handleMailboxChange = (event: SelectChangeEvent<number | string>) => {
    const mailboxId = event.target.value as number
    setSelectedMailbox(mailboxId)
    fetchEmail(mailboxId.toString())
  }

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      <Box sx={{ width: '60%', borderRight: '1px solid #ddd' }}>
        <CardHeader title='Inbox' />
        <Typography variant='body2' color='textSecondary' sx={{ pl: '25px' }}>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit.
        </Typography>
        <Tabs value={tabIndex} onChange={handleTabChange} centered>
          <Tab label='Emails' />
          <Tab label='LinkedIn' />
        </Tabs>
        <Box p={2}>
          <Divider sx={{ my: 2 }} />

          {/* <FormControl variant='outlined' fullWidth margin='normal'>
            <InputLabel id='mailbox-select-label'>Select Mailbox</InputLabel>
            <Select
              labelId='mailbox-select-label'
              value={selectedMailbox}
              onChange={handleMailboxChange}
              label='Select Mailbox'
            >
              {mailboxes.map(mailbox => (
                <MenuItem key={mailbox.id} value={mailbox.id}>
                  {mailbox.email}
                </MenuItem>
              ))}
            </Select>
          </FormControl> */}

          <EmailList onSelect={handleSelectEmail} />
        </Box>
      </Box>

      <Box sx={{ flexGrow: 1, p: 2 }}>
        {selectedEmailDetail ? (
          <EmailDetails email={selectedEmailDetail} onClose={handleCloseEmailDetails} />
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <Typography variant='h6' color='textSecondary'>
              Select an email to view its details
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default InboxContent
