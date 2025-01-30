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
  Button,
  Switch,
  FormControlLabel
} from '@mui/material'
import EmailList from './emailList'
import EmailDetails from './emailDetails'
import { useInbox } from 'src/context/inbox/InboxContext'
import { AtSign, Linkedin } from 'lucide-react'
import FilterListIcon from '@mui/icons-material/FilterList'
import SearchIcon from '@mui/icons-material/Search'
import { ClassificationType, InboxLead } from 'src/services/inbox/inbox.service'
import { motion, AnimatePresence } from 'framer-motion'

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
  const [isLoading, setIsLoading] = useState(true)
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
      fetchEmailThreads(1)
      if (selectedThreadId) {
        fetchEmailsForThread(Number(selectedThreadId))
      }
    }

    window.addEventListener('leadReplied', handleLeadReplied)
    return () => window.removeEventListener('leadReplied', handleLeadReplied)
  }, [selectedThreadId, fetchEmailThreads])

  useEffect(() => {
    const loadData = async () => {
      if (!emailThreads.length) {
        // Only fetch if we don't have data
        setIsLoading(true)
        await fetchEmailThreads(1) // Pass page 1 as initial load
        setIsLoading(false)
      }
    }
    loadData()
  }, [emailThreads.length])

  const handleSelectThread = async (threadId: string) => {
    setSelectedThreadId(threadId)
    await fetchEmailsForThread(Number(threadId))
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

    // Pass page 1 and selected filters
    fetchEmailThreads(1, selectedFilters)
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

    // Pass page 1 and selected filters
    fetchEmailThreads(1, selectedFilters)
  }

  return (
    <Box
      sx={{
        display: 'flex',
        height: '100vh',
        overflowY: 'scroll',
        '&::-webkit-scrollbar': {
          width: '8px'
        },
        '&::-webkit-scrollbar-track': {
          background: 'transparent'
        },
        '&::-webkit-scrollbar-thumb': {
          background: 'transparent'
        },
        '&:hover::-webkit-scrollbar-thumb': {
          background: 'rgba(0, 0, 0, 0.2)',
          borderRadius: '4px'
        }
      }}
    >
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
                        ? theme.palette.primary.main
                        : '#e0e0e0',
                    borderRadius: '50px',
                    padding: '4px 8px',
                    cursor: 'pointer',
                    gap: '4px',
                    height: '32px'
                  }}
                >
                  <FilterListIcon
                    sx={{
                      color:
                        viewType === 'conversations' && classificationFilters.filter(f => f.selected).length > 0
                          ? 'primary.main'
                          : 'inherit',
                      fontSize: '20px'
                    }}
                  />
                  <AnimatePresence mode='wait'>
                    {viewType === 'conversations' && classificationFilters.filter(f => f.selected).length > 0 && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        style={{ display: 'flex', alignItems: 'center' }}
                      >
                        <Typography
                          variant='caption'
                          sx={{
                            fontWeight: 'bold',
                            border: '1px solid',
                            borderRadius: '50%',
                            px: 1.5,
                            py: 0.2,
                            backgroundColor: 'primary.main',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minWidth: '20px',
                            height: '20px',
                            fontSize: '12px'
                          }}
                        >
                          {classificationFilters.filter(f => f.selected).length}
                        </Typography>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleFilterClose}
                sx={{ '.MuiPaper-root.MuiMenu-paper': { border: 'NONE', width: '230px' } }}
              >
                {viewType === 'conversations' && (
                  <>
                    <MenuItem
                      sx={{
                        backgroundColor: 'transparent',
                        cursor: 'default',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Typography variant='subtitle2' color='primary.black' fontSize={'16px'}>
                        Conversation Filters
                      </Typography>
                    </MenuItem>
                    <Divider />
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
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <div
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              backgroundColor:
                                filter.value === ClassificationType.VERY_POSITIVE
                                  ? '#4CAF50' // Green
                                  : filter.value === ClassificationType.POSITIVE
                                  ? '#8BC34A' // Light Green
                                  : filter.value === ClassificationType.NEUTRAL
                                  ? '#FFC107' // Yellow
                                  : filter.value === ClassificationType.NEGATIVE
                                  ? '#F44336' // Red
                                  : filter.value === ClassificationType.NO_RESPONSE
                                  ? '#9E9E9E' // Gray
                                  : filter.value === ClassificationType.OUT_OF_OFFICE
                                  ? '#2196F3'
                                  : '', // Blue
                              marginRight: '8px',
                              display: 'inline-block'
                            }}
                          />
                          <Typography
                            variant='subtitle2'
                            color='textSecondary'
                            fontSize={'14px'}
                            sx={{ ml: filter.value === ClassificationType.NEUTRAL ? '15px' : '10px' }}
                          >
                            {filter.label}
                          </Typography>
                        </div>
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
                {/* <Chip
                    label={viewType === 'conversations' ? 'Switch to Scheduled' : 'Switch to Conversations'}
                    color='primary'
                    variant='outlined'
                    clickable
                    sx={{ mr: 2 }}
                    onClick={() => handleViewChange(viewType === 'conversations' ? 'scheduled' : 'conversations')}
                  /> */}
                <FormControlLabel
                  control={
                    <Switch
                      checked={viewType === 'scheduled'}
                      onChange={() => handleViewChange(viewType === 'conversations' ? 'scheduled' : 'conversations')}
                      color='primary'
                    />
                  }
                  label='Scheduled'
                  labelPlacement='end'
                  sx={{ mr: 2 }}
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
                    // label='Contacted'
                    label='Engaged'
                    color='primary'
                    variant={showContactedOnly ? 'filled' : 'outlined'}
                    clickable
                    onClick={handleContactedFilter}
                  />
                )}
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
            isLoading={isLoading}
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
            threadId={selectedThreadId}
            thread={
              viewType === 'conversations'
                ? emailThreads.find(t => t.organizationLeadId.toString() === selectedThreadId)
                : undefined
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
