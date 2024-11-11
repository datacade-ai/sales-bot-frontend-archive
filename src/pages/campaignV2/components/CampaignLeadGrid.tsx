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
  Select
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

enum LeadStatus {
  CONTACTED = 'contacted',
  NOT_CONTACTED = 'not_contacted'
}

interface CampaignLeadGridProps {
  parentId: number
}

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
        setLeads(response.data)
        setTotalRecords(response.meta.totalItems)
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
      field: 'lastCommunication',
      headerName: 'Last Communication',
      flex: 1,
      renderCell: (params: GridRenderCellParams<LeadListItem>) => {
        return params.value ? new Date(params.value).toLocaleString() : 'Not contacted'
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

  useEffect(() => {
    fetchLeads(paginationModel.page + 1, paginationModel.pageSize, searchValue)
  }, [fetchLeads, paginationModel.page, paginationModel.pageSize, searchValue])

  return (
    <Box sx={{ py: 3, backgroundColor: theme.palette.primary.white, borderRadius: '12px', mt: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, px: 2 }}>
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
              textAlign: 'center'
            }}
          >
            <Typography variant='h6' color='textSecondary'>
              No leads available
            </Typography>
            <Typography variant='body2' color='textSecondary'>
              Try adjusting your search or filters to find what you&rsquo;re looking for
            </Typography>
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
            getRowId={(row: LeadListItem) => row.leadId}
            disableColumnFilter
            disableColumnSelector
            disableDensitySelector
            disableColumnMenu
            sx={{
              mx: 2,
              '& .MuiDataGrid-columnHeaders': {
                backgroundColor: '#1d283df0',
                color: theme.palette.primary.white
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
              }
            }}
          />
        )}
      </Box>

      <LeadInfoDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} leadId={selectedLeadId} />
    </Box>
  )
}

export default CampaignLeadGrid
