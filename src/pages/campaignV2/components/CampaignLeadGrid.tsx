import React, { useEffect, useState, useCallback } from 'react'
import {
  DataGrid,
  GridColDef,
  GridPaginationModel,
  GridRenderCellParams,
  GridValueGetterParams,
  GridRowParams
} from '@mui/x-data-grid'
import { useRouter } from 'next/router'
import {
  Avatar,
  Box,
  Typography,
  TextField,
  InputAdornment,
  IconButton,
  Checkbox,
  FormControlLabel,
  Popover,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Chip
} from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import FilterListIcon from '@mui/icons-material/FilterList'
import { useTheme } from '@mui/material/styles'
import { LeadListItem } from 'src/services/leads/leads.service'
import { format, parseISO } from 'date-fns'
import { DateRange, Range } from 'react-date-range'
import { enUS } from 'date-fns/locale'
import { getCampaignLeads } from 'src/services/campaignV2/campaignV2.service'
import 'react-date-range/dist/styles.css'
import 'react-date-range/dist/theme/default.css'
import LeadInfoDrawer from 'src/sharedComponents/leadInfoDrawer'
import { motion, AnimatePresence } from 'framer-motion'

enum LeadStatus { //just keeping them for the search
  CONTACTED = 'contacted',
  NOT_CONTACTED = 'not_contacted'
}

enum LeadResearchStatus {
  RESEARCHING = 'researching',
  ERROR_ON_RESEARCH = 'error_on_research',
  WRITING_EMAIL = 'writing_email',
  ERROR_ON_WRITING_EMAIL = 'error_on_writing_email',
  EMAIL_GENERATED = 'email_generated',
  CONTACTED = 'contacted',
  NOT_CONTACTED = 'not_contacted',
  LEAD_REPLIED = 'replied'
}

interface CampaignLeadGridProps {
  parentId: number
}

const LoaderKeyframes = `
.status-loader {
  height: 12px;
  width: 30px;
  --_g: no-repeat radial-gradient(farthest-side,currentColor 90%,transparent);
  background: var(--_g), var(--_g), var(--_g), var(--_g);
  background-size: 20% 50%;
  animation: statusLoader 1s infinite linear alternate;
  display: inline-block;
  margin-left: 4px;
}

@keyframes statusLoader {
  0%,
  5%    {background-position: calc(0*100%/3) 50% ,calc(1*100%/3) 50% ,calc(2*100%/3) 50% ,calc(3*100%/3) 50% }
  12.5% {background-position: calc(0*100%/3) 0   ,calc(1*100%/3) 50% ,calc(2*100%/3) 50% ,calc(3*100%/3) 50% }
  25%   {background-position: calc(0*100%/3) 0   ,calc(1*100%/3) 0   ,calc(2*100%/3) 50% ,calc(3*100%/3) 50% }
  37.5% {background-position: calc(0*100%/3) 100%,calc(1*100%/3) 0   ,calc(2*100%/3) 0   ,calc(3*100%/3) 50% }
  50%   {background-position: calc(0*100%/3) 100%,calc(1*100%/3) 100%,calc(2*100%/3) 0   ,calc(3*100%/3) 0   }
  62.5% {background-position: calc(0*100%/3) 50% ,calc(1*100%/3) 100%,calc(2*100%/3) 100%,calc(3*100%/3) 0   }
  75%   {background-position: calc(0*100%/3) 50% ,calc(1*100%/3) 50% ,calc(2*100%/3) 100%,calc(3*100%/3) 100%}
  87.5% {background-position: calc(0*100%/3) 50% ,calc(1*100%/3) 50% ,calc(2*100%/3) 50% ,calc(3*100%/3) 100%}
  95%,
  100%  {background-position: calc(0*100%/3) 50% ,calc(1*100%/3) 50% ,calc(2*100%/3) 50% ,calc(3*100%/3) 50% }
}`

const CampaignLeadGrid: React.FC<CampaignLeadGridProps> = ({ parentId }) => {
  const router = useRouter()
  const theme = useTheme()
  const [leads, setLeads] = useState<LeadListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [totalRecords, setTotalRecords] = useState(0)
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10
  })

  const [searchValue, setSearchValue] = useState('')
  const [leadStatus, setLeadStatus] = useState<LeadStatus | ''>('')
  const [lastContactedDateRange, setLastContactedDateRange] = useState<Range[]>([
    {
      startDate: undefined,
      endDate: undefined,
      key: 'selection'
    }
  ])
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null)
  const [showLastContactedRange, setShowLastContactedRange] = useState(false)
  const [selectedLeadId, setSelectedLeadId] = useState<number | undefined>()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const [previousLeads, setPreviousLeads] = useState<LeadListItem[]>([])
  const [updatedLeadIds, setUpdatedLeadIds] = useState<number[]>([])
  const [newLeadIds, setNewLeadIds] = useState<number[]>([])
  const [lastNotificationId, setLastNotificationId] = useState<string | null>(null)

  // const { notifications } = useNotifications()

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const open = Boolean(anchorEl)
  const id = open ? 'filter-popover' : undefined

  const buildFilterParams = useCallback(() => {
    const params: string[] = []

    if (leadStatus) {
      params.push(`filter.leadStatus=${leadStatus}`)
    }

    if (showLastContactedRange && lastContactedDateRange[0].startDate && lastContactedDateRange[0].endDate) {
      params.push(
        `filter.lastContactedAt=$btw:${lastContactedDateRange[0].startDate.toISOString()},${lastContactedDateRange[0].endDate.toISOString()}`
      )
    }

    return params.join('&')
  }, [leadStatus, lastContactedDateRange, showLastContactedRange])

  const fetchLeads = useCallback(
    async (page: number, pageSize: number, search: string) => {
      try {
        setLoading(true)
        const filterParams = buildFilterParams()
        const response = await getCampaignLeads(parentId, page, pageSize, filterParams, search)

        const oldLeadIds = new Set(previousLeads.map(lead => lead.leadId))
        const updatedIds: number[] = []
        const newIds: number[] = []

        response.data.forEach(lead => {
          if (!oldLeadIds.has(lead.leadId)) {
            newIds.push(lead.leadId)
          } else {
            const oldLead = previousLeads.find(l => l.leadId === lead.leadId)
            if (oldLead && JSON.stringify(oldLead) !== JSON.stringify(lead)) {
              updatedIds.push(lead.leadId)
            }
          }
        })

        setNewLeadIds(newIds)
        setUpdatedLeadIds(updatedIds)
        setPreviousLeads(response.data)
        setLeads(response.data)
        setTotalRecords(response.meta.totalItems)

        setTimeout(() => {
          setNewLeadIds([])
          setUpdatedLeadIds([])
        }, 2000)
      } catch (error) {
        console.error('Error fetching campaign leads:', error)
      } finally {
        setLoading(false)
      }
    },
    [parentId, buildFilterParams]
  )

  const clearFilters = () => {
    setLeadStatus('')
    setLastContactedDateRange([{ startDate: undefined, endDate: undefined, key: 'selection' }])
    setShowLastContactedRange(false)
    fetchLeads(1, paginationModel.pageSize, searchValue)
  }

  const handlePaginationModelChange = (newModel: GridPaginationModel) => {
    setPaginationModel(newModel)
    fetchLeads(newModel.page + 1, newModel.pageSize, searchValue)
  }

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchValue(event.target.value)
    fetchLeads(1, paginationModel.pageSize, event.target.value)
  }

  const handleRowClick = (params: GridRowParams) => {
    setSelectedLeadId(Number(params.row.organizationLeadId))
    setDrawerOpen(true)
  }

  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'Name',
      flex: 1,
      valueGetter: (params: GridValueGetterParams<LeadListItem>) => `${params.row.firstName} ${params.row.lastName}`,
      renderCell: (params: GridRenderCellParams<LeadListItem>) => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Avatar src={params.row.photoURL ?? ''} sx={{ marginRight: 2 }}>
            {params.row.firstName.charAt(0)}
            {params.row.lastName.charAt(0)}
          </Avatar>
          <Typography variant='body2'>{params.value}</Typography>
        </Box>
      )
    },
    {
      field: 'companyName',
      headerName: 'Company',
      flex: 1,
      renderCell: (params: GridRenderCellParams<LeadListItem>) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            src={params.row.companyLogoURL || '/default-company-logo.png'}
            sx={{
              width: 30,
              height: 30,
              bgcolor: theme.palette.primary.main // Fallback color when no logo
            }}
          >
            {params.row.companyName?.charAt(0)}
          </Avatar>
          <Typography variant='body2'>{params.row.companyName}</Typography>
        </Box>
      )
    },
    {
      field: 'email',
      headerName: 'Email',
      flex: 1
    },
    {
      field: 'leadStatus',
      headerName: 'Status',
      flex: 1,
      renderCell: (params: GridRenderCellParams<LeadListItem>) => {
        const status = params.row.leadStatus

        const getStatusConfig = (status: string) => {
          switch (status) {
            case LeadResearchStatus.RESEARCHING:
              return {
                color: theme.palette.primary.white,
                backgroundColor: 'orange',
                label: 'Researching'
              }
            case LeadResearchStatus.ERROR_ON_RESEARCH:
              return {
                color: theme.palette.primary.white,
                backgroundColor: theme.palette.error.dark,
                label: 'Research Error'
              }
            case LeadResearchStatus.WRITING_EMAIL:
              return {
                color: theme.palette.primary.white,
                backgroundColor: 'orange',
                label: 'Writing Email'
              }
            case LeadResearchStatus.ERROR_ON_WRITING_EMAIL:
              return {
                color: theme.palette.primary.white,
                backgroundColor: theme.palette.error.dark,
                label: 'Writing Error'
              }
            case LeadResearchStatus.EMAIL_GENERATED:
              return {
                color: theme.palette.primary.white,
                backgroundColor: theme.palette.success.main,
                label: 'Email Generated'
              }
            case LeadResearchStatus.CONTACTED:
              return {
                color: theme.palette.primary.white,
                backgroundColor: theme.palette.secondary.main,
                label: 'Contacted'
              }
            case LeadResearchStatus.LEAD_REPLIED:
              return {
                color: theme.palette.primary.white,
                backgroundColor: theme.palette.primary.dark,
                label: 'Lead Replied'
              }
            default:
              return {
                color: theme.palette.grey[600],
                backgroundColor: theme.palette.grey[100],
                label: 'Unknown'
              }
          }
        }

        const statusConfig = getStatusConfig(status)

        return (
          <>
            <style>{LoaderKeyframes}</style>
            <Chip
              label={
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {statusConfig.label}
                  {status === LeadResearchStatus.RESEARCHING && <span className='status-loader' />}
                </Box>
              }
              sx={{
                backgroundColor: statusConfig.backgroundColor,
                color: statusConfig.color,
                '& .MuiChip-label': {
                  fontWeight: 500
                }
              }}
            />
          </>
        )
      }
    },
    {
      field: 'organizationLeadCreatedAt',
      headerName: 'Added Date',
      flex: 1,
      valueGetter: (params: GridValueGetterParams<LeadListItem>) =>
        params.value ? format(parseISO(params.value), 'yyyy-MM-dd') : '',
      renderCell: (params: GridRenderCellParams<LeadListItem>) =>
        params.row.organizationLeadCreatedAt
          ? format(parseISO(params.row.organizationLeadCreatedAt), 'yyyy-MM-dd')
          : 'N/A'
    }
  ]

  const magicalMessages = [
    '✨ Refining your search results',
    '🔍 Exploring potential matches',
    '📊 Processing lead data',
    '🎯 Finding your ideal prospects'
  ]
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0)

  useEffect(() => {
    if (leads.length === 0 && !loading) {
      const interval = setInterval(() => {
        setCurrentMessageIndex(prev => (prev + 1) % magicalMessages.length)
      }, 3000)
      return () => clearInterval(interval)
    }
  }, [leads.length, loading])

  useEffect(() => {
    if (parentId) {
      fetchLeads(paginationModel.page + 1, paginationModel.pageSize, searchValue)
    }
  }, [paginationModel.page, paginationModel.pageSize, searchValue, parentId, fetchLeads])

  // useEffect(() => {
  //   const lastNotification = notifications[0]
  //   console.log('Current notification:', lastNotification, 'parentId:', parentId)

  //   const shouldRefresh =
  //     (lastNotification?.type === 'Lead Replied' && lastNotification?.id !== lastNotificationId) ||
  //     (lastNotification?.data?.campaignId === parentId && lastNotification?.id !== lastNotificationId && !loading)

  //   if (shouldRefresh) {
  //     console.log('Notification triggered refresh:', lastNotification)
  //     setLastNotificationId(lastNotification.id)
  //     fetchLeads(paginationModel.page + 1, paginationModel.pageSize, searchValue)
  //   } else {
  //     console.log('Notification did not trigger refresh. Conditions:', {
  //       isLeadReplied: lastNotification?.type === 'Lead Replied',
  //       campaignIdMatch: lastNotification?.data?.campaignId === parentId,
  //       notificationIdDifferent: lastNotification?.id !== lastNotificationId,
  //       notLoading: !loading
  //     })
  //   }
  // }, [notifications, parentId, lastNotificationId, paginationModel, searchValue, loading, fetchLeads])

  useEffect(() => {
    const handleLeadReplied = (event: CustomEvent) => {
      const { leadId, campaignId } = event.detail
      if (campaignId === parentId || !campaignId) {
        fetchLeads(paginationModel.page + 1, paginationModel.pageSize, searchValue)
      }
    }

    window.addEventListener('leadReplied', handleLeadReplied as EventListener)

    return () => {
      window.removeEventListener('leadReplied', handleLeadReplied as EventListener)
    }
  }, [parentId, paginationModel, searchValue, fetchLeads])

  return (
    <Box
      sx={{
        py: 3,
        backgroundColor: theme.palette.primary.white,
        borderRadius: '12px',
        mt: 1,
        boxShadow: '0px 0px 10px 1px rgba(0, 0, 0, 0.1)'
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, px: 6, py: 2 }}>
        <TextField
          variant='outlined'
          placeholder='Search leads...'
          value={searchValue}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <SearchIcon />
              </InputAdornment>
            )
          }}
          sx={{ width: '30%', borderRadius: '50px !important' }}
        />
        <IconButton
          onClick={handleClick}
          aria-describedby={id}
          sx={{
            border: `1px solid #d2d7db`,
            backgroundColor: theme.palette.primary.white,
            color: '#1d283df0',
            width: '40px',
            height: '40px',
            '&:hover': {
              border: `1px solid ${theme.palette.primary.main}`,
              backgroundColor: theme.palette.primary.white,
              color: theme.palette.primary.main
            }
          }}
        >
          <FilterListIcon />
        </IconButton>
      </Box>

      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right'
        }}
      >
        <Box sx={{ p: 4, width: 400, backgroundColor: theme.palette.primary.white }}>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Lead Status</InputLabel>
            <Select
              value={leadStatus}
              onChange={e => setLeadStatus(e.target.value as LeadStatus | '')}
              label='Lead Status'
            >
              <MenuItem value=''>All</MenuItem>
              <MenuItem value={LeadStatus.CONTACTED}>Contacted</MenuItem>
              <MenuItem value={LeadStatus.NOT_CONTACTED}>Not Contacted</MenuItem>
            </Select>
          </FormControl>

          <FormControlLabel
            control={
              <Checkbox checked={showLastContactedRange} onChange={e => setShowLastContactedRange(e.target.checked)} />
            }
            label='Filter by Last Contacted Date'
          />

          {showLastContactedRange && (
            <Box sx={{ width: 'fit-content' }}>
              <Typography variant='subtitle1' gutterBottom>
                Last Contacted Date Range
              </Typography>
              <DateRange
                editableDateInputs={true}
                onChange={item => setLastContactedDateRange([item.selection])}
                moveRangeOnFirstSelection={false}
                ranges={lastContactedDateRange}
                locale={enUS}
              />
            </Box>
          )}

          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between' }}>
            <Button variant='outlined' onClick={clearFilters}>
              Clear Filters
            </Button>
            <Button variant='contained' onClick={handleClose}>
              Apply Filters
            </Button>
          </Box>
        </Box>
      </Popover>

      <Box sx={{ height: 550, width: '100%' }}>
        {leads && leads.length === 0 && !loading ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              textAlign: 'center',
              gap: 2
            }}
          >
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <AnimatePresence mode='wait'>
                <motion.div
                  key={currentMessageIndex}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{
                    duration: 0.5,
                    ease: 'easeInOut'
                  }}
                >
                  <Typography variant='h6' sx={{ color: theme.palette.primary.main }}>
                    {magicalMessages[currentMessageIndex]}
                  </Typography>
                </motion.div>
              </AnimatePresence>

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.5 }}>
                <Typography variant='body1' color='textSecondary' sx={{ maxWidth: '100%', mt: 2 }}>
                  Lead sorcery takes time, please be patient
                </Typography>
              </motion.div>
            </motion.div>
          </Box>
        ) : (
          <DataGrid
            rows={leads}
            columns={columns}
            loading={loading}
            paginationMode='server'
            filterMode='server'
            rowCount={totalRecords}
            paginationModel={paginationModel}
            onPaginationModelChange={handlePaginationModelChange}
            pageSizeOptions={[10, 25, 50, 100]}
            onRowClick={handleRowClick}
            getRowId={(row: LeadListItem) => row.organizationLeadId}
            disableColumnFilter
            disableColumnSelector
            disableDensitySelector
            disableColumnMenu
            sx={{
              mx: 2,
              '& .MuiDataGrid-columnHeaders': {
                backgroundColor: theme.palette.primary.white,
                color: theme.palette.grey[600]
              },
              '& .MuiDataGrid-columnHeader': {
                '& .MuiDataGrid-columnHeaderTitleContainer': {
                  '& .MuiDataGrid-iconButtonContainer': {
                    '& .MuiButtonBase-root': {
                      color: theme.palette.primary.white
                    }
                  }
                }
              },
              '& .MuiDataGrid-virtualScroller': {
                '&::-webkit-scrollbar': {
                  width: '8px',
                  height: '0px'
                },
                '&::-webkit-scrollbar-track': {
                  background: 'transparent'
                },
                '&::-webkit-scrollbar-thumb': {
                  backgroundColor: '#1d283df0',
                  borderRadius: '4px',
                  '&:hover': {
                    backgroundColor: theme.palette.primary.dark
                  }
                },
                scrollbarWidth: 'thin',
                scrollbarColor: '#1d283df0 transparent'
              },
              '& .MuiDataGrid-row': {
                transition: 'background-color 0.3s ease',
                '&.highlight-new': {
                  backgroundColor: 'rgba(0, 230, 118, 0.1)',
                  animation: 'fadeHighlight 2s ease-out'
                },
                '&.highlight-update': {
                  backgroundColor: 'rgba(33, 150, 243, 0.1)',
                  animation: 'fadeHighlight 2s ease-out'
                }
              },
              '@keyframes fadeHighlight': {
                '0%': {
                  backgroundColor: 'rgba(33, 150, 243, 0.2)'
                },
                '100%': {
                  backgroundColor: 'transparent'
                }
              }
            }}
            getRowClassName={params => {
              if (newLeadIds.includes(params.row.leadId)) return 'highlight-new'
              if (updatedLeadIds.includes(params.row.leadId)) return 'highlight-update'
              return ''
            }}
          />
        )}
      </Box>

      <LeadInfoDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} leadId={selectedLeadId} />
    </Box>
  )
}

export default CampaignLeadGrid
