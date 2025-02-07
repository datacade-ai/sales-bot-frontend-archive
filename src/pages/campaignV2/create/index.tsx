import React from 'react'
import MultiStepCampaignForm from './components/multiStepCampaignForm'
import { CampaignProvider } from 'src/context/campaignV2/campaignV2Context'
import { CsvProvider } from 'src/context/csvContext/CsvContext'
import { WorkflowProvider } from 'src/context/campaignV2/workflow/workflowContext'
import { OceanProvider } from 'src/context/OceanCamp/OceanContext'
const CreateCampaignPage: React.FC = () => {
  return (
    <OceanProvider>
      <CampaignProvider>
        <CsvProvider>
          <WorkflowProvider>
            <MultiStepCampaignForm />
          </WorkflowProvider>
        </CsvProvider>
      </CampaignProvider>
    </OceanProvider>
  )
}

export default CreateCampaignPage
