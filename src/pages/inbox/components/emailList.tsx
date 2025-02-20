import React, { useRef, useEffect, useState } from 'react'
import { List, ListItem, Avatar, Typography, Box, useTheme, useMediaQuery, Chip, Stack, Divider } from '@mui/material'
import { motion } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'
import { getScheduledMessages, ScheduledMessage } from 'src/services/pending-approval/scheduled.service'
import { useInbox } from 'src/context/inbox/InboxContext'
import EmailListSkeleton from './EmailListSkeleton'
import { InboxLead, ClassificationType, getInboxLeadsApi } from 'src/services/inbox/inbox.service'
import { Linkedin, Mail, Search, Filter, SortDesc, Calendar } from 'lucide-react'
import { InputBase, IconButton, Popover, FormGroup, FormControlLabel, Checkbox } from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'

// Update the animation variants
const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1 // Controls delay between each child animation
    }
  }
}

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.95
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 15
    }
  }
}

// Add this helper function at the top of the file
const cleanHtmlContent = (html: string): string => {
  // First remove HTML tags
  const tempDiv = document.createElement('div')
  tempDiv.innerHTML = html
  const text = tempDiv.textContent || tempDiv.innerText || ''
  return text.trim()
}

interface EmailListProps {
  selectedThreadId?: string
  threads?: (InboxLead | ScheduledMessage)[]
  onSelect: (threadId: string) => void
  viewType: 'conversations' | 'scheduled'
  isLoading: boolean
  engaged: boolean
  isConnected: boolean
  isContacted: boolean
  onEngagedChange: (value: boolean) => void
  onConnectedChange: (value: boolean) => void
  onContactedChange: (value: boolean) => void
}

// Add this type for grouped threads
interface GroupedThreads {
  [key: string]: (InboxLead | ScheduledMessage)[]
}

// Add these animation variants for search bar and filters
const searchBarVariants = {
  rest: { scale: 1 },
  hover: { scale: 1.002, transition: { duration: 0.2 } }
}

const filterButtonVariants = {
  rest: { scale: 1, rotate: 0 },
  hover: { scale: 1.1, rotate: 15, transition: { duration: 0.2 } }
}

const EmailList: React.FC<EmailListProps> = ({
  selectedThreadId,
  threads = [],
  onSelect,
  viewType,
  isLoading,
  engaged,
  isConnected,
  isContacted,
  onEngagedChange,
  onConnectedChange,
  onContactedChange
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    classifications: [] as ClassificationType[],
    hasEmail: false,
    hasLinkedin: false,
    isEngaged: false,
    hasOnlyEmail: false,
    hasOnlyLinkedin: false,
    isConnected: false,
    isContacted: false,
    engaged: false
  })
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([null, null])
  const [startDate, setStartDate] = useState<Date | null>(null)

  const [endDate, setEndDate] = useState<Date | null>(null)
  const [sortOrder, setSortOrder] = useState<1 | -1>(-1)
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null)
  const { fetchScheduledMessages, fetchEmailThreads, hasMore, currentPage, loading, isLoadingMore, setSelectedId } =
    useInbox()
  const theme = useTheme()
  const observer = useRef<IntersectionObserver | null>(null)
  const lastElementRef = useRef<HTMLDivElement>(null)
  const [totalCount, setTotalCount] = useState<number>(0)
  const [isCountLoading, setIsCountLoading] = useState(false)
  const [isNotConnected, setIsNotConnected] = useState(false)
  const [isNotContacted, setIsNotContacted] = useState(false)
  // Add debounced search term effect

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm)
    }, 500)

    return () => clearTimeout(timer)
  }, [searchTerm])

  // Update the existing search effect to use debouncedSearchTerm
  useEffect(() => {
    if (debouncedSearchTerm !== '') {
      fetchEmailThreads(1, {
        search: debouncedSearchTerm,
        orderBy: sortOrder
      })
    }
  }, [debouncedSearchTerm])

  useEffect(() => {
    if (viewType === 'scheduled') {
      fetchScheduledMessages(1, {
        orderBy: sortOrder,
        fromDate: dateRange[0]?.toISOString().split('T')[0] || undefined,
        toDate: dateRange[1]?.toISOString().split('T')[0] || undefined,
        search: debouncedSearchTerm || undefined,
        isEmail: filters.hasEmail || undefined,
        isLinkedin: filters.hasLinkedin || undefined,
        isEngaged: filters.isEngaged || undefined,
        isContacted: filters.isContacted || undefined
      })
    }
  }, [])

  // Update the filter effect to handle regular and "only" filters differently
  useEffect(() => {
    const activeClassifications =
      filters.classifications.length > 0
        ? filters.classifications
        : [
            ClassificationType.POSITIVE,
            ClassificationType.NEUTRAL,
            ClassificationType.NEGATIVE,
            ClassificationType.NO_RESPONSE,
            ClassificationType.OUT_OF_OFFICE
          ]

    // Initialize email and linkedin params
    let emailParam: boolean | undefined = filters.hasEmail ? true : undefined
    let linkedinParam: boolean | undefined = filters.hasLinkedin ? true : undefined

    // Handle "only" filters by explicitly setting both parameters
    if (filters.hasOnlyEmail) {
      emailParam = true
      linkedinParam = false
    } else if (filters.hasOnlyLinkedin) {
      emailParam = false
      linkedinParam = true
    }
    console.log('isNotConnected', isNotConnected)
    console.log('isNotContacted', isNotContacted)
    viewType === 'conversations'
      ? fetchEmailThreads(1, {
          classifications: activeClassifications,
          orderBy: sortOrder,
          fromDate: dateRange[0]?.toISOString().split('T')[0] || undefined,
          toDate: dateRange[1]?.toISOString().split('T')[0] || undefined,
          search: debouncedSearchTerm || undefined,
          isEmail: emailParam,
          isLinkedin: linkedinParam,
          isEngaged: filters.isEngaged || undefined,
          isConnected: isNotConnected ? false : filters.isConnected || undefined
        })
      : fetchScheduledMessages(1, {
          isEmail: emailParam,
          isLinkedin: linkedinParam,
          isEngaged: filters.isEngaged || undefined,
          orderBy: sortOrder,
          fromDate: dateRange[0]?.toISOString().split('T')[0] || undefined,
          toDate: dateRange[1]?.toISOString().split('T')[0] || undefined,
          search: debouncedSearchTerm || undefined,
          isContacted: isNotContacted ? false : filters.isContacted || undefined
        })
  }, [filters, sortOrder, dateRange, debouncedSearchTerm, isNotConnected, isNotContacted])

  // Update useEffect to sync with parent chip states
  useEffect(() => {
    setFilters(prev => ({
      ...prev,
      isEngaged: engaged,
      isConnected: isConnected,
      isContacted: isContacted
    }))
  }, [engaged, isConnected, isContacted])

  // Update handleBooleanFilterChange to call parent handlers
  const handleBooleanFilterChange = (
    filterName: 'hasEmail' | 'hasLinkedin' | 'isEngaged' | 'isContacted' | 'isConnected',
    not?: any
  ) => {
    if (not) {
      setFilters(prev => ({
        ...prev,
        [filterName]: false
      }))
    } else {
      // Call the appropriate parent handler
      if (filterName === 'isEngaged') {
        onEngagedChange(!filters.isEngaged)
      } else if (filterName === 'isConnected') {
        onConnectedChange(!filters.isConnected)
      } else if (filterName === 'isContacted') {
        onContactedChange(!filters.isContacted)
      }

      setFilters(prev => ({
        ...prev,
        [filterName]: !prev[filterName]
      }))
    }
  }

  const handleClassificationChange = (classification: ClassificationType) => {
    setFilters(prev => ({
      ...prev,
      classifications: prev.classifications.includes(classification)
        ? prev.classifications.filter(c => c !== classification)
        : [...prev.classifications, classification]
    }))
  }

  const handleOnlyFilterChange = (filterType: 'hasOnlyEmail' | 'hasOnlyLinkedin') => {
    setFilters(prev => {
      // Reset all contact method filters first
      const resetFilters = {
        ...prev,
        hasEmail: false,
        hasLinkedin: false,
        hasOnlyEmail: false,
        hasOnlyLinkedin: false
      }

      // Then set the selected filter
      return {
        ...resetFilters,
        [filterType]: !prev[filterType]
      }
    })
  }

  const handleFilterClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleFilterClose = () => {
    setAnchorEl(null)
  }

  const handleSortToggle = () => {
    setSortOrder(prev => (prev === -1 ? 1 : -1))
  }

  // Improved intersection observer setup
  useEffect(() => {
    if (loading || isLoadingMore || !hasMore) return

    if (observer.current) {
      observer.current.disconnect()
    }

    observer.current = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !loading && !isLoadingMore) {
          fetchEmailThreads(currentPage + 1)
        }
      },
      { threshold: 0.5 }
    )

    if (lastElementRef.current) {
      observer.current.observe(lastElementRef.current)
    }

    return () => {
      if (observer.current) {
        observer.current.disconnect()
      }
    }
  }, [currentPage, hasMore, loading, isLoadingMore])

  const handleThreadClick = (thread: InboxLead | ScheduledMessage) => {
    if (viewType === 'scheduled') {
      setSelectedId(thread.organizationLeadId)
      const scheduledMessage = thread as ScheduledMessage
      onSelect(scheduledMessage.organizationLeadId.toString())
    } else {
      const leadThread = thread as InboxLead
      onSelect(leadThread.organizationLeadId.toString())
    }
  }

  // Add this type guard function
  const isInboxLead = (thread: InboxLead | ScheduledMessage): thread is InboxLead => {
    return 'classificationType' in thread
  }

  // Update the helper functions to handle both types
  const getThreadContent = (thread: InboxLead | ScheduledMessage): string => {
    if (isInboxLead(thread)) {
      // console.log('thread in getThreadContent', thread)
      return cleanHtmlContent(thread.contentSnippet)
      // return cleanHtmlContent(thread.content || '')
    }
    return 'Scheduled message' // Default text for scheduled messages
  }

  const getThreadCommunicationCount = (thread: InboxLead | ScheduledMessage): string => {
    if (isInboxLead(thread)) {
      return `${thread.communicationCount} messages`
    }
    return 'Scheduled' // Or any other appropriate text for scheduled messages
  }

  // Helper function to get classification color with type checking
  const getThreadClassificationColor = (thread: InboxLead | ScheduledMessage): string => {
    // If it's a scheduled message, return a specific color
    if (!isInboxLead(thread)) {
      return '#6366F1' // indigo color for scheduled messages
    }

    // Handle InboxLead classifications
    switch (thread.classificationType) {
      // case 'Very Positive':
      //   return '#22C55E' // green
      case 'Positive':
        return '#10B981' // emerald
      case 'Neutral':
        return '#F59E0B' // amber
      case 'Negative':
        return '#EF4444' // red
      case 'No Response':
        return '#6B7280' // gray
      case 'Out of Office':
        return '#9333EA' // purple
      default:
        return '#CBD5E1' // slate
    }
  }

  // Helper function to get formatted date
  const getFormattedDate = (thread: InboxLead | ScheduledMessage) => {
    if (isInboxLead(thread)) {
      return thread.lastContactedAt
        ? formatDistanceToNow(new Date(thread.lastContactedAt), { addSuffix: true })
        : 'Never'
    }
    return 'Scheduled' // Or any other appropriate text for scheduled messages
  }

  // Add console logs for debugging

  // Update the filter popover content
  const filterPopoverContent = (
    <Box sx={{ p: 2, minWidth: 280 }}>
      {/* Date Range Section */}
      <Typography variant='subtitle2' sx={{ mb: 1.5, display: viewType === 'scheduled' ? 'none' : 'auto' }}>
        Date Range
      </Typography>
      <Box sx={{ mb: 2, display: viewType === 'scheduled' ? 'none' : 'auto' }}>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <Stack spacing={2}>
            <DatePicker
              label='Start Date'
              value={startDate}
              onChange={newValue => {
                setStartDate(newValue)
                handleDateRangeChange([newValue, endDate])
              }}
              slotProps={{
                textField: {
                  size: 'small',
                  fullWidth: true,
                  sx: {
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                      backgroundColor: '#FFFFFF',
                      '&:hover': {
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#CBD5E1'
                        }
                      }
                    },
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#E2E8F0'
                    }
                  }
                }
              }}
            />
            <DatePicker
              label='End Date'
              value={endDate}
              onChange={newValue => {
                setEndDate(newValue)
                handleDateRangeChange([startDate, newValue])
              }}
              minDate={startDate || undefined}
              slotProps={{
                textField: {
                  size: 'small',
                  fullWidth: true,
                  sx: {
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                      backgroundColor: '#FFFFFF',
                      '&:hover': {
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#CBD5E1'
                        }
                      }
                    },
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#E2E8F0'
                    }
                  }
                }
              }}
            />
          </Stack>
        </LocalizationProvider>
      </Box>

      <Divider sx={{ my: 2, display: viewType === 'scheduled' ? 'none' : 'auto' }} />

      <Typography variant='subtitle2' sx={{ display: viewType === 'scheduled' ? 'none' : 'auto', mb: 1.5 }}>
        Classifications
      </Typography>
      <FormGroup sx={{ display: viewType === 'scheduled' ? 'none' : 'auto' }}>
        {/* <FormControlLabel
          control={
            <Checkbox
              checked={filters.classifications.includes(ClassificationType.VERY_POSITIVE)}
              onChange={() => handleClassificationChange(ClassificationType.VERY_POSITIVE)}
            />
          }
          label='Very Positive'
        /> */}
        <FormControlLabel
          control={
            <Checkbox
              checked={filters.classifications.includes(ClassificationType.POSITIVE)}
              onChange={() => handleClassificationChange(ClassificationType.POSITIVE)}
            />
          }
          label='Positive'
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={filters.classifications.includes(ClassificationType.NEUTRAL)}
              onChange={() => handleClassificationChange(ClassificationType.NEUTRAL)}
            />
          }
          label='Neutral'
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={filters.classifications.includes(ClassificationType.NEGATIVE)}
              onChange={() => handleClassificationChange(ClassificationType.NEGATIVE)}
            />
          }
          label='Negative'
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={filters.classifications.includes(ClassificationType.NO_RESPONSE)}
              onChange={() => handleClassificationChange(ClassificationType.NO_RESPONSE)}
            />
          }
          label='No Response'
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={filters.classifications.includes(ClassificationType.OUT_OF_OFFICE)}
              onChange={() => handleClassificationChange(ClassificationType.OUT_OF_OFFICE)}
            />
          }
          label='Out of Office'
        />
      </FormGroup>

      <Divider sx={{ my: 2, display: viewType === 'scheduled' ? 'none' : 'auto' }} />

      <Typography variant='subtitle2' sx={{ mb: 1.5 }}>
        Contact Method Filters
      </Typography>
      <FormGroup>
        <FormControlLabel
          control={<Checkbox checked={filters.hasEmail} onChange={() => handleBooleanFilterChange('hasEmail')} />}
          label='Has Email'
        />
        <FormControlLabel
          control={<Checkbox checked={filters.hasLinkedin} onChange={() => handleBooleanFilterChange('hasLinkedin')} />}
          label='Has LinkedIn'
        />
        <FormControlLabel
          control={<Checkbox checked={filters.hasOnlyEmail} onChange={() => handleOnlyFilterChange('hasOnlyEmail')} />}
          label='Has Only Email'
        />
        <FormControlLabel
          control={
            <Checkbox checked={filters.hasOnlyLinkedin} onChange={() => handleOnlyFilterChange('hasOnlyLinkedin')} />
          }
          label='Has Only LinkedIn'
        />
        <FormControlLabel
          sx={{ display: viewType === 'scheduled' ? 'none' : 'auto' }}
          control={<Checkbox checked={filters.isEngaged} onChange={() => handleBooleanFilterChange('isEngaged')} />}
          label='Is Engaged'
        />
        <FormControlLabel
          disabled={isNotConnected}
          sx={{ display: viewType === 'scheduled' ? 'none' : 'auto' }}
          control={<Checkbox checked={filters.isConnected} onChange={() => handleBooleanFilterChange('isConnected')} />}
          label='Is Connected'
        />
        <FormControlLabel
          disabled={viewType === 'scheduled' ? filters.isConnected : filters.isConnected}
          sx={{ display: viewType === 'scheduled' ? 'none' : 'auto' }}
          control={<Checkbox checked={isNotConnected} onChange={() => setIsNotConnected(!isNotConnected)} />}
          label='Is Not Connected'
        />

        <FormControlLabel
          disabled={isNotContacted}
          sx={{ display: viewType === 'scheduled' ? 'auto' : 'none' }}
          control={<Checkbox checked={filters.isContacted} onChange={() => handleBooleanFilterChange('isContacted')} />}
          label='Is Contacted'
        />
        <FormControlLabel
          disabled={viewType === 'scheduled' ? filters.isContacted : filters.isContacted}
          sx={{ display: viewType === 'scheduled' ? 'auto' : 'none' }}
          control={<Checkbox checked={isNotContacted} onChange={() => setIsNotContacted(!isNotContacted)} />}
          label='Is Not Contacted'
        />
      </FormGroup>
    </Box>
  )

  // Update the effect to handle loading state
  useEffect(() => {
    const fetchTotalCountConversations = async () => {
      setIsCountLoading(true)
      try {
        const activeClassifications =
          filters.classifications.length > 0
            ? filters.classifications
            : [
                ClassificationType.POSITIVE,
                ClassificationType.NEUTRAL,
                ClassificationType.NEGATIVE,
                ClassificationType.NO_RESPONSE,
                ClassificationType.OUT_OF_OFFICE
              ]

        let emailParam: boolean | undefined = filters.hasEmail ? true : undefined
        let linkedinParam: boolean | undefined = filters.hasLinkedin ? true : undefined

        if (filters.hasOnlyEmail) {
          emailParam = true
          linkedinParam = false
        } else if (filters.hasOnlyLinkedin) {
          emailParam = false
          linkedinParam = true
        }

        const response = await getInboxLeadsApi({
          page: 1,
          limit: 100,
          classifications: activeClassifications,
          orderBy: sortOrder,
          fromDate: startDate?.toISOString().split('T')[0] || undefined,
          toDate: endDate?.toISOString().split('T')[0] || undefined,
          search: debouncedSearchTerm || undefined,
          isEmail: emailParam,
          isLinkedin: linkedinParam,
          isEngaged: filters.isEngaged || undefined,
          isConnected: isNotConnected ? false : filters.isConnected || undefined
        })

        if (response.stats) {
          let count = parseInt(response.stats.totalLeadsContacted)

          if (startDate || endDate) {
            count = parseInt(response.stats.totalLeadsContacted)
          } else {
            if (filters.hasEmail) {
              count = parseInt(response.stats.totalLeadsEmail)
            } else if (filters.hasLinkedin) {
              count = parseInt(response.stats.totalLeadsLinkedin)
            } else if (filters.hasOnlyEmail) {
              count = parseInt(response.stats.totalLeadsEmailOnly)
            } else if (filters.hasOnlyLinkedin) {
              count = parseInt(response.stats.totalLeadsLinkedinOnly)
            }

            if (filters.isEngaged) {
              count = parseInt(response.stats.totalLeadsEngaged)
            }
          }

          setTotalCount(count)
        }
      } catch (error) {
        console.error('Error fetching total count:', error)
      } finally {
        setIsCountLoading(false)
      }
    }

    const fetchTotalCountScheduled = async () => {
      setIsCountLoading(true)
      try {
        // Initialize email and linkedin params
        let emailParam: boolean | undefined = filters.hasEmail ? true : undefined
        let linkedinParam: boolean | undefined = filters.hasLinkedin ? true : undefined

        // Handle "only" filters
        if (filters.hasOnlyEmail) {
          emailParam = true
          linkedinParam = false
        } else if (filters.hasOnlyLinkedin) {
          emailParam = false
          linkedinParam = true
        }

        const response = await getScheduledMessages(1, 100, {
          isEmail: emailParam,
          isLinkedin: linkedinParam,
          isEngaged: filters.isEngaged || undefined,
          orderBy: sortOrder,
          fromDate: dateRange[0]?.toISOString().split('T')[0] || undefined,
          toDate: dateRange[1]?.toISOString().split('T')[0] || undefined,
          search: debouncedSearchTerm || undefined,
          isContacted: isNotContacted ? false : filters.isContacted || undefined
        })

        if (response.stats?.totalScheduled) {
          setTotalCount(parseInt(response.stats.totalScheduled))
        }
      } catch (error) {
        console.error('Error fetching total count:', error)
      } finally {
        setIsCountLoading(false)
      }
    }

    // Reset count before fetching new data
    setTotalCount(0)

    if (viewType === 'conversations') {
      fetchTotalCountConversations()
    } else {
      fetchTotalCountScheduled()
    }
  }, [viewType, filters, sortOrder, dateRange, debouncedSearchTerm, isNotConnected, isNotContacted, startDate, endDate])

  // Update the handleDateRangeChange function
  const handleDateRangeChange = (dates: [Date | null, Date | null]) => {
    const [start, end] = dates
    setDateRange(dates)

    // Handle both setting and removing dates
    const fromDate = start ? start.toISOString().split('T')[0] : undefined
    const toDate = end ? new Date(end.setHours(23, 59, 59)).toISOString() : undefined

    // Always fetch threads, even when removing dates
    if (viewType === 'conversations') {
      fetchEmailThreads(1, {
        ...filters,
        fromDate,
        toDate
      })
    } else {
      fetchScheduledMessages(1, {
        ...filters,
        fromDate,
        toDate
      })
    }
  }

  return (
    <Box sx={{ height: '100%' }}>
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 2,
          bgcolor: '#F8FAFC', // Light gray background
          // bgcolor: 'red', // Light gray background
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid #E2E8F0',
          px: 2,
          py: 1.5
        }}
      >
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            alignItems: 'center',
            mb: 1
            // height: '40px'
            // bgColor: 'red !important'
          }}
        >
          <motion.div style={{ flex: 1 }} variants={searchBarVariants} initial='rest' whileHover='hover'>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                bgcolor: '#FFFFFF',
                px: 2,
                py: 1,
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                transition: 'all 0.2s ease',
                '&:hover': {
                  bgcolor: '#FFFFFF',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                  borderColor: '#CBD5E1'
                }
              }}
            >
              <Search size={16} color='#64748B' style={{ opacity: 0.7 }} />
              <InputBase
                placeholder='Search conversations...'
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                sx={{
                  ml: 1.5,
                  flex: 1,
                  fontSize: '0.875rem',
                  color: '#1E293B',
                  '& input': {
                    padding: '2px 0',
                    '&::placeholder': {
                      color: '#94A3B8',
                      opacity: 0.7
                    }
                  }
                }}
              />
            </Box>
          </motion.div>

          <motion.div variants={filterButtonVariants} initial='rest' whileHover='hover'>
            <IconButton
              size='small'
              onClick={handleFilterClick}
              sx={{
                bgcolor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '10px',
                p: 1,
                transition: 'all 0.2s ease',
                '&:hover': {
                  bgcolor: '#FFFFFF',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
                }
              }}
            >
              <Filter size={16} style={{ color: '#64748B', opacity: 0.7 }} />
            </IconButton>
          </motion.div>
        </Box>

        <Box
          sx={{
            display: 'flex',
            gap: 0.75,
            flexWrap: 'wrap'
          }}
        >
          {filters.classifications.map(classification => (
            <motion.div key={classification} variants={itemVariants} initial='hidden' animate='visible'>
              <Chip
                label={classification}
                size='small'
                onDelete={() => handleClassificationChange(classification)}
                sx={{
                  height: 24,
                  fontSize: '0.75rem',
                  bgcolor: '#FFFFFF',
                  border: `1px solid ${theme.palette.primary.main}`,
                  color: 'primary.main',

                  '& .MuiChip-deleteIcon': {
                    fontSize: '16px',
                    color: 'primary.main',
                    opacity: 0.7,
                    transition: 'transform 0.3s ease',
                    '&:hover': {
                      transform: 'rotate(360deg) scale(1.2)',
                      opacity: 1,
                      color: 'primary.main'
                    }
                  }
                }}
              />
            </motion.div>
          ))}

          {/* Add a combined filters chip if any filters are active */}

          {startDate && (
            <motion.div variants={itemVariants} initial='hidden' animate='visible'>
              <Chip
                label={`From ${startDate?.toLocaleDateString()}`}
                size='small'
                onDelete={() => {
                  setStartDate(null)
                  setEndDate(null)
                  // Trigger a new fetch without date filters
                  if (viewType === 'conversations') {
                    fetchEmailThreads(1, {
                      ...filters,
                      fromDate: undefined,
                      toDate: undefined
                    })
                  } else {
                    fetchScheduledMessages(1, {
                      ...filters,
                      fromDate: undefined,
                      toDate: undefined
                    })
                  }
                }}
                sx={{
                  height: 24,
                  fontSize: '0.75rem',
                  bgcolor: '#FFFFFF',
                  border: `1px solid ${theme.palette.primary.main}`,
                  color: 'primary.main',

                  '& .MuiChip-deleteIcon': {
                    fontSize: '16px',
                    color: 'primary.main',
                    opacity: 0.7,
                    transition: 'transform 0.3s ease',
                    '&:hover': {
                      transform: 'rotate(360deg) scale(1.2)',
                      opacity: 1,
                      color: 'primary.main'
                    }
                  }
                }}
              />
            </motion.div>
          )}
          {endDate && (
            <motion.div variants={itemVariants} initial='hidden' animate='visible'>
              <Chip
                label={`To ${endDate?.toLocaleDateString()}`}
                size='small'
                onDelete={() => {
                  setStartDate(null)
                  setEndDate(null)
                  // Trigger a new fetch without date filters
                  if (viewType === 'conversations') {
                    fetchEmailThreads(1, {
                      ...filters,
                      fromDate: undefined,
                      toDate: undefined
                    })
                  } else {
                    fetchScheduledMessages(1, {
                      ...filters,
                      fromDate: undefined,
                      toDate: undefined
                    })
                  }
                }}
                sx={{
                  height: 24,
                  fontSize: '0.75rem',
                  bgcolor: '#FFFFFF',
                  border: `1px solid ${theme.palette.primary.main}`,
                  color: 'primary.main',

                  '& .MuiChip-deleteIcon': {
                    fontSize: '16px',
                    color: 'primary.main',
                    opacity: 0.7,
                    transition: 'transform 0.3s ease',
                    '&:hover': {
                      transform: 'rotate(360deg) scale(1.2)',
                      opacity: 1,
                      color: 'primary.main'
                    }
                  }
                }}
              />
            </motion.div>
          )}
          {filters.hasEmail && (
            <motion.div variants={itemVariants} initial='hidden' animate='visible'>
              <Chip
                label='HasEmail'
                size='small'
                onDelete={() => {
                  setStartDate(null)
                  setEndDate(null)
                  setFilters(prev => ({
                    ...prev,
                    hasEmail: false,
                    hasLinkedin: false,
                    isEngaged: false
                  }))
                }}
                sx={{
                  height: 24,
                  fontSize: '0.75rem',
                  bgcolor: '#FFFFFF',
                  border: `1px solid ${theme.palette.primary.main}`,
                  color: 'primary.main',

                  '& .MuiChip-deleteIcon': {
                    fontSize: '16px',
                    color: 'primary.main',
                    opacity: 0.7,
                    transition: 'transform 0.3s ease',
                    '&:hover': {
                      transform: 'rotate(360deg) scale(1.2)',
                      opacity: 1,
                      color: 'primary.main'
                    }
                  }
                }}
              />
            </motion.div>
          )}

          {filters.hasLinkedin && (
            <motion.div variants={itemVariants} initial='hidden' animate='visible'>
              <Chip
                label='Has LinkedIn'
                size='small'
                onDelete={() => handleBooleanFilterChange('hasLinkedin')}
                sx={{
                  height: 24,
                  fontSize: '0.75rem',
                  bgcolor: '#FFFFFF',
                  border: `1px solid ${theme.palette.primary.main}`,
                  color: 'primary.main',
                  '& .MuiChip-deleteIcon': {
                    fontSize: '16px',
                    color: 'primary.main',
                    opacity: 0.7,
                    transition: 'transform 0.3s ease',
                    '&:hover': {
                      transform: 'rotate(360deg) scale(1.2)',
                      opacity: 1,
                      color: 'primary.main'
                    }
                  }
                }}
              />
            </motion.div>
          )}

          {filters.hasOnlyEmail && (
            <motion.div variants={itemVariants} initial='hidden' animate='visible'>
              <Chip
                label='Has Only Email'
                size='small'
                onDelete={() => handleOnlyFilterChange('hasOnlyEmail')}
                sx={{
                  height: 24,
                  fontSize: '0.75rem',
                  bgcolor: '#FFFFFF',
                  border: `1px solid ${theme.palette.primary.main}`,
                  color: 'primary.main',
                  '& .MuiChip-deleteIcon': {
                    fontSize: '16px',
                    color: 'primary.main',
                    opacity: 0.7,
                    transition: 'transform 0.3s ease',
                    '&:hover': {
                      transform: 'rotate(360deg) scale(1.2)',
                      opacity: 1,
                      color: 'primary.main'
                    }
                  }
                }}
              />
            </motion.div>
          )}

          {filters.hasOnlyLinkedin && (
            <motion.div variants={itemVariants} initial='hidden' animate='visible'>
              <Chip
                label='Has Only LinkedIn'
                size='small'
                onDelete={() => handleOnlyFilterChange('hasOnlyLinkedin')}
                sx={{
                  height: 24,
                  fontSize: '0.75rem',
                  bgcolor: '#FFFFFF',
                  border: `1px solid ${theme.palette.primary.main}`,
                  color: 'primary.main',
                  '& .MuiChip-deleteIcon': {
                    fontSize: '16px',
                    color: 'primary.main',
                    opacity: 0.7,
                    transition: 'transform 0.3s ease',
                    '&:hover': {
                      transform: 'rotate(360deg) scale(1.2)',
                      opacity: 1,
                      color: 'primary.main'
                    }
                  }
                }}
              />
            </motion.div>
          )}

          {filters.isEngaged && viewType !== 'scheduled' && (
            <motion.div variants={itemVariants} initial='hidden' animate='visible'>
              <Chip
                label='Engaged'
                size='small'
                onDelete={() => handleBooleanFilterChange('isEngaged')}
                sx={{
                  height: 24,
                  fontSize: '0.75rem',
                  bgcolor: '#FFFFFF',
                  border: `1px solid ${theme.palette.primary.main}`,
                  color: 'primary.main',
                  '& .MuiChip-deleteIcon': {
                    fontSize: '16px',
                    color: 'primary.main',
                    opacity: 0.7,
                    transition: 'transform 0.3s ease',
                    '&:hover': {
                      transform: 'rotate(360deg) scale(1.2)',
                      opacity: 1,
                      color: 'primary.main'
                    }
                  }
                }}
              />
            </motion.div>
          )}

          {filters.isConnected && viewType !== 'scheduled' && (
            <motion.div variants={itemVariants} initial='hidden' animate='visible'>
              <Chip
                label='Connected'
                size='small'
                onDelete={() => handleBooleanFilterChange('isConnected')}
                sx={{
                  height: 24,
                  fontSize: '0.75rem',
                  bgcolor: '#FFFFFF',
                  border: `1px solid ${theme.palette.primary.main}`,
                  color: 'primary.main',
                  '& .MuiChip-deleteIcon': {
                    fontSize: '16px',
                    color: 'primary.main',
                    opacity: 0.7,
                    transition: 'transform 0.3s ease',
                    '&:hover': {
                      transform: 'rotate(360deg) scale(1.2)',
                      opacity: 1,
                      color: 'primary.main'
                    }
                  }
                }}
              />
            </motion.div>
          )}

          {isNotConnected && viewType !== 'scheduled' && (
            <motion.div variants={itemVariants} initial='hidden' animate='visible'>
              <Chip
                label='Not Connected'
                size='small'
                onDelete={() => setIsNotConnected(false)}
                sx={{
                  height: 24,
                  fontSize: '0.75rem',
                  bgcolor: '#FFFFFF',
                  border: `1px solid ${theme.palette.primary.main}`,
                  color: 'primary.main',
                  '& .MuiChip-deleteIcon': {
                    fontSize: '16px',
                    color: 'primary.main',
                    opacity: 0.7,
                    transition: 'transform 0.3s ease',
                    '&:hover': {
                      transform: 'rotate(360deg) scale(1.2)',
                      opacity: 1,
                      color: 'primary.main'
                    }
                  }
                }}
              />
            </motion.div>
          )}

          {filters.isContacted && viewType === 'scheduled' && (
            <motion.div variants={itemVariants} initial='hidden' animate='visible'>
              <Chip
                label='Contacted'
                size='small'
                onDelete={() => handleBooleanFilterChange('isContacted')}
                sx={{
                  height: 24,
                  fontSize: '0.75rem',
                  bgcolor: '#FFFFFF',
                  border: `1px solid ${theme.palette.primary.main}`,
                  color: 'primary.main',
                  '& .MuiChip-deleteIcon': {
                    fontSize: '16px',
                    color: 'primary.main',
                    opacity: 0.7,
                    transition: 'transform 0.3s ease',
                    '&:hover': {
                      transform: 'rotate(360deg) scale(1.2)',
                      opacity: 1,
                      color: 'primary.main'
                    }
                  }
                }}
              />
            </motion.div>
          )}

          {isNotContacted && viewType === 'scheduled' && (
            <motion.div variants={itemVariants} initial='hidden' animate='visible'>
              <Chip
                label='Not Contacted'
                size='small'
                onDelete={() => setIsNotContacted(false)}
                sx={{
                  height: 24,
                  fontSize: '0.75rem',
                  bgcolor: '#FFFFFF',
                  border: `1px solid ${theme.palette.primary.main}`,
                  color: 'primary.main',
                  '& .MuiChip-deleteIcon': {
                    fontSize: '16px',
                    color: 'primary.main',
                    opacity: 0.7,
                    transition: 'transform 0.3s ease',
                    '&:hover': {
                      transform: 'rotate(360deg) scale(1.2)',
                      opacity: 1,
                      color: 'primary.main'
                    }
                  }
                }}
              />
            </motion.div>
          )}
        </Box>

        {/* Add total count display */}
        <motion.div
          variants={itemVariants}
          initial='hidden'
          animate='visible'
          style={{ minHeight: '24px' }} // Prevent layout shift
        >
          <Typography
            variant='caption'
            sx={{
              mt: '10px',
              color: isCountLoading ? 'text.secondary' : 'primary.black',
              fontSize: '0.75rem',
              fontWeight: 500,
              display: 'block',
              mb: 1,
              opacity: isCountLoading ? 0.7 : 1,
              transition: 'opacity 0.2s ease'
            }}
          >
            {isCountLoading ? (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
                Loading...
              </motion.span>
            ) : totalCount > 0 ? (
              `${totalCount} total ${viewType === 'conversations' ? 'conversations' : 'scheduled messages'}`
            ) : (
              `No ${viewType === 'conversations' ? 'conversations' : 'scheduled messages'}`
            )}
          </Typography>
        </motion.div>
      </Box>
      <List
        component={motion.div}
        variants={containerVariants}
        initial='hidden'
        animate='visible'
        sx={{
          p: 0,
          bgcolor: '#F8FAFC',
          // Add padding at the bottom to ensure last item is visible
          pb: 8,
          // Ensure the list takes remaining height
          height: 'calc(100% - 140px)', // Adjust this value based on your header height
          overflowY: 'auto'
        }}
      >
        {isLoading ? (
          <EmailListSkeleton size={10} />
        ) : (
          threads.map((thread, index) => (
            <motion.div
              key={thread.organizationLeadId}
              variants={itemVariants}
              ref={index === threads.length - 1 ? lastElementRef : undefined}
              style={{ padding: '4px 16px' }}
            >
              <ListItem
                button
                onClick={() => handleThreadClick(thread)}
                selected={selectedThreadId === thread.organizationLeadId.toString()}
                sx={{
                  borderRadius: '12px',
                  mb: 1,
                  bgcolor: '#FFFFFF',
                  p: 2,
                  '&:hover': {
                    bgcolor: '#F8FAFC'
                  },
                  '&.Mui-selected': {
                    bgcolor: '#EFF6FF',
                    '&:hover': {
                      bgcolor: '#DBEAFE'
                    }
                  }
                }}
              >
                <Stack direction='row' spacing={3} alignItems='flex-start' width='100%'>
                  <Box position='relative'>
                    <Avatar
                      src={thread.photoURL}
                      sx={{
                        width: 40,
                        height: 40,
                        fontSize: '1.1rem',
                        bgcolor: '#E2E8F0',
                        border: '2px solid #FFFFFF',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                      }}
                    >
                      {thread.name?.charAt(0)}
                    </Avatar>
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        bgcolor: getThreadClassificationColor(thread),
                        position: 'absolute',
                        bottom: -1,
                        right: -1,
                        border: '2px solid #FFFFFF',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                      }}
                    />
                  </Box>

                  <Box flex={1} minWidth={0}>
                    <Stack direction='row' alignItems='flex-start' justifyContent='space-between' spacing={2}>
                      <Box>
                        <Typography
                          variant='subtitle1'
                          sx={{
                            fontWeight: 600,
                            color: '#1E293B',
                            fontSize: '0.9375rem',
                            mb: 0.5
                          }}
                        >
                          {thread.name}
                        </Typography>

                        <Stack direction='row' spacing={1} alignItems='center' mb={1}>
                          {thread.type === 'linkedin_message' || thread.type === 'linkedin_connection_message' ? (
                            <Linkedin size={14} style={{ color: '#0A66C2' }} />
                          ) : (
                            <Mail size={14} style={{ color: '#4B5563' }} />
                          )}
                          <Typography
                            variant='caption'
                            sx={{
                              color: '#64748B',
                              fontSize: '0.75rem',
                              fontWeight: 500
                            }}
                          >
                            {thread.type === 'linkedin_connection_message'
                              ? 'Linkedin Connection'
                              : thread.type.replace(/_/g, ' ').toLowerCase()}
                          </Typography>
                          <Box
                            sx={{
                              width: '4px',
                              height: '4px',
                              borderRadius: '50%',
                              bgcolor: '#CBD5E1'
                            }}
                          />
                          <Typography
                            variant='caption'
                            sx={{
                              color: '#64748B',
                              fontSize: '0.75rem',
                              fontWeight: 500
                            }}
                          >
                            {getThreadCommunicationCount(thread)}
                          </Typography>
                        </Stack>

                        {thread.type !== 'linkedin_connection_message' && (
                          <Typography
                            variant='body2'
                            noWrap
                            sx={{
                              color: '#64748B',
                              // color: 'red',
                              fontSize: '0.8125rem',
                              maxWidth: '250px',
                              lineHeight: 1.5
                            }}
                          >
                            {getThreadContent(thread)}
                          </Typography>
                        )}
                      </Box>

                      <Typography
                        variant='caption'
                        sx={{
                          color: '#94A3B8',
                          fontSize: '0.75rem',
                          fontWeight: 500,
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {getFormattedDate(thread)}
                      </Typography>
                    </Stack>
                  </Box>
                </Stack>
              </ListItem>
            </motion.div>
          ))
        )}
      </List>

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={handleFilterClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right'
        }}
        sx={{
          '& .MuiPopover-paper': {
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            borderRadius: '12px',
            border: '1px solid #E2E8F0'
          }
        }}
      >
        {filterPopoverContent}
      </Popover>
    </Box>
  )
}

export default EmailList
