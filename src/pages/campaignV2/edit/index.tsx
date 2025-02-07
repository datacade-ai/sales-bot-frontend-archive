import React from 'react'
import { useRouter } from 'next/router'
import MultiStepCampaignForm from '../create/components/multiStepCampaignForm'
import { CsvProvider } from 'src/context/csvContext/CsvContext'
import { OceanProvider } from 'src/context/OceanCamp/OceanContext'
function CampaignEdit() {
  const router = useRouter()
  const { id } = router.query

  return (
    <OceanProvider>
      <CsvProvider>
        <MultiStepCampaignForm isEdit={true} id={Number(id)}></MultiStepCampaignForm>
      </CsvProvider>
    </OceanProvider>
  )
}

export default CampaignEdit
