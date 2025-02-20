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
  Grid,
  Button,
  Popover,
  IconButton,
  Checkbox,
  FormControlLabel,
  FormControl,
  InputLabel,
  MenuItem,
  Divider,
  Skeleton,
  Fade
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import SearchIcon from '@mui/icons-material/Search'
import FilterListIcon from '@mui/icons-material/FilterList'
import { useLeads } from 'src/context/leads/LeadsContext'
import { LeadListItem } from 'src/services/leads/leads.service'
import { format, parseISO, differenceInMinutes, differenceInHours, differenceInDays } from 'date-fns'
import { DateRange, Range } from 'react-date-range'
import { enUS } from 'date-fns/locale' // Import the English locale
import 'react-date-range/dist/styles.css'
import 'react-date-range/dist/theme/default.css'
import LeadInfoDrawer from 'src/sharedComponents/leadInfoDrawer'
import { Tooltip } from '@mui/material'
import CheckIcon from '@mui/icons-material/Check'

// Custom type for date range
type CustomRangeValue = {
  start: Date | undefined
  end: Date | undefined
}

enum LeadStatus {
  CONTACTED = 'contacted',
  NOT_CONTACTED = 'not_contacted'
}

const LeadGridSkeleton = () => {
  const rows = 10 // Match default page size
  const theme = useTheme()

  return (
    <Box sx={{ width: '100%', px: 5 }}>
      {/* Header row */}
      <Box sx={{ display: 'flex', mb: 2, py: 2, borderBottom: '1px solid rgba(0, 0, 0, 0.12)' }}>
        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
          <Skeleton variant='text' width={100} height={24} />
        </Box>
        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
          <Skeleton variant='text' width={80} height={24} />
        </Box>
        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
          <Skeleton variant='text' width={120} height={24} />
        </Box>
        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
          <Skeleton variant='text' width={140} height={24} />
        </Box>
        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
          <Skeleton variant='text' width={100} height={24} />
        </Box>
      </Box>

      {/* Data rows */}
      {Array(rows)
        .fill(0)
        .map((_, index) => (
          <Box
            key={index}
            sx={{
              display: 'flex',
              py: 2,
              borderBottom: '1px solid rgba(0, 0, 0, 0.06)',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.04)'
              }
            }}
          >
            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
              <Skeleton variant='circular' width={32} height={32} />
              <Skeleton variant='text' width={120} height={24} />
            </Box>
            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
              <Skeleton variant='text' width={150} height={24} />
            </Box>
            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
              <Skeleton variant='circular' width={30} height={30} />
              <Skeleton variant='text' width={130} height={24} />
            </Box>
            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
              <Skeleton variant='text' width={140} height={24} />
            </Box>
            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
              <Skeleton variant='text' width={100} height={24} />
            </Box>
          </Box>
        ))}
    </Box>
  )
}

const LeadGrid: React.FC = () => {
  const router = useRouter()
  const { leads, loading, totalRecords, fetchLeadsList, recordsPerPage } = useLeads()
  const theme = useTheme()

  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: recordsPerPage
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
  const [campaignCreatedDateRange, setCampaignCreatedDateRange] = useState<Range[]>([
    {
      startDate: undefined,
      endDate: undefined,
      key: 'selection'
    }
  ])

  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null)

  const [showLastContactedRange, setShowLastContactedRange] = useState(false)
  const [showCampaignCreatedRange, setShowCampaignCreatedRange] = useState(false)

  const [selectedLeadId, setSelectedLeadId] = useState<number | undefined>()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const open = Boolean(anchorEl)
  const id = open ? 'filter-popover' : undefined

  const clearFilters = () => {
    setLeadStatus('')
    setLastContactedDateRange([{ startDate: undefined, endDate: undefined, key: 'selection' }])
    setCampaignCreatedDateRange([{ startDate: undefined, endDate: undefined, key: 'selection' }])
    setShowLastContactedRange(false)
    setShowCampaignCreatedRange(false)
    fetchLeads(1, paginationModel.pageSize, searchValue)
  }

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

    if (showCampaignCreatedRange && campaignCreatedDateRange[0].startDate && campaignCreatedDateRange[0].endDate) {
      params.push(
        `filter.campaign.createdAt=$btw:${campaignCreatedDateRange[0].startDate.toISOString()},${campaignCreatedDateRange[0].endDate.toISOString()}`
      )
    }

    return params.join('&')
  }, [leadStatus, lastContactedDateRange, campaignCreatedDateRange, showLastContactedRange, showCampaignCreatedRange])

  const fetchLeads = useCallback(
    (page: number, pageSize: number, search: string) => {
      const filterParams = buildFilterParams()
      console.log('Fetching leads with search:', search, 'and filters:', filterParams)
      fetchLeadsList(page, pageSize, filterParams, search)
    },
    [fetchLeadsList, buildFilterParams]
  )

  useEffect(() => {
    const { page, limit } = router.query
    if (page && limit) {
      const newPage = parseInt(page as string)
      const newPageSize = parseInt(limit as string)
      setPaginationModel({
        page: newPage - 1,
        pageSize: newPageSize
      })
      fetchLeads(newPage, newPageSize, searchValue)
    } else {
      fetchLeads(1, recordsPerPage, searchValue)
    }
  }, [recordsPerPage, searchValue, router.query])

  const handlePaginationModelChange = (newModel: GridPaginationModel) => {
    setPaginationModel(newModel)
    fetchLeads(newModel.page + 1, newModel.pageSize, searchValue)
    router.push(
      {
        pathname: router.pathname,
        query: { ...router.query, page: newModel.page + 1, limit: newModel.pageSize }
      },
      undefined,
      { shallow: true }
    )
  }

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchValue(event.target.value)
    fetchLeads(1, paginationModel.pageSize, event.target.value)
  }

  const handleRowClick = (params: GridRowParams) => {
    setSelectedLeadId(Number(params.id))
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
          <Typography variant='body2' color='primary.black'>
            {params.value}
          </Typography>
        </Box>
      )
    },
    {
      field: 'Title',
      headerName: 'Title',
      flex: 1,
      valueGetter: (params: GridValueGetterParams<LeadListItem>) => `${params.row.firstName} ${params.row.lastName}`,
      renderCell: (params: GridRenderCellParams<LeadListItem>) => (
        <Tooltip title={params.row.leadTitle} followCursor={true}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant='body2' color='primary.black'>
              {params.row.leadTitle}
            </Typography>
          </Box>
        </Tooltip>
      )
    },
    {
      field: 'companyName',
      headerName: 'Company',
      flex: 1,
      filterable: true,
      renderCell: (params: GridRenderCellParams<LeadListItem>) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Fade in={true} timeout={800}>
            <Avatar
              src={params.row.companyLogoURL || '/default-company-logo.png'}
              sx={{
                width: 30,
                height: 30,
                bgcolor: theme.palette.primary.white
              }}
            >
              {params.row.companyName?.charAt(0)}
            </Avatar>
          </Fade>
          <Typography variant='body2' color='primary.black'>
            {params.row.companyName}
          </Typography>
        </Box>
      )
    },
    // {
    //   field: 'email',
    //   headerName: 'Email',
    //   flex: 1
    // },
    {
      field: 'lastCommunication',
      headerName: 'Last Communication',
      flex: 1,
      renderCell: (params: GridRenderCellParams<LeadListItem>) => {
        if (!params.value)
          return (
            <Typography variant='body2' color='primary.black'>
              Not contacted
            </Typography>
          )

        const date = parseISO(params.value)
        const now = new Date()
        const diffInMinutes = differenceInMinutes(now, date)
        const diffInHours = differenceInHours(now, date)
        const diffInDays = differenceInDays(now, date)

        let timeText
        if (diffInMinutes < 60) {
          timeText = `${diffInMinutes}m ago`
        } else if (diffInHours < 24) {
          timeText = `${diffInHours}h ago`
        } else if (diffInDays < 7) {
          timeText = `${diffInDays}d ago`
        } else {
          timeText = format(date, 'MMM d, h:mm a')
        }

        return (
          <Typography variant='body2' color='primary.black'>
            {timeText}
          </Typography>
        )
      }
    },
    {
      field: 'campaignName',
      headerName: 'Campaign',
      flex: 1,
      filterable: true,
      renderCell: (params: GridRenderCellParams<LeadListItem>) => (
        <Typography variant='body2' color='primary.black'>
          {params.value || 'No Campaign'}
        </Typography>
      )
    }

    // {
    //   field: 'campaignCreatedAt',
    //   headerName: 'Campaign Created',
    //   flex: 1,
    //   renderCell: (params: GridRenderCellParams<LeadListItem>) => {
    //     const date = new Date(params.value)
    //     return (
    //       <Typography variant='body2'>
    //         {date.toLocaleDateString('en-US', {
    //           year: 'numeric',
    //           month: 'short',
    //           day: 'numeric'
    //         })}
    //       </Typography>
    //     )
    //   }
    // }
  ]

  useEffect(() => {
    fetchLeads(paginationModel.page + 1, paginationModel.pageSize, searchValue)
  }, [leadStatus, lastContactedDateRange, campaignCreatedDateRange, searchValue, paginationModel])

  console.log('leads', leads)

  return (
    <Box
      sx={{
        py: 3,
        px: 5,
        // pl: 2,
        backgroundColor: theme.palette.primary.white,
        borderRadius: '12px',
        mt: 1
        // boxShadow: '0px 2px 10px 0px rgba(50, 71, 92, 0.1)'
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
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
          sx={{ ml: 6, width: '20%' }}
        />
        <IconButton
          onClick={handleClick}
          aria-describedby={id}
          sx={{
            mr: 6,
            border: `1px solid ${'#d2d7db'}`,
            backgroundColor: theme.palette.primary.white,
            // color: theme.palette.primary.white,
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
        sx={{ mt: 1 }}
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
        // sx={{ backgroundColor: '' }}
      >
        <Box sx={{ p: 4, width: 400, backgroundColor: theme.palette.primary.white }}>
          <FormControl fullWidth sx={{ mb: 2, borderBottom: '1px solid #E0E0E0' }}>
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
                Lead Status Filter
              </Typography>
            </MenuItem>
            <Divider />
            <MenuItem
              value=''
              onClick={() => setLeadStatus('')}
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 2,
                pl: 4
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: '#9E9E9E',
                    marginRight: '8px',
                    display: 'inline-block'
                  }}
                />
                All
              </div>
              {leadStatus === '' && <CheckIcon sx={{ color: '#4CAF50', mr: 1, fontSize: 16 }} />}
            </MenuItem>
            <MenuItem
              value={LeadStatus.CONTACTED}
              onClick={() => setLeadStatus(LeadStatus.CONTACTED)}
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 2,
                pl: 4
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: '#4CAF50',
                    marginRight: '8px',
                    display: 'inline-block'
                  }}
                />
                Contacted
              </div>
              {leadStatus === LeadStatus.CONTACTED && <CheckIcon sx={{ color: '#4CAF50', mr: 1, fontSize: 16 }} />}
            </MenuItem>
            <MenuItem
              value={LeadStatus.NOT_CONTACTED}
              onClick={() => setLeadStatus(LeadStatus.NOT_CONTACTED)}
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 2,
                pl: 4
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: '#F44336',
                    marginRight: '8px',
                    display: 'inline-block'
                  }}
                />
                Not Contacted
              </div>
              {leadStatus === LeadStatus.NOT_CONTACTED && <CheckIcon sx={{ color: '#4CAF50', mr: 1, fontSize: 16 }} />}
            </MenuItem>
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
                onChange={item => {
                  setLastContactedDateRange([item.selection])
                  fetchLeads(1, paginationModel.pageSize, searchValue)
                }}
                // scroll={{ enabled: true }}
                // direction='horizontal'
                moveRangeOnFirstSelection={false}
                ranges={lastContactedDateRange}
                locale={enUS}
              />
            </Box>
          )}

          <Box sx={{ my: 2 }} />

          <FormControlLabel
            control={
              <Checkbox
                checked={showCampaignCreatedRange}
                onChange={e => setShowCampaignCreatedRange(e.target.checked)}
              />
            }
            label='Filter by Campaign Created Date'
          />

          {showCampaignCreatedRange && (
            <>
              <Typography variant='subtitle1' gutterBottom>
                Campaign Created Date Range
              </Typography>
              <DateRange
                editableDateInputs={true}
                onChange={item => {
                  setCampaignCreatedDateRange([item.selection])
                  fetchLeads(1, paginationModel.pageSize, searchValue)
                }}
                moveRangeOnFirstSelection={false}
                ranges={campaignCreatedDateRange}
                locale={enUS}
              />
            </>
          )}

          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between' }}>
            <Button
              variant='outlined'
              onClick={clearFilters}
              sx={{
                background: 'none',
                borderRadius: '12px',

                '&:hover': {
                  backgroundColor: theme.palette.primary.main,
                  color: theme.palette.primary.white,
                  '&:after': {
                    display: 'none'
                  }
                }
              }}
            >
              Clear Filters
            </Button>
            <Button
              variant='contained'
              sx={{
                background: 'none',
                borderRadius: '12px',
                backgroundColor: theme.palette.primary.main,
                color: theme.palette.primary.white,
                '&:hover': {
                  '&:after': {
                    display: 'none'
                  }
                }
              }}
              onClick={handleClose}
            >
              Apply Filters
            </Button>
          </Box>
        </Box>
      </Popover>

      <Box sx={{ height: 'calc(100vh - 200px)', width: '100%', px: 0 }}>
        {loading ? (
          <LeadGridSkeleton />
        ) : leads && leads.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              textAlign: 'center'
            }}
          >
            <Typography variant='h6' color='textSecondary'>
              No leads available
            </Typography>
            <Typography variant='body2' color='textSecondary'>
              Try adjusting your search or filters to find what you&apos;re looking for
            </Typography>
          </Box>
        ) : (
          <DataGrid
            rows={leads || []}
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
            slots={{
              toolbar: () => null,
              columnMenu: () => null
            }}
            sx={{
              // mx: 2,
              px: 5,

              '& .MuiDataGrid-columnHeaders': {
                // backgroundColor: '#1d283df0',

                backgroundColor: theme.palette.primary.white,
                color: theme.palette.primary.black
              },
              '& .MuiDataGrid-columnHeader': {
                '& .MuiDataGrid-columnHeaderTitleContainer': {
                  '& .MuiDataGrid-iconButtonContainer': {
                    '& .MuiButtonBase-root': {
                      display: 'none !important',
                      px: 4,
                      color: theme.palette.primary.white
                    }
                  }
                },
                '& .MuiDataGrid-menuIcon': {
                  '& .MuiButtonBase-root': {
                    display: 'none !important'
                    // color: theme.palette.primary.white
                  }
                }
              },
              // Updated scrollbar styles
              '& .MuiDataGrid-virtualScroller': {
                '&::-webkit-scrollbar': {
                  width: '8px',
                  height: '0px' // Set height to 0 to hide horizontal scrollbar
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
                scrollbarColor: `${'#1d283df0'} transparent`
              }
            }}
          />
        )}
      </Box>

      <LeadInfoDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} leadId={selectedLeadId} />
    </Box>
  )
}

export default LeadGrid
