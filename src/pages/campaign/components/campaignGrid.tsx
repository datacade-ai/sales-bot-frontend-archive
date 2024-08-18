import React, { useContext, useEffect } from 'react'
import Container from '@mui/material/Container'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import { CampaignContext } from 'src/context/Campaign/CampaignContext'
import ExistingCampaignCard from './editCampaignCard'
import CreateNewCampaignCard from './createCampaignCard'

const CampaignGrid: React.FC = () => {
  const { campaignsList, loading, fetchCampaigns } = useContext(CampaignContext)

  useEffect(() => {
    fetchCampaigns()
  }, [])

  return (
    <Card style={{ minHeight: '700px', padding: '20px' }}>
      <Container>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <CreateNewCampaignCard />
          </Grid>
          {loading ? (
            <Grid item xs={12}>
              <CircularProgress />
            </Grid>
          ) : Array.isArray(campaignsList) && campaignsList.length > 0 ? ( // Add Array.isArray guard
            campaignsList.map(campaign => (
              <Grid item xs={12} md={6} key={campaign.id}>
                <ExistingCampaignCard campaign={campaign} />
              </Grid>
            ))
          ) : (
            <Grid item xs={12}>
              <Typography variant='body1'>No existing campaigns found.</Typography>
            </Grid>
          )}
        </Grid>
      </Container>
    </Card>
  )
}

export default CampaignGrid
