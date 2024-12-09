import React, { useContext, useEffect, useState } from 'react'
import Container from '@mui/material/Container'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import { CampaignContext } from 'src/context/campaignV2/campaignV2Context'
import ExistingCampaignCard from './editCampaignCardV2'
import CreateNewCampaignCard from './createCampaignCardV2'

const CampaignGrid: React.FC = () => {
  const { campaigns, fetchCampaigns } = useContext(CampaignContext)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadCampaigns = async () => {
      setIsLoading(true)
      await fetchCampaigns()
      setIsLoading(false)
    }
    loadCampaigns()
  }, [fetchCampaigns])

  useEffect(() => {
    console.log('Campaigns updated:', campaigns)
  }, [campaigns])

  return (
    <Card
      sx={{
        minHeight: '100vh',
        pt: '20px',
        position: 'relative',
        backgroundColor: 'primary.white',

        boxShadow: 'none'
      }}
    >
      <Container sx={{ boxShadow: 'none', width: '100%' }}>
        <Grid container spacing={2} px={0}>
          {isLoading ? (
            <Grid item xs={12} display='flex' justifyContent='center' alignItems='center' height='50vh'>
              <CircularProgress />
            </Grid>
          ) : campaigns.length > 0 ? (
            campaigns.map(campaign => (
              <Grid item xs={12} md={12} key={campaign.id}>
                <ExistingCampaignCard campaign={campaign} />
              </Grid>
            ))
          ) : (
            <Grid item xs={12}>
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  // position: 'absolute',
                  marginTop: '250px',
                  zIndex: 3
                }}
              >
                <Typography variant='body1'>No existing campaigns found. Want to create one?</Typography>
              </div>
            </Grid>
          )}
        </Grid>
      </Container>
      <div
        style={{
          position: 'fixed',
          bottom: '41px',
          right: '50px',
          zIndex: 1000
        }}
      >
        <CreateNewCampaignCard />
      </div>
    </Card>
  )
}

export default CampaignGrid
