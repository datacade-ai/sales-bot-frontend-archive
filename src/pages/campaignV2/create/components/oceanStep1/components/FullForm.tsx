import React from 'react'
import PermanentDrawerLeft from './OceanComponents/PermanentDrawerLeft'
import LeadsDisplay from './OceanComponents/LeadsDisplay'
import Box from '@mui/material/Box'
import { OceanLeadsProvider } from 'src/context/oceanLeads/OceanLeadsContext'
import { peopleFilters, companiesFilters } from 'src/services/campaignV2/campaignV2.service'
import { OceanProvider } from 'src/context/OceanCamp/OceanContext'
interface CampaignData {
  peopleFilters: peopleFilters
  companiesFilters: companiesFilters
}

interface OceanStep1Props {
  campaignData: CampaignData
  onUpdate: (data: Partial<CampaignData>) => void
  moveToNext?: (value: boolean) => void
}

function FullForm({ campaignData, onUpdate, moveToNext }: OceanStep1Props) {
  return (
    <OceanLeadsProvider>
      <Box
        sx={{
          height: {
            xs: 'calc(100vh - 80px)',
            md: 'calc(100vh - 100px)',
            lg: 'calc(100vh - 130px)',
            xl: 'calc(100vh - 250px)'
          },
          width: '100%',
          display: 'flex',
          // backgroundColor: '#F8FAFC',
          gap: 4,
          p: { xs: 2, md: 4 },
          transition: 'all 0.3s ease',
          position: 'relative',
          overflow: 'hidden',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px'
        }}
      >
        <PermanentDrawerLeft campaignData={campaignData} onUpdate={onUpdate} moveToNext={moveToNext} />

        <Box
          sx={{
            flex: 1,
            borderRadius: '20px',
            backgroundColor: '#FFFFFF',
            boxShadow: '0px 8px 32px rgba(0, 0, 0, 0.08)',
            overflow: 'hidden',
            transition: 'all 0.3s ease',
            border: '1px solid rgba(226, 232, 240, 0.8)',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <LeadsDisplay />
        </Box>
      </Box>
    </OceanLeadsProvider>
  )
}

export default FullForm
