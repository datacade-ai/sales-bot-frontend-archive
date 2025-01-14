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
  FormControlLabel
} from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import FilterListIcon from '@mui/icons-material/FilterList'
import { useLeads } from 'src/context/leads/LeadsContext'
import { useTheme } from '@mui/material/styles'
import { LeadListItem } from 'src/services/leads/leads.service'
import { format, parseISO } from 'date-fns'
import { MenuItem, Select, FormControl, InputLabel } from '@mui/material'
import { DateRange, Range } from 'react-date-range'
import { enUS } from 'date-fns/locale' // Import the English locale
import 'react-date-range/dist/styles.css'
import 'react-date-range/dist/theme/default.css'
import LeadInfoDrawer from 'src/sharedComponents/leadInfoDrawer'
import { Tooltip } from '@mui/material'

// Custom type for date range
type CustomRangeValue = {
  start: Date | undefined
  end: Date | undefined
}

enum LeadStatus {
  CONTACTED = 'contacted',
  NOT_CONTACTED = 'not_contacted'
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
          <Typography variant='body2'>{params.value}</Typography>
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
            <Typography variant='body2'>{params.row.leadTitle}</Typography>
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
        return params.value ? new Date(params.value).toLocaleString() : 'Not contacted'
      }
    },
    {
      field: 'campaignName',
      headerName: 'Campaign',
      flex: 1,
      filterable: true,
      renderCell: (params: GridRenderCellParams<LeadListItem>) => {
        return params.value || 'No Campaign'
      }
    },
    {
      field: 'campaignCreatedAt',
      headerName: 'Campaign Created',
      flex: 1,
      renderCell: (params: GridRenderCellParams<LeadListItem>) => {
        const date = new Date(params.value)
        return (
          <Typography variant='body2'>
            {date.toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            })}
          </Typography>
        )
      }
    }
  ]

  useEffect(() => {
    fetchLeads(paginationModel.page + 1, paginationModel.pageSize, searchValue)
  }, [leadStatus, lastContactedDateRange, campaignCreatedDateRange, searchValue, paginationModel])

  console.log('leads', leads)

  return (
    <Box
      sx={{
        py: 3,
        px: 0,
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
          sx={{ width: '70%' }}
        />
        <IconButton
          onClick={handleClick}
          aria-describedby={id}
          sx={{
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
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Lead Status</InputLabel>
            <Select
              value={leadStatus}
              onChange={e => {
                const newStatus = e.target.value as LeadStatus | ''
                setLeadStatus(newStatus)
              }}
              sx={{
                backgroundColor: theme.palette.primary.white,
                color: theme.palette.primary.black,
                '&:hover': {
                  backgroundColor: theme.palette.primary.white,
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: theme.palette.primary.main
                  }
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: theme.palette.primary.main
                },
                '& .MuiSelect-select': {
                  '&:focus': {
                    backgroundColor: theme.palette.primary.white
                  }
                }
              }}
              label='Lead Status'
            >
              <MenuItem
                value=''
                sx={{
                  backgroundColor: theme.palette.primary.white,
                  color: theme.palette.primary.black,
                  '&:hover': {
                    backgroundColor: theme.palette.primary.white,
                    color: theme.palette.primary.main
                  },
                  '&.Mui-selected': {
                    backgroundColor: theme.palette.primary.light,
                    color: theme.palette.primary.white,
                    '&:hover': {
                      backgroundColor: theme.palette.primary.white
                    }
                  }
                }}
              >
                All
              </MenuItem>
              <MenuItem
                value={LeadStatus.CONTACTED}
                sx={{
                  backgroundColor: theme.palette.primary.white,
                  color: theme.palette.primary.black,
                  '&:hover': {
                    backgroundColor: theme.palette.primary.white,
                    color: theme.palette.primary.main
                  },
                  '&.Mui-selected': {
                    backgroundColor: theme.palette.primary.light,
                    color: theme.palette.primary.white
                    // '&:hover': {
                    //   backgroundColor: theme.palette.primary.main,
                    //   color: theme.palette.primary.white
                    // }
                  }
                }}
              >
                Contacted
              </MenuItem>
              <MenuItem
                value={LeadStatus.NOT_CONTACTED}
                sx={{
                  backgroundColor: theme.palette.primary.white,
                  color: theme.palette.primary.black,
                  '&:hover': {
                    backgroundColor: theme.palette.primary.white,
                    color: theme.palette.primary.main
                  },
                  '&.Mui-selected': {
                    backgroundColor: theme.palette.primary.light,
                    color: theme.palette.primary.white
                    // '&:hover': {
                    //   backgroundColor: theme.palette.primary.white
                    // }
                  }
                }}
              >
                Not Contacted
              </MenuItem>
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
        {leads && leads.length === 0 && !loading ? (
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
            getRowId={(row: LeadListItem) => row.leadId}
            disableColumnFilter
            disableColumnSelector
            disableDensitySelector
            disableColumnMenu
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
                      px: 4,
                      color: theme.palette.primary.white
                    }
                  }
                },
                '& .MuiDataGrid-menuIcon': {
                  '& .MuiButtonBase-root': {
                    color: theme.palette.primary.white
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
