import React from 'react'
import LeadGrid from './components/leadGrid'
import { LeadsProvider, useLeads } from 'src/context/leads/LeadsContext'
import { Typography, useTheme, Box } from '@mui/material'

const LeadsContent: React.FC = () => {
  const theme = useTheme()
  const { totalRecords } = useLeads()

  return (
    <>
      <div
        style={{
          width: '100%',
          paddingTop: '25px',
          paddingBottom: '25px',
          borderBottom: '1px solid #EEEEEE',
          paddingLeft: '35px'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography
            sx={{
              backgroundColor: theme.palette.primary.lightPink,
              // border: `1px solid ${theme.palette.primary.l}`,
              // backgroundColor: theme.palette.primary.white,
              color: theme.palette.primary.dark,
              // color: theme.palette.primary.black,
              px: 2,
              py: 1,
              mr: 1,
              borderRadius: '50px',
              fontSize: '28px',
              fontWeight: 500
            }}
          >
            {totalRecords}
          </Typography>
          <Typography fontSize={30} color={theme.palette.primary.black} fontWeight={600} sx={{}}>
            Leads🔍
          </Typography>
        </Box>
        <Typography color={'primary.black'}>Manage your leads efficiently</Typography>
      </div>
      <LeadGrid />
    </>
  )
}

const Leads: React.FC = () => {
  return (
    <LeadsProvider>
      <LeadsContent />
    </LeadsProvider>
  )
}

export default Leads
