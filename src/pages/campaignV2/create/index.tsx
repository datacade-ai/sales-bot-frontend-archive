import React from 'react'
import MultiStepCampaignForm from './components/multiStepCampaignForm'
import { CampaignProvider } from 'src/context/campaignV2/campaignV2Context'
import { CsvProvider } from 'src/context/csvContext/CsvContext'
import { WorkflowProvider } from 'src/context/campaignV2/workflow/workflowContext'
const CreateCampaignPage: React.FC = () => {
  return (
    <CampaignProvider>
      <CsvProvider>
        <WorkflowProvider>
          <MultiStepCampaignForm />
        </WorkflowProvider>
      </CsvProvider>
    </CampaignProvider>
  )
}

export default CreateCampaignPage
