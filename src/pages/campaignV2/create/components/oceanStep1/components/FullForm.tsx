import React from 'react'
import PermanentDrawerLeft from './OceanComponents/PermanentDrawerLeft'
import LeadsDisplay from './OceanComponents/LeadsDisplay'
import Box from '@mui/material/Box'
import { OceanLeadsProvider } from 'src/context/oceanLeads/OceanLeadsContext'
import { peopleFilters, companiesFilters } from 'src/services/campaignV2/campaignV2.service'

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
          height: '500px',
          width: '100%',
          display: 'flex',
          zIndex: 0,
          scrollbarColor: 'primary.main'
        }}
      >
        <PermanentDrawerLeft campaignData={campaignData} onUpdate={onUpdate} moveToNext={moveToNext} />

        <Box sx={{ display: 'flex', justifyContent: 'center', width: '80%', p: 0, m: 0, overflow: 'hidden' }}>
          <LeadsDisplay />
        </Box>
      </Box>
    </OceanLeadsProvider>
  )
}

export default FullForm
