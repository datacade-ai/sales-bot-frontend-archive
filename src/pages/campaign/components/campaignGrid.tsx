import React, { useContext, useEffect } from 'react'
import Container from '@mui/material/Container'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import { CampaignContext } from 'src/context/campaign.tsx/CampaignContext'
import ExistingCampaignCard from './editCampaignCard'
import CreateNewCampaignCard from './createCampaignCard'

const CampaignGrid: React.FC = () => {
  const { campaigns, loading, getCampaigns } = useContext(CampaignContext)

  useEffect(() => {
    getCampaigns()
  }, [])

  return (
    <Card style={{ minHeight: '700px', padding: '20px' }}>
      <Container>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <CreateNewCampaignCard />
          </Grid>
          <Grid item xs={12} md={6}>
            {loading ? (
              <CircularProgress />
            ) : campaigns.length > 0 ? (
              <Grid container spacing={2}>
                {campaigns.map(campaign => (
                  <Grid item xs={12} key={campaign.id}>
                    <ExistingCampaignCard campaign={campaign} />
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Typography variant='body1'>No existing campaigns found.</Typography>
            )}
          </Grid>
        </Grid>
      </Container>
    </Card>
  )
}

export default CampaignGrid
