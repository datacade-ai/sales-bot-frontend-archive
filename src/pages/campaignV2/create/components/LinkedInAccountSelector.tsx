import { Box, Typography } from '@mui/material'
import { DataGrid, GridColDef, GridRenderCellParams } from '@mui/x-data-grid'
import { useEffect, useState } from 'react'
import { getLinkedinAccounts } from 'src/services/linkedin/linkedin.service'
import CustomChip from 'src/@core/components/mui/chip'
import { FaLinkedin } from 'react-icons/fa'
import { PiCircleNotchBold } from 'react-icons/pi'

interface LinkedInAccount {
  id: number
  organizationId: number
  userOrganizationId: number
  isActive: boolean
  dailyConnectionCapacity: number
  dailyMessageCapacity: number
  isDisconnected: boolean
}

interface LinkedInAccountSelectorProps {
  selectedAccounts: number[]
  onSelectionChange: (selectedIds: number[]) => void
}

const LinkedInAccountSelector = ({ selectedAccounts, onSelectionChange }: LinkedInAccountSelectorProps) => {
  const [accounts, setAccounts] = useState<LinkedInAccount[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        setLoading(true)
        const response = await getLinkedinAccounts()
        console.log('LinkedIn Accounts Response:', response) // Debug log
        setAccounts(response.data || [])
      } catch (error) {
        console.error('Failed to fetch LinkedIn accounts:', error)
        setAccounts([])
      } finally {
        setLoading(false)
      }
    }

    fetchAccounts()
  }, [])

  const handleSelectionChange = (newSelection: any) => {
    console.log('Selection changed:', newSelection) // Debug log
    onSelectionChange(newSelection)
  }

  const columns: GridColDef[] = [
    {
      flex: 0.1,
      minWidth: 80,
      field: 'imageUrl',
      headerName: 'LinkedIn Profile',
      renderCell: (params: GridRenderCellParams) => (
        <Box sx={{ display: 'flex', justifyItems: 'center', alignItems: 'center', gap: 3 }}>
          {params.row.imageUrl ? (
            <img
              style={{ width: '35px', height: '35px', borderRadius: '50%' }}
              src={params.row.imageUrl}
              alt='LinkedIn Account'
            />
          ) : (
            <FaLinkedin />
          )}
          <Typography variant='body2' sx={{ color: 'text.primary', fontWeight: 600 }}>
            {params.row.name}
          </Typography>
        </Box>
      )
    },
    {
      flex: 0.2,
      minWidth: 140,
      field: 'dailyConnectionCapacity',
      headerName: 'Connection Limit',
      renderCell: (params: GridRenderCellParams) => (
        <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant='body2' sx={{ color: 'text.primary' }}>
            {params.row.dailyConnectionCapacity} per day
          </Typography>
          <PiCircleNotchBold
            style={{ marginLeft: '12px', fontSize: '24px', transform: 'rotate(-45deg)', color: '#696CFF' }}
          />
        </Box>
      )
    },
    {
      flex: 0.2,
      minWidth: 140,
      field: 'dailyMessageCapacity',
      headerName: 'Message Limit',
      renderCell: (params: GridRenderCellParams) => (
        <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant='body2' sx={{ color: 'text.primary' }}>
            {params.row.dailyMessageCapacity} per day
          </Typography>
          <PiCircleNotchBold
            style={{ marginLeft: '12px', fontSize: '24px', transform: 'rotate(-45deg)', color: '#696CFF' }}
          />
        </Box>
      )
    },
    {
      flex: 0.15,
      minWidth: 140,
      field: 'isDisconnected',
      headerName: 'Status',
      renderCell: (params: GridRenderCellParams) => {
        const status = params.value ? 'disconnected' : 'active'
        const statusConfig = {
          active: { title: 'Active', color: 'success' },
          disconnected: { title: 'Paused', color: 'warning' }
        }
        return (
          <CustomChip
            rounded
            size='small'
            skin='light'
            color={statusConfig[status].color as any}
            label={statusConfig[status].title}
          />
        )
      }
    }
  ]

  console.log('Current accounts:', accounts) // Debug log
  console.log('Selected accounts:', selectedAccounts) // Debug log

  return (
    <Box sx={{ width: '100%', height: '100%' }}>
      <DataGrid
        rows={accounts}
        columns={columns}
        checkboxSelection
        disableRowSelectionOnClick
        keepNonExistentRowsSelected
        onRowSelectionModelChange={handleSelectionChange}
        rowSelectionModel={selectedAccounts}
        loading={loading}
        pagination
        pageSizeOptions={[5, 10, 25, 50]}
        initialState={{
          pagination: {
            paginationModel: { pageSize: 5, page: 0 }
          }
        }}
        getRowId={row => row.id} // Explicitly specify row ID field
        autoHeight // Add this to ensure the grid expands to fit content
      />
    </Box>
  )
}

export default LinkedInAccountSelector
