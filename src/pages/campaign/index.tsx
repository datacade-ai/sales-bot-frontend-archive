import * as React from 'react'
import { CampaignProvider } from 'src/context/campaign.tsx/CampaignContext'
import CampaignGrid from './components/campaignGrid'

const IndexPage = () => {
  return (
    <CampaignProvider>
      <CampaignGrid />
    </CampaignProvider>
  )
}

export default IndexPage
