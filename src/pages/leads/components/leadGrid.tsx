import React from 'react'
import { DataGrid, GridColDef, GridToolbar, GridPagination } from '@mui/x-data-grid'
import { useRouter } from 'next/router'
import { Avatar, Box, Typography } from '@mui/material'
import { useLeads } from 'src/context/leads/LeadsContext'
import { useTheme } from '@mui/material/styles'

const LeadGrid: React.FC = () => {
  const router = useRouter()
  const { leads, loading } = useLeads()
  const theme = useTheme()

  const handleRowClick = (params: { id: any }) => {
    router.push(`/leads/leadDetails/${params.id}`)
  }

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
    { field: 'Title', headerName: 'Title', flex: 1 },
    { field: 'lastContact', headerName: 'Last Contact', flex: 1 }
  ]

  const rows =
    leads?.map(lead => ({
      id: lead.id,
      name: `${lead.lead.firstName} ${lead.lead.lastName}`,
      company: lead.recipientCompany.companyName,
      Title: lead.lead.headline,
      lastContact: new Date(lead.createdAt).toLocaleString(),
      photoURL: lead.lead.photoURL,
      title: lead.lead.title
    })) || []

  return (
    <Box
      sx={{
        height: 700, // Adjusted height to include space for pagination
        width: '100%',
        padding: '20px',
        backgroundColor: '#fff',
        borderRadius: 2,
        boxShadow: 'none',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <Typography variant='h6' gutterBottom>
        Leads
      </Typography>
      <Typography variant='body2' color='textSecondary' gutterBottom>
        Manage your leads efficiently
      </Typography>

      <Box sx={{ flexGrow: 1, marginBottom: '20px' }}>
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          pagination
          pageSizeOptions={[10, 50, 100, 200]}
          initialState={{
            pagination: {
              paginationModel: { pageSize: 10, page: 0 }
            }
          }}
          onRowClick={handleRowClick}
          sx={{
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: '#F6F3FB',
              color: '#6F42C1',
              fontWeight: 'bold'
            },
            '& .MuiDataGrid-cell': {
              padding: '16px'
            },
            '& .MuiDataGrid-row:hover': {
              backgroundColor: '#F3F3F3'
            },
            // Comment out custom footer styling to see the default behavior
            // '& .MuiDataGrid-footerContainer': {
            //   backgroundColor: '#F6F3FB',
            //   padding: '16px'
            // },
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
            Pagination: GridPagination,
            Toolbar: GridToolbar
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
