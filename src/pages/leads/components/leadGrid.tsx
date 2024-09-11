import React, { useEffect, useState } from 'react'
import { DataGrid, GridColDef, GridToolbar, GridPagination, GridPaginationModel } from '@mui/x-data-grid'
import { useRouter } from 'next/router'
import { Avatar, Box, Typography } from '@mui/material'
import { useLeads } from 'src/context/leads/LeadsContext'
import { useTheme } from '@mui/material/styles'

const LeadGrid: React.FC = () => {
  const router = useRouter() // Using Next.js router to navigate to lead details
  const { leads, loading, totalRecords, fetchLeads } = useLeads() // Accessing leads data and loading state from LeadsContext
  const theme = useTheme() // Using Material-UI's theme hook to detect current theme (dark/light)

  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: 10
  })

  const [rows, setRows] = useState<any[]>([])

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
      fetchLeads(newPage, newPageSize)
    } else {
      fetchLeads(paginationModel.page + 1, paginationModel.pageSize)
    }
  }, [router.isReady])

  useEffect(() => {
    if (leads) {
      const updatedRows = leads.map(lead => ({
        id: lead.id,
        name: `${lead.firstName} ${lead.lastName}`,
        company: lead.companyName,
        headline: lead.headline,
        lastContact: lead.createdAt,
        photoURL: lead.photoURL,
        title: lead.title
      }))
      setRows(updatedRows)
    }
  }, [leads])

  // Handler function to navigate to a lead's detail page when a row is clicked
  const handleRowClick = (params: { id: any }) => {
    router.push({
      pathname: `/leads/leadDetails/${params.id}`,
      query: { page: paginationModel.page + 1, recordsPerPage: paginationModel.pageSize }
    })
  }

  // Defining columns for the DataGrid, including conditional rendering for each lead's avatar and name
  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'Name',
      flex: 1,
      renderCell: params => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Avatar src={params.row.photoURL || '/path-to-image/profile.png'} sx={{ marginRight: 2 }} />
          <Box>
            <Typography variant='body2'>{params.value}</Typography>
            <Typography variant='caption' color='textSecondary'>
              {params.row.title}
            </Typography>
          </Box>
        </Box>
      )
    },
    { field: 'company', headerName: 'Company', flex: 1 },
    { field: 'headline', headerName: 'Headline', flex: 1 },
    {
      field: 'lastContact',
      headerName: 'Last Contact',
      flex: 1,
      renderCell: params => {
        const date = new Date(params.value)
        return isNaN(date.getTime()) ? 'To be contacted' : date.toLocaleString()
      }
    }
  ]

  // Update the paginationModel when it changes
  const handlePaginationModelChange = (newModel: GridPaginationModel) => {
    setPaginationModel(newModel)
    fetchLeads(newModel.page + 1, newModel.pageSize)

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
          rows={rows}
          columns={columns}
          loading={loading}
          paginationMode='server'
          rowCount={totalRecords}
          paginationModel={paginationModel}
          onPaginationModelChange={handlePaginationModelChange}
          pageSizeOptions={[10, 50, 100, 200]}
          onRowClick={handleRowClick} // Navigate to lead details on row click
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
