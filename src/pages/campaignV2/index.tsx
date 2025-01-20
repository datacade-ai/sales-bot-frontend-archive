import * as React from 'react'
import { CampaignProvider } from 'src/context/campaignV2/campaignV2Context'
import CampaignGrid from './components/campaignGridV2'
import { usePermissions } from 'src/context/Permissions/PermissionsContext'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import { CsvProvider } from 'src/context/csvContext/CsvContext'
const IndexPage = () => {
  const theme = useTheme()
  const { ability } = usePermissions()

  // Check if the user has permission to view the campaign page
  if (!ability?.can('read', 'campaign')) {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Typography>You do not have permission to view this page</Typography>
      </div>
    )
  }

  return (
    <CsvProvider>
      <CampaignProvider>
        <div
          style={{
            width: '100%',
            paddingTop: '25px',
            paddingBottom: '25px',
            borderBottom: '1px solid #EEEEEE',
            paddingLeft: '35px'
          }}
        >
          <Typography fontSize={30} color={theme.palette.primary.black} fontWeight={600} sx={{}}>
            Craft Your Campaign 📝
          </Typography>
          <Typography color={'primary.black'}>✨ Your pre-existing campaigns & new possibilities await!</Typography>
        </div>
        <CampaignGrid />
      </CampaignProvider>
    </CsvProvider>
  )
}

export default IndexPage
