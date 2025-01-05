import React from 'react'
// import PermanentDrawerLeft from './OceanComponents/PermanentDrawerLeft'
// import LeadsDisplay from './OceanComponents/LeadsDisplay'
import Box from '@mui/material/Box'
import { OceanLeadsProvider } from 'src/context/oceanLeads/OceanLeadsContext'

function FullForm() {
  return (
    <OceanLeadsProvider>
      <Box sx={{ height: '100vh', width: '100%', display: 'flex' }}>
        {/* <PermanentDrawerLeft /> */}
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
          {/* <LeadsDisplay /> */}
        </Box>
      </Box>
    </OceanLeadsProvider>
  )
}

export default FullForm
