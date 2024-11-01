import React from 'react'
import LeadGrid from './components/leadGrid'
import { LeadsProvider } from 'src/context/leads/LeadsContext'
import { Typography, useTheme } from '@mui/material'

const Leads: React.FC = () => {
  const theme = useTheme()
  return (
    <LeadsProvider>
      <div
        style={{
          // marginBottom: '25px',
          width: '100%',
          paddingTop: '25px',
          paddingBottom: '25px',
          borderBottom: '1px solid #EEEEEE',
          paddingLeft: '35px'
        }}
      >
        <Typography
          fontSize={30}
          color={theme.palette.primary.black}
          fontWeight={600}
          // sx={{ sm: { pl: 15 }, md: { pl: 21 }, lg: { pl: 15 } }}
          sx={{}}
        >
          Leads🔍
        </Typography>
        <Typography color={'primary.black'}>Manage your leads efficiently</Typography>
      </div>
      <LeadGrid />
    </LeadsProvider>
  )
}

export default Leads
