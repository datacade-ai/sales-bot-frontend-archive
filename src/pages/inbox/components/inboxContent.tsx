import React, { useEffect, useState } from 'react'
import {
  Box,
  Typography,
  Tabs,
  Tab,
  TextField,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Divider,
  CardHeader,
  Select,
  FormControl,
  InputLabel,
  SelectChangeEvent
} from '@mui/material'
import { BsFilter } from 'react-icons/bs'
import EmailList from './emailList'
import EmailDetails from './emailDetails'
import { useInbox } from 'src/context/inbox/InboxContext'

const InboxContent: React.FC = () => {
  const [selectedEmail, setSelectedEmail] = useState<number | null>(null)
  const [filterMenuAnchor, setFilterMenuAnchor] = useState<null | HTMLElement>(null)
  const [filters, setFilters] = useState<string[]>([])
  const [tabIndex, setTabIndex] = useState<number>(0)
  const { fetchEmail, emailData, mailboxes, fetchMailboxes } = useInbox()
  const [selectedMailbox, setSelectedMailbox] = useState<number | string>('')

  useEffect(() => {
    fetchMailboxes()
  }, [])

  useEffect(() => {
    if (mailboxes.length > 0) {
      setSelectedMailbox(mailboxes[0].id)
      fetchEmail(mailboxes[0].email)
    }
  }, [mailboxes])

  const handleCloseEmailDetails = () => {
    setSelectedEmail(null) // Clear selected email to close the details view
  }

  const handleSelectEmail = (id: number) => {
    setSelectedEmail(id)
  }

  const selectedEmailDetail = emailData?.find(email => email.id === selectedEmail) || null

  const handleFilterMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setFilterMenuAnchor(event.currentTarget)
  }

  const handleFilterMenuClose = () => {
    setFilterMenuAnchor(null)
  }

  const handleFilterChange = (filter: string) => {
    setFilters(prevFilters =>
      prevFilters.includes(filter) ? prevFilters.filter(f => f !== filter) : [...prevFilters, filter]
    )
  }

  const handleTabChange = (event: React.ChangeEvent<{}>, newValue: number) => {
    setTabIndex(newValue)
  }

  const handleMailboxChange = (event: SelectChangeEvent<number | string>) => {
    const mailboxId = event.target.value as number
    setSelectedMailbox(mailboxId)
    const selectedMailbox = mailboxes.find(mailbox => mailbox.id === mailboxId)
    if (selectedMailbox) {
      fetchEmail(selectedMailbox.email)
    }
  }

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      <Box sx={{ width: '60%', borderRight: '1px solid #ddd' }}>
        <CardHeader title='Inbox' />
        <Typography variant='body2' color='textSecondary' sx={{ pl: '25px' }}>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit.
        </Typography>
        <Tabs value={tabIndex} onChange={handleTabChange} centered>
          <Tab label='Received' />
          <Tab label='LinkedIn' />
        </Tabs>
        <Box p={2}>
          <Divider sx={{ my: 2 }} />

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
