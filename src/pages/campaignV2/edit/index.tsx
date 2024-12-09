import React from 'react'
import { useRouter } from 'next/router'
import MultiStepCampaignForm from '../create/components/multiStepCampaignForm'

function CampaignEdit() {
  const router = useRouter()
  const { id } = router.query

  return <MultiStepCampaignForm isEdit={true} id={Number(id)}></MultiStepCampaignForm>
}

export default CampaignEdit
