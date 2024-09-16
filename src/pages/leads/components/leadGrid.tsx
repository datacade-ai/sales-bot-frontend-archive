import React, { useEffect, useState } from 'react'
import {
  DataGrid,
  GridColDef,
  GridToolbar,
  GridPagination,
  GridPaginationModel,
  GridRenderCellParams,
  GridValueGetterParams
} from '@mui/x-data-grid'
import { useRouter } from 'next/router'
import { Avatar, Box, Typography } from '@mui/material'
import { useLeads } from 'src/context/leads/LeadsContext'
import { useTheme } from '@mui/material/styles'
import { LeadListItem } from 'src/services/leads/leads.service'

const LeadGrid: React.FC = () => {
  const router = useRouter() // Using Next.js router to navigate to lead details
  const { leads, loading, totalRecords, fetchLeadsList } = useLeads() // Accessing leads data and loading state from LeadsContext
  const theme = useTheme() // Using Material-UI's theme hook to detect current theme (dark/light)

  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: 10
  })

  useEffect(() => {
    // Read pagination from URL when component mounts or URL changes
    const { page, pageSize } = router.query
    if (page && pageSize) {
      const newPage = parseInt(page as string)
      const newPageSize = parseInt(pageSize as string)
      setPaginationModel({
        page: newPage - 1,
        pageSize: newPageSize
      })
      fetchLeadsList(newPage, newPageSize)
    } else {
      fetchLeadsList(paginationModel.page + 1, paginationModel.pageSize)
    }
  }, [router.isReady])

  // No need for the useEffect that was mapping leads to rows, as we'll use the leads directly

  // Handler function to navigate to a lead's detail page when a row is clicked
  const handleRowClick = (params: { id: any }) => {
    router.push({
      pathname: `/leads/leadDetails/${params.id}`,
      query: { page: paginationModel.page + 1, recordsPerPage: paginationModel.pageSize }
    })
  }

  // Updated columns definition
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
      flex: 1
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
      field: 'campaignName',
      headerName: 'Campaign',
      flex: 1,
      renderCell: (params: GridRenderCellParams<LeadListItem>) => {
        return params.value || 'No Campaign'
      }
    }
  ]

  // Update the paginationModel when it changes
  const handlePaginationModelChange = (newModel: GridPaginationModel) => {
    setPaginationModel(newModel)
    fetchLeadsList(newModel.page + 1, newModel.pageSize)

    // Update URL with pagination parameters
    router.push(
      {
        pathname: router.pathname,
        query: { ...router.query, page: newModel.page + 1, pageSize: newModel.pageSize }
      },
      undefined,
      { shallow: true }
    )
  }

  return (
    <Box
      sx={{
        height: 700,
        width: '100%',
        padding: '20px',
        backgroundColor:
          theme.palette.mode === 'dark'
            ? theme.palette.customColors.darkPaperBg
            : theme.palette.customColors.lightPaperBg, // Adjust background color for dark mode
        color: theme.palette.mode === 'dark' ? theme.palette.customColors.dark : theme.palette.customColors.light, // Adjust text color for dark mode
        borderRadius: 2,
        boxShadow: 'none',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Title and description of the leads table */}
      <Typography variant='h6' gutterBottom>
        Leads
      </Typography>
      <Typography variant='body2' color='textSecondary' gutterBottom>
        Manage your leads efficiently
      </Typography>

      {/* DataGrid for displaying the leads with pagination and toolbar */}
      <Box sx={{ flexGrow: 1, marginBottom: '20px' }}>
        <DataGrid
          rows={leads || []}
          columns={columns}
          loading={loading}
          paginationMode='server'
          rowCount={totalRecords}
          paginationModel={paginationModel}
          onPaginationModelChange={handlePaginationModelChange}
          pageSizeOptions={[10, 50, 100, 200]}
          onRowClick={handleRowClick}
          getRowId={(row: LeadListItem) => row.leadId}
          sx={{
            // Styles for the DataGrid in both light and dark modes
            '& .MuiDataGrid-columnHeaders': {
              // backgroundColor: theme.palette.mode === 'dark' ? '#434464' : '#F6F3FB', // Dark mode header color
              backgroundColor:
                theme.palette.mode === 'dark'
                  ? theme.palette.customColors.darkPaperBg
                  : theme.palette.customColors.lightPaperBg, // Dark mode header color
              color: theme.palette.mode === 'dark' ? theme.palette.customColors.dark : theme.palette.customColors.light,
              fontWeight: 'bold'
            },
            '& .MuiDataGrid-cell': {
              padding: '16px', // Padding for cells
              color: theme.palette.mode === 'dark' ? theme.palette.customColors.dark : theme.palette.customColors.light // Adjust cell text color for dark mode
            },
            '& .MuiDataGrid-row:hover': {
              backgroundColor:
                theme.palette.mode === 'dark'
                  ? theme.palette.customColors.darkPaperBg
                  : theme.palette.customColors.lightPaperBg // Hover effect in dark mode
            },
            '& .MuiDataGrid-virtualScroller': {
              overflowY: 'auto',
              '&::-webkit-scrollbar': {
                width: '8px'
              },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: theme.palette.primary.main,
                borderRadius: '4px'
              },
              '&::-webkit-scrollbar-thumb:hover': {
                backgroundColor: theme.palette.primary.dark
              }
            }
          }}
          components={{
            Pagination: GridPagination, // Using GridPagination for pagination
            Toolbar: GridToolbar // Adding GridToolbar to the DataGrid
          }}
          componentsProps={{
            toolbar: {
              sx: {
                justifyContent: 'space-between',
                padding: '8px 16px'
              }
            }
          }}
        />
      </Box>
    </Box>
  )
}

export default LeadGrid
