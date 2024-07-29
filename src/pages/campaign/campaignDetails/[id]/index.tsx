import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { Tabs, Tab, Box, Typography, Card } from '@mui/material'
import CampaignReviewForm from '../../campaignReview/components/campaignReviewForm'
import { getCampaignById } from 'src/services/campaign/campaign.service'

interface CampaignDetailsProps {
  initialData: any
}

const CampaignDetails: React.FC<CampaignDetailsProps> = () => {
  const router = useRouter()
  const { id } = router.query
  const [tabIndex, setTabIndex] = useState(0)
  const [campaignData, setCampaignData] = useState<any>(null)

  useEffect(() => {
    const fetchCampaignDetails = async () => {
      if (id) {
        try {
          console.log('Fetching campaign details for ID:', id)
          const response = await getCampaignById(Number(id))
          console.log('Campaign data fetched:', response)
          setCampaignData(response.data)
        } catch (error) {
          console.error('Error fetching campaign details:', error)
        }
      }
    }
    fetchCampaignDetails()
  }, [id])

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

  return (
    <Card>
      <Box sx={{ width: '100%' }}>
        <Tabs value={tabIndex} onChange={handleTabChange}>
          <Tab label='ICP' />
          <Tab label='Outreach' />
          <Tab label='Settings' />
        </Tabs>
        <TabPanel value={0}>
          {campaignData ? <CampaignReviewForm initialData={campaignData.campaign_details} /> : 'Loading...'}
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
