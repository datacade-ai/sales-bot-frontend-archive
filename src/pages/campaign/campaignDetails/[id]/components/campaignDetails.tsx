import React, { useEffect, useState, useContext } from 'react'
import { useRouter } from 'next/router'
import { Tabs, Tab, Box, Typography, Card } from '@mui/material'
import CampaignReviewForm from 'src/pages/campaign/campaignReview/components/campaignReviewForm'
import { CampaignContext } from 'src/context/Campaign/CampaignContext'
import { useTheme } from '@mui/material/styles'

const CampaignDetails: React.FC = () => {
  const router = useRouter()
  const { id, editable } = router.query // 'id' comes from the URL
  const { campaignsList, fetchCampaigns, loading } = useContext(CampaignContext)
  const theme = useTheme()
  const [tabIndex, setTabIndex] = useState(0)
  const [campaignData, setCampaignData] = useState<any>(null)

  // Fetch campaigns if they haven't been fetched yet
  useEffect(() => {
    if (campaignsList.length === 0) {
      fetchCampaigns()
    }
  }, [fetchCampaigns, campaignsList.length])

  // Find the specific campaign by ID
  useEffect(() => {
    if (id && campaignsList.length > 0) {
      const foundCampaign = campaignsList.find(campaign => campaign.id === Number(id))
      console.log('Found campaign:', foundCampaign)
      setCampaignData(foundCampaign || null)
    }
  }, [id, campaignsList])

  const handleTabChange = (event: React.SyntheticEvent, newTabIndex: number) => {
    setTabIndex(newTabIndex)
  }

  const TabPanel: React.FC<{ value: number; children: React.ReactNode }> = ({ value, children }) => (
    <Box role='tabpanel' hidden={value !== tabIndex}>
      {value === tabIndex && (
        <Box sx={{ p: 3 }}>
          <Typography component='div'>{children}</Typography>
        </Box>
      )}
    </Box>
  )

  // Render loading state or error if no data is found
  if (loading) {
    return <Typography>Loading campaign details...</Typography>
  }

  if (!campaignData) {
    return <Typography>No campaign data found</Typography>
  }

  return (
    <Card sx={{ bgcolor: '#fff !important' }}>
      <Box sx={{ width: '100%' }}>
        <Tabs value={tabIndex} onChange={handleTabChange}>
          <Tab label='ICP' />
          <Tab label='Outreach' />
          <Tab label='Settings' />
        </Tabs>
        <TabPanel value={0}>
          <CampaignReviewForm initialData={campaignData} editable={editable === 'true'} />
        </TabPanel>
        <TabPanel value={1}>
          <Typography variant='h6'>Tab 2 Content</Typography>
        </TabPanel>
        <TabPanel value={2}>
          <Typography variant='h6'>Tab 3 Content</Typography>
        </TabPanel>
      </Box>
    </Card>
  )
}

export default CampaignDetails
