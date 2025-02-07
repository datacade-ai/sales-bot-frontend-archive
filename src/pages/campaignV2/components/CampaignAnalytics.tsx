import React from 'react'
import { Box, Typography, useTheme } from '@mui/material'
import Home from 'src/pages/home'
// Import other necessary components from Home

const CampaignAnalytics = () => {
  const theme = useTheme()

  // Copy relevant parts from Home component and modify as needed
  return (
    <Box 
      sx={{ 
        height: '100%',
        overflow: 'hidden' // Let the parent control scrolling
      }}
    >
      <Home hideCampaignOverview={true} />
    </Box>
  )
}

export default CampaignAnalytics 