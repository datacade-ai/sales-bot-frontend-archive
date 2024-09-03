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
    { field: 'headline', headerName: 'Headline', flex: 1 },
    { field: 'lastContact', headerName: 'Last Contact', flex: 1 }
  ]

  const rows =
    leads?.map(lead => ({
      id: lead.leads_id, // Use leads_id as the unique ID
      name: `${lead.leads_first_name} ${lead.leads_last_name}`,
      company: lead.recipientCompany_name,
      headline: lead.leads_headline,
      lastContact: new Date(lead.createdAt).toLocaleString(),
      photoURL: lead.leads_photo_url,
      title: lead.leads_title
    })) || []

  return (
    <Box
      sx={{
        height: 700,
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
