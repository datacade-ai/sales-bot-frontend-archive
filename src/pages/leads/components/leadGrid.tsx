import React, { useEffect, useState, useCallback } from 'react'
import {
  DataGrid,
  GridColDef,
  GridPaginationModel,
  GridRenderCellParams,
  GridValueGetterParams,
  GridRowParams,
} from '@mui/x-data-grid'
import { useRouter } from 'next/router'
import { Avatar, Box, Typography, TextField, InputAdornment, Grid, Button, Popover, IconButton, Checkbox, FormControlLabel } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import FilterListIcon from '@mui/icons-material/FilterList'
import { useLeads } from 'src/context/leads/LeadsContext'
import { useTheme } from '@mui/material/styles'
import { LeadListItem } from 'src/services/leads/leads.service'
import { format, parseISO } from 'date-fns'
import { MenuItem, Select, FormControl, InputLabel } from '@mui/material'
import { DateRange, Range } from 'react-date-range'
import { enUS } from 'date-fns/locale'  // Import the English locale
import 'react-date-range/dist/styles.css'
import 'react-date-range/dist/theme/default.css'

// Custom type for date range
type CustomRangeValue = {
  start: Date | undefined;
  end: Date | undefined;
};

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
  const [leadStatus, setLeadStatus] = useState<LeadStatus | ''>('');
  const [lastContactedDateRange, setLastContactedDateRange] = useState<Range[]>([
    {
      startDate: undefined,
      endDate: undefined,
      key: 'selection'
    }
  ]);
  const [campaignCreatedDateRange, setCampaignCreatedDateRange] = useState<Range[]>([
    {
      startDate: undefined,
      endDate: undefined,
      key: 'selection'
    }
  ]);

  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  const [showLastContactedRange, setShowLastContactedRange] = useState(false);
  const [showCampaignCreatedRange, setShowCampaignCreatedRange] = useState(false);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'filter-popover' : undefined;

  const clearFilters = () => {
    setLeadStatus('');
    setLastContactedDateRange([{ startDate: undefined, endDate: undefined, key: 'selection' }]);
    setCampaignCreatedDateRange([{ startDate: undefined, endDate: undefined, key: 'selection' }]);
    setShowLastContactedRange(false);
    setShowCampaignCreatedRange(false);
    fetchLeads(1, paginationModel.pageSize, searchValue);
  };

  const buildFilterParams = useCallback(() => {
    const params: string[] = [];

    if (leadStatus) {
      params.push(`filter.leadStatus=${leadStatus}`);
    }

    if (showLastContactedRange && lastContactedDateRange[0].startDate && lastContactedDateRange[0].endDate) {
      params.push(`filter.lastContactedAt=$btw:${lastContactedDateRange[0].startDate.toISOString()},${lastContactedDateRange[0].endDate.toISOString()}`);
    }

    if (showCampaignCreatedRange && campaignCreatedDateRange[0].startDate && campaignCreatedDateRange[0].endDate) {
      params.push(`filter.campaign.createdAt=$btw:${campaignCreatedDateRange[0].startDate.toISOString()},${campaignCreatedDateRange[0].endDate.toISOString()}`);
    }

    return params.join('&');
  }, [leadStatus, lastContactedDateRange, campaignCreatedDateRange, showLastContactedRange, showCampaignCreatedRange]);

  const fetchLeads = useCallback((page: number, pageSize: number, search: string) => {
    const filterParams = buildFilterParams();
    console.log('Fetching leads with search:', search, 'and filters:', filterParams);
    fetchLeadsList(page, pageSize, filterParams, search);
  }, [fetchLeadsList, buildFilterParams]);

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
    router.push({
      pathname: `/leads/leadDetails/${params.id}`,
      query: { page: paginationModel.page + 1, recordsPerPage: paginationModel.pageSize }
    })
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
      filterable: true,
    },
    {
      field: 'email',
      headerName: 'Email',
      flex: 1,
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
      field: 'campaignName',
      headerName: 'Campaign',
      flex: 1,
      filterable: true,
      renderCell: (params: GridRenderCellParams<LeadListItem>) => {
        return params.value || 'No Campaign'
      }
    },
    {
      field: 'campaign.createdAt',
      headerName: 'Campaign Created',
      flex: 1,
      filterable: true,
      valueGetter: (params) => params.value ? format(parseISO(params.value), 'yyyy-MM-dd') : '',
      renderCell: (params) => params.value ? format(parseISO(params.value), 'yyyy-MM-dd') : 'N/A',
    }
  ]

  useEffect(() => {
    fetchLeads(paginationModel.page + 1, paginationModel.pageSize, searchValue);
  }, [leadStatus, lastContactedDateRange, campaignCreatedDateRange, searchValue, paginationModel]);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant='h4' gutterBottom>Leads</Typography>
      <Typography variant='body1' color='textSecondary' gutterBottom>
        Manage your leads efficiently
      </Typography>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <TextField
          variant="outlined"
          placeholder="Search leads..."
          value={searchValue}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{ width: '70%' }}
        />
        <IconButton onClick={handleClick} aria-describedby={id}>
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
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <Box sx={{ p: 2, width: 300 }}>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Lead Status</InputLabel>
            <Select
              value={leadStatus}
              onChange={(e) => {
                const newStatus = e.target.value as LeadStatus | '';
                setLeadStatus(newStatus);
              }}
              label="Lead Status"
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value={LeadStatus.CONTACTED}>Contacted</MenuItem>
              <MenuItem value={LeadStatus.NOT_CONTACTED}>Not Contacted</MenuItem>
            </Select>
          </FormControl>
          
          <FormControlLabel
            control={
              <Checkbox
                checked={showLastContactedRange}
                onChange={(e) => setShowLastContactedRange(e.target.checked)}
              />
            }
            label="Filter by Last Contacted Date"
          />
          
          {showLastContactedRange && (
            <>
              <Typography variant="subtitle1" gutterBottom>Last Contacted Date Range</Typography>
              <DateRange
                editableDateInputs={true}
                onChange={(item) => {
                  setLastContactedDateRange([item.selection]);
                  fetchLeads(1, paginationModel.pageSize, searchValue);
                }}
                moveRangeOnFirstSelection={false}
                ranges={lastContactedDateRange}
                locale={enUS}
              />
            </>
          )}
          
          <Box sx={{ my: 2 }} />
          
          <FormControlLabel
            control={
              <Checkbox
                checked={showCampaignCreatedRange}
                onChange={(e) => setShowCampaignCreatedRange(e.target.checked)}
              />
            }
            label="Filter by Campaign Created Date"
          />
          
          {showCampaignCreatedRange && (
            <>
              <Typography variant="subtitle1" gutterBottom>Campaign Created Date Range</Typography>
              <DateRange
                editableDateInputs={true}
                onChange={(item) => {
                  setCampaignCreatedDateRange([item.selection]);
                  fetchLeads(1, paginationModel.pageSize, searchValue);
                }}
                moveRangeOnFirstSelection={false}
                ranges={campaignCreatedDateRange}
                locale={enUS}
              />
            </>
          )}
          
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between' }}>
            <Button variant="outlined" onClick={clearFilters}>Clear Filters</Button>
            <Button variant="contained" onClick={handleClose}>Apply Filters</Button>
          </Box>
        </Box>
      </Popover>

      <Box sx={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={leads || []}
          columns={columns}
          loading={loading}
          paginationMode='server'
          rowCount={totalRecords}
          paginationModel={paginationModel}
          onPaginationModelChange={handlePaginationModelChange}
          pageSizeOptions={[10, 25, 50, 100]}
          onRowClick={handleRowClick}
          getRowId={(row: LeadListItem) => row.leadId}
          disableColumnFilter
          disableColumnSelector
          disableDensitySelector
        />
      </Box>
    </Box>
  )
}

export default LeadGrid
