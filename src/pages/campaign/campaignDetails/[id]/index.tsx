import React from 'react'
import { CampaignProvider } from 'src/context/Campaign/CampaignContext'
import CampaignDetails from './components/campaignDetails'

const CampaignDetailsPage: React.FC = () => {
  return (
    <CampaignProvider>
      <CampaignDetails />
    </CampaignProvider>
  )
}

export default CampaignDetailsPage
