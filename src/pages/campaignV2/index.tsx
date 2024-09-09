import * as React from 'react'
import { CampaignProvider } from 'src/context/campaignV2/campaignV2Context'
import CampaignGrid from './components/campaignGridV2'
import { usePermissions } from 'src/context/Permissions/PermissionsContext'
import Typography from '@mui/material/Typography'

const IndexPage = () => {
  const { ability } = usePermissions()

  // Check if the user has permission to view the campaign page
  if (!ability?.can('read', 'campaign')) {
    return <Typography>You do not have permission to view this page</Typography>
  }

  return (
    <CampaignProvider>
      <CampaignGrid />
    </CampaignProvider>
  )
}

export default IndexPage
