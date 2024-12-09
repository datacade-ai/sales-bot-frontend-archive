import React, { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  Tabs,
  Tab,
  CardHeader,
  useTheme,
  Tooltip,
  dividerClasses,
  Menu,
  MenuItem,
  Divider,
  Checkbox,
  Chip,
  Button
} from '@mui/material'
import EmailList from './emailList'
import EmailDetails from './emailDetails'
import { useInbox } from 'src/context/inbox/InboxContext'
import { AtSign, Linkedin } from 'lucide-react'
import FilterListIcon from '@mui/icons-material/FilterList'
import SearchIcon from '@mui/icons-material/Search'
import { ClassificationType } from 'src/services/inbox/inbox.service'

interface ClassificationFilter {
  label: string
  value: ClassificationType
  selected: boolean
}

const InboxContent: React.FC = () => {
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null)
  const [viewType, setViewType] = useState<'conversations' | 'scheduled'>('conversations')
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [classificationFilters, setClassificationFilters] = useState<ClassificationFilter[]>([
    { label: 'Very Positive', value: ClassificationType.VERY_POSITIVE, selected: false },
    { label: 'Positive', value: ClassificationType.POSITIVE, selected: false },
    { label: 'Neutral', value: ClassificationType.NEUTRAL, selected: false },
    { label: 'Negative', value: ClassificationType.NEGATIVE, selected: false },
    { label: 'No Response', value: ClassificationType.NO_RESPONSE, selected: false },
    { label: 'Out of Office', value: ClassificationType.OUT_OF_OFFICE, selected: false }
  ])
  const [showContactedOnly, setShowContactedOnly] = useState(false)
  const [remountKey, setRemountKey] = useState(0)
  const {
    emailData,
    fetchEmailsForThread,
    emailThreads,
    scheduledMessages,
    fetchScheduledMessages,
    fetchEmailThreads
  } = useInbox()
  const theme = useTheme()

  useEffect(() => {
    const handleLeadReplied = () => {
      setRemountKey(prev => prev + 1)
      fetchEmailThreads()
      if (selectedThreadId) {
        fetchEmailsForThread(selectedThreadId)
      }
    }

    window.addEventListener('leadReplied', handleLeadReplied)
    return () => window.removeEventListener('leadReplied', handleLeadReplied)
  }, [fetchEmailThreads, fetchEmailsForThread, selectedThreadId])

  const handleSelectThread = (threadId: string) => {
    setSelectedThreadId(threadId)
    fetchEmailsForThread(threadId)
  }

  const handleCloseEmailDetails = () => {
    setSelectedThreadId(null)
  }

  const handleFilterClick = (event: React.MouseEvent<HTMLDivElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleFilterClose = () => {
    setAnchorEl(null)
  }

  const handleViewChange = (type: 'conversations' | 'scheduled') => {
    console.log('type', type)
    setViewType(type)
    if (type === 'scheduled') {
      fetchScheduledMessages()
    }
    setSelectedThreadId(null)
    handleFilterClose()
  }

  const handleClassificationFilterChange = (value: ClassificationType) => {
    setClassificationFilters(prev =>
      prev.map(filter => (filter.value === value ? { ...filter, selected: !filter.selected } : filter))
    )

    // Get selected filters
    const selectedFilters = classificationFilters
      .filter(f => (f.value === value ? !f.selected : f.selected))
      .map(f => f.value)

    // Use fetchEmailThreads from useInbox
    fetchEmailThreads(selectedFilters)
  }

  const handleContactedFilter = () => {
    setShowContactedOnly(prev => !prev)
    const selectedFilters = showContactedOnly
      ? [] // If turning off, clear filters
      : [
          ClassificationType.VERY_POSITIVE,
          ClassificationType.POSITIVE,
          ClassificationType.NEUTRAL,
          ClassificationType.NEGATIVE
        ]

    setClassificationFilters(prev =>
      prev.map(filter => ({
        ...filter,
        selected: selectedFilters.includes(filter.value)
      }))
    )

    fetchEmailThreads(selectedFilters)
  }

  return (
    <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      <Box
        sx={{
          width: { xs: '100%', sm: '470px' },
          p: 0,
          borderRight: '1px solid #e0e0e0',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: theme.palette.mode === 'dark' ? theme.palette.customColors.main : theme.palette.primary.white
        }}
      >
        <CardHeader
          title={
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', width: '95%' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography color={'primary.black'} variant='h6' fontWeight='500' sx={{ textAlign: 'left' }}>
                  {viewType === 'conversations' ? 'Conversations' : 'Scheduled Messages'}
                </Typography>
                <div
                  onClick={handleFilterClick}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px solid',
                    borderColor:
                      viewType === 'conversations' && classificationFilters.filter(f => f.selected).length > 0
                        ? theme.palette.primary.main // Purple border when filters selected
                        : '#e0e0e0', // Default gray border
                    borderRadius: '50px',
                    padding: '4px 8px',
                    cursor: 'pointer',
                    gap: '4px'
                  }}
                >
                  <FilterListIcon
                    sx={{
                      color:
                        viewType === 'conversations' && classificationFilters.filter(f => f.selected).length > 0
                          ? 'primary.main' // Purple icon when filters selected
                          : 'inherit' // Default color
                    }}
                  />
                  {viewType === 'conversations' && classificationFilters.filter(f => f.selected).length > 0 && (
                    <Typography variant='caption' sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                      {classificationFilters.filter(f => f.selected).length}
                    </Typography>
                  )}
                </div>
              </div>
              <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleFilterClose}>
                {/* <MenuItem
                  onClick={() => handleViewChange('conversations')}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 2,
                    bgcolor: viewType === 'conversations' ? 'action.selected' : 'transparent'
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box>Conversations</Box>
                    <Typography
                      variant='caption'
                      sx={{
                        color: 'text.secondary',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 1,
                        px: 1,
                        py: 0.2
                      }}
                    >
                      {classificationFilters.length} filters available
                    </Typography>
                  </Box>
                  {classificationFilters.filter(f => f.selected).length > 0 && (
                    <Typography
                      variant='caption'
                      sx={{
                        bgcolor: 'primary.main',
                        color: 'white',
                        borderRadius: '50%',
                        width: 20,
                        height: 20,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      {classificationFilters.filter(f => f.selected).length}
                    </Typography>
                  )}
                </MenuItem> */}

                {/* <MenuItem
                  onClick={() => handleViewChange('scheduled')}
                  sx={{
                    bgcolor: viewType === 'scheduled' ? 'action.selected' : 'transparent'
                  }}
                >
                  Scheduled
                </MenuItem> */}
                {/* <Divider /> */}
                {viewType === 'conversations' && (
                  <>
                    <MenuItem sx={{ backgroundColor: 'transparent', cursor: 'default' }}>
                      <Typography variant='subtitle2' color='textSecondary'>
                        Conversation Filters
                      </Typography>
                    </MenuItem>
                    {classificationFilters.map(filter => (
                      <MenuItem
                        key={filter.value}
                        onClick={() => handleClassificationFilterChange(filter.value)}
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 2,
                          pl: 4 // Indent the filter options
                        }}
                      >
                        {filter.label}
                        <Checkbox checked={filter.selected} size='small' sx={{ padding: 0 }} />
                      </MenuItem>
                    ))}
                  </>
                )}
              </Menu>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 2
                }}
              >
                <div>
                  <Chip
                    label={viewType === 'conversations' ? 'Switch to Scheduled' : 'Switch to Conversations'}
                    color='primary'
                    variant='outlined'
                    clickable
                    sx={{ mr: 2 }}
                    onClick={() => handleViewChange(viewType === 'conversations' ? 'scheduled' : 'conversations')}
                  />
                  {/* <Chip
                    label='Contacted'
                    color='primary'
                    variant={showContactedOnly ? 'filled' : 'outlined'} 
                    clickable
                    onClick={handleContactedFilter}
                  /> */}
                  {viewType === 'conversations' && (
                    <Chip
                      label='Contacted'
                      color='primary'
                      variant={showContactedOnly ? 'filled' : 'outlined'}
                      clickable
                      onClick={handleContactedFilter}
                    />
                  )}
                </div>
              </Box>
            </div>
          }
        />

        <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 0 }}>
          <EmailList
            key={`list-${remountKey}`}
            selectedThreadId={selectedThreadId || undefined}
            threads={viewType === 'conversations' ? emailThreads : scheduledMessages}
            onSelect={handleSelectThread}
            viewType={viewType}
          />
        </Box>
      </Box>
      <Box
        sx={{
          flexGrow: 1,
          p: { xs: 2, md: 3 },
          overflowY: 'auto',
          bgcolor: theme.palette.mode === 'dark' ? theme.palette.customColors.darkPaperBg : theme.palette.primary.white,
          maxWidth: 'calc(100% - 470px)'
        }}
      >
        {selectedThreadId ? (
          <EmailDetails
            key={`details-${remountKey}`}
            thread={viewType === 'conversations' ? emailThreads.find(t => t.threadId === selectedThreadId) : undefined}
            threadId={selectedThreadId}
            subject={
              viewType === 'conversations'
                ? emailThreads.find(t => t.threadId === selectedThreadId)?.subject || ''
                : scheduledMessages.find(m => m.messageId.toString() === selectedThreadId)?.subject || ''
            }
            onClose={handleCloseEmailDetails}
            viewType={viewType}
          />
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <Typography variant='h6' color='textSecondary'>
              Select a thread to view its details
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default InboxContent
