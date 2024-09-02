import React from 'react'
import MultiStepCampaignForm from './components/multiStepCampaignForm'
import { CampaignProvider } from 'src/context/campaignV2/campaignV2Context'

const CreateCampaignPage: React.FC = () => {
  return (
    <CampaignProvider>
      <MultiStepCampaignForm />
    </CampaignProvider>
  )
}

export default CreateCampaignPage
