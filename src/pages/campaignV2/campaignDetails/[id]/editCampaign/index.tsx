import React from 'react'
import MultiStepCampaignForm from '../../../create/components/multiStepCampaignForm'
import { CampaignProvider } from 'src/context/campaignV2/campaignV2Context'
import EditMultiStepCampaignForm from './components/EditmultiStepCampaignForm'

const CreateCampaignPage: React.FC = () => {
  return (
    <CampaignProvider>
      <EditMultiStepCampaignForm />
    </CampaignProvider>
  )
}

export default CreateCampaignPage
