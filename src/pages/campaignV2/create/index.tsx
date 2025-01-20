import React from 'react'
import MultiStepCampaignForm from './components/multiStepCampaignForm'
import { CampaignProvider } from 'src/context/campaignV2/campaignV2Context'
import { CsvProvider } from 'src/context/csvContext/CsvContext'
const CreateCampaignPage: React.FC = () => {
  return (
    <CampaignProvider>
      <CsvProvider>
        <MultiStepCampaignForm />
      </CsvProvider>
    </CampaignProvider>
  )
}

export default CreateCampaignPage
