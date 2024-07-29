import React from 'react'
import { Card, Typography, Button, CardContent } from '@mui/material'
import { FaUserFriends } from 'react-icons/fa'
import { CampaignProvider } from 'src/context/campaign.tsx/CampaignContext'
import CampaignReviewForm from './components/campaignReviewForm'
import { useRouter } from 'next/router'

const CampaignReview = () => {
  const router = useRouter()
  const { query } = router
  const isCreating = query.isCreating === 'true'
  const editable = query.editable === 'true'

  return (
    <CampaignProvider>
      <Card>
        <div style={{ padding: '50px' }}>
          <Typography variant='h4' gutterBottom>
            Review Details
          </Typography>
          <Card style={{ backgroundColor: '#f3ebff', padding: '20px', marginBottom: '50px', marginTop: '50px' }}>
            <CardContent style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <FaUserFriends style={{ fontSize: 40, color: '#7c4dff', marginRight: '10px' }} />
                <div>
                  <Typography variant='h4'>250,500</Typography>
                  <Typography variant='body1'>Leads Matching Criteria</Typography>
                </div>
              </div>
              <Button variant='contained' style={{ backgroundColor: '#7c4dff', color: '#fff' }}>
                View Sample Leads
              </Button>
            </CardContent>
          </Card>

          <CampaignReviewForm editable={editable} isCreating={isCreating} />
        </div>
      </Card>
    </CampaignProvider>
  )
}

export default CampaignReview
