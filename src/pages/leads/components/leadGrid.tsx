import React, { useEffect, useState, useCallback } from 'react'
import {
  DataGrid,
  GridColDef,
  GridToolbar,
  GridFilterModel,
  GridPaginationModel,
  GridRenderCellParams,
  GridValueGetterParams,
  GridRowParams,
  GridFilterItem
} from '@mui/x-data-grid'
import { useRouter } from 'next/router'
import { Avatar, Box, Typography, TextField, InputAdornment } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import { useLeads } from 'src/context/leads/LeadsContext'
import { useTheme } from '@mui/material/styles'
import { LeadListItem } from 'src/services/leads/leads.service'
import { format, parseISO } from 'date-fns'

const LeadGrid: React.FC = () => {
  const router = useRouter()
  const { leads, loading, totalRecords, fetchLeadsList, recordsPerPage } = useLeads()
  const theme = useTheme()

  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: recordsPerPage
  })

  const [filterModel, setFilterModel] = useState<GridFilterModel>({
    items: []
  })

  const [searchValue, setSearchValue] = useState('')

  const fetchLeads = useCallback((page: number, pageSize: number, filters: string, search: string) => {
    console.log('Fetching leads with search:', search, 'and filters:', filters)
    fetchLeadsList(page, pageSize, filters, search)
  }, [fetchLeadsList])

  useEffect(() => {
    const { page, limit } = router.query
    if (page && limit) {
      const newPage = parseInt(page as string)
      const newPageSize = parseInt(limit as string)
      setPaginationModel({
        page: newPage - 1,
        pageSize: newPageSize
      })
      fetchLeads(newPage, newPageSize, convertFilterModelToQueryParams(filterModel), searchValue)
    } else {
      fetchLeads(1, recordsPerPage, convertFilterModelToQueryParams(filterModel), searchValue)
    }
  }, [recordsPerPage, filterModel, searchValue, router.query])

  const handlePaginationModelChange = (newModel: GridPaginationModel) => {
    setPaginationModel(newModel)
    fetchLeads(newModel.page + 1, newModel.pageSize, convertFilterModelToQueryParams(filterModel), searchValue)
    router.push(
      {
        pathname: router.pathname,
        query: { ...router.query, page: newModel.page + 1, limit: newModel.pageSize }
      },
      undefined,
      { shallow: true }
    )
  }

  const handleFilterModelChange = (newFilterModel: GridFilterModel) => {
    setFilterModel(newFilterModel)
    fetchLeads(paginationModel.page + 1, paginationModel.pageSize, convertFilterModelToQueryParams(newFilterModel), searchValue)
  }

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchValue(event.target.value)
    fetchLeads(1, paginationModel.pageSize, convertFilterModelToQueryParams(filterModel), event.target.value)
  }

  const handleRowClick = (params: GridRowParams) => {
    router.push({
      pathname: `/leads/leadDetails/${params.id}`,
      query: { page: paginationModel.page + 1, recordsPerPage: paginationModel.pageSize }
    })
  }

  const convertFilterModelToQueryParams = (filterModel: GridFilterModel): string => {
    const queryParams: string[] = []

    filterModel.items.forEach((item: GridFilterItem) => {
      if (item.field && item.value) {
        queryParams.push(`filter.${item.field}=${encodeURIComponent(item.value as string)}`)
      }
    })

    return queryParams.join('&')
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

  return (
    <Box sx={{ /* ... your existing styles ... */ }}>
      <Typography variant='h6' gutterBottom>Leads</Typography>
      <Typography variant='body2' color='textSecondary' gutterBottom>
        Manage your leads efficiently
      </Typography>

      <TextField
        fullWidth
        variant="outlined"
        placeholder="Search leads..."
        value={searchValue}
        onChange={handleSearchChange}
        sx={{ mb: 2 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
      />

      <Box sx={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={leads || []}
          columns={columns}
          loading={loading}
          paginationMode='server'
          filterMode='server'
          rowCount={totalRecords}
          paginationModel={paginationModel}
          onPaginationModelChange={handlePaginationModelChange}
          filterModel={filterModel}
          onFilterModelChange={handleFilterModelChange}
          pageSizeOptions={[10, 25, 50, 100]}
          onRowClick={handleRowClick}
          getRowId={(row: LeadListItem) => row.leadId}
          slots={{ toolbar: GridToolbar }}
          slotProps={{
            toolbar: {
              showQuickFilter: false, // Disable the built-in quick filter
            },
          }}
        />
      </Box>
    </Box>
  )
}

export default LeadGrid
