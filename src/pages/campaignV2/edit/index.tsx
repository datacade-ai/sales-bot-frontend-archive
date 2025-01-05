import React from 'react'
import { useRouter } from 'next/router'
import MultiStepCampaignForm from '../create/components/multiStepCampaignForm'
import { CsvProvider } from 'src/context/csvContext/CsvContext'
function CampaignEdit() {
  const router = useRouter()
  const { id } = router.query

  return (
    <CsvProvider>
      <MultiStepCampaignForm isEdit={true} id={Number(id)}></MultiStepCampaignForm>
    </CsvProvider>
  )
}

export default CampaignEdit
