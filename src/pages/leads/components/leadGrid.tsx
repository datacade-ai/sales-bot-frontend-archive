// components/LeadGrid.tsx
import React from 'react';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useRouter } from 'next/router';
import { Avatar, Box, Typography, Link, Tooltip, IconButton } from '@mui/material';
import { MdEmail, MdPhone, MdLanguage, MdLocationOn, MdCalendarToday } from 'react-icons/md';
import { FaLinkedin } from 'react-icons/fa';

const columns: GridColDef[] = [
  {
    field: 'name',
    headerName: 'Name',
    flex: 1,
    renderCell: (params) => (
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <Avatar src="/path-to-image/profile.png" sx={{ marginRight: 2 }} />
        <Box>
          <Typography variant="body2">{params.value}</Typography>
          <Typography variant="caption" color="textSecondary">Software Engineer</Typography>
        </Box>
      </Box>
    ),
  },
  { field: 'company', headerName: 'Company', flex: 1 },
  { field: 'status', headerName: 'Status', flex: 1 },
  { field: 'lastContact', headerName: 'Last Contact', flex: 1 },
];

const rows = [
  { id: 1, name: 'John Doe', company: 'MedznMore', status: 'Not Engaged', lastContact: '5 July 2024 9:30 PM' },
  { id: 2, name: 'John Doe', company: 'MedznMore', status: 'Engaged', lastContact: '5 July 2024 9:30 PM' },
  // Add more static rows as needed
];

const LeadGrid: React.FC = () => {
  const router = useRouter();

  const handleRowClick = () => {
    router.push('/leads/leadDetails');
  };

  return (
    <Box sx={{ height: 400, width: '100%', padding: 4, backgroundColor: '#fff', borderRadius: 2 }}>
      <Typography variant="h6" gutterBottom>
        Leads
      </Typography>
      <Typography variant="body2" color="textSecondary" gutterBottom>
        Lorem ipsum dolor sit amet
      </Typography>
      <Box sx={{ marginBottom: 2 }}>
        <input type="text" placeholder="Search name, email or company" style={{ padding: '8px', width: '100%', borderRadius: '4px', border: '1px solid #ccc' }} />
      </Box>
      <DataGrid
        rows={rows}
        columns={columns}
        // pageSize={5}
        onRowClick={handleRowClick}
        sx={{
          '& .MuiDataGrid-columnHeaders': {
            backgroundColor: '#F6F3FB',
            color: '#6F42C1',
          },
          '& .MuiDataGrid-cell': {
            padding: '16px',
          },
        }}
      />
    </Box>
  );
};

export default LeadGrid;
