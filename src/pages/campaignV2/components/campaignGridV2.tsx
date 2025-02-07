import React, { useContext, useEffect, useState } from 'react'
import Container from '@mui/material/Container'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import { CampaignContext } from 'src/context/campaignV2/campaignV2Context'
import ExistingCampaignCard from './editCampaignCardV2'
import CreateNewCampaignCard from './createCampaignCardV2'
import { motion } from 'framer-motion'
import { Skeleton, Divider, Box } from '@mui/material'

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

  const LoadingSkeleton = () => (
    <>
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(item => (
        <Grid item xs={12} md={6} key={item}>
          <motion.div
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: item * 0.1 }}
          >
            {/* <Card sx={{ p: 3, height: '300px' }}>
              <Skeleton variant='text' width='70%' height={28} sx={{ mb: 1.5 }} />
              <Skeleton variant='text' width='45%' height={24} sx={{ mb: 1 }} />
              <Skeleton variant='text' width='35%' height={24} sx={{ mb: 1 }} />
              <Skeleton variant='text' width='40%' height={24} sx={{ mb: 1 }} />
              <Divider sx={{ mb: 1.5 }} />
              <Skeleton variant='text' width='70%' height={28} sx={{ mb: 1.5 }} />
              <Skeleton variant='text' width='45%' height={24} sx={{ mb: 1 }} />
              <Skeleton variant='text' width='35%' height={24} sx={{ mb: 1 }} />
              <Skeleton variant='text' width='40%' height={24} sx={{ mb: 1 }} />
            </Card> */}
            <Card sx={{ p: 3, height: '280px', borderRadius: '12px' }}>
              {/* Campaign Name and Date */}
              <Box sx={{ mb: 3 }}>
                <Skeleton variant='text' width='60%' height={32} sx={{ mb: 1 }} /> {/* Campaign Name */}
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Skeleton variant='text' width='40%' height={24} /> {/* Date */}
                </Box>
              </Box>

              {/* Leads per day section */}
              <Box sx={{ display: 'flex', gap: 4, pb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Skeleton variant='circular' width={24} height={24} /> {/* Emoji */}
                  <Box>
                    <Skeleton variant='text' width={100} height={20} /> {/* "Leads per day" */}
                    <Skeleton variant='text' width={60} height={24} /> {/* Number */}
                  </Box>
                </Box>
              </Box>

              {/* Active hours section */}
              <Box sx={{ mt: 3 }}>
                <Skeleton variant='text' width={100} height={20} sx={{ mb: 1 }} /> {/* "Active hours" */}
                <Skeleton variant='text' width={150} height={24} /> {/* Time range */}
              </Box>

              {/* Active days section */}
              <Box sx={{ mt: 2 }}>
                <Skeleton variant='text' width={100} height={20} sx={{ mb: 1 }} /> {/* "Active days" */}
                <Skeleton variant='text' width={250} height={24} /> {/* Days list */}
              </Box>
            </Card>
          </motion.div>
        </Grid>
      ))}
    </>
  )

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
            <LoadingSkeleton />
          ) : campaigns.length > 0 ? (
            campaigns.map((campaign, index) => (
              <Grid item xs={12} md={6} key={campaign.id}>
                {/* <motion.div
                  initial={{ opacity: 0, x: -100 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 100 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                > */}
                <ExistingCampaignCard campaign={campaign} />
                {/* </motion.div> */}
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
