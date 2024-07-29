import React from 'react'
import { Card, CardContent, Typography } from '@mui/material'
import { BsFillRocketTakeoffFill } from 'react-icons/bs'
import { useRouter } from 'next/router'

const CreateNewCampaignCard = () => {
  const router = useRouter()

  const handleClick = () => {
    router.push('/campaign/campaignReview?isCreating=true&editable=true')
  }

  return (
    <Card
      sx={{
        backgroundColor: '#f3ebff',
        width: '100%',
        height: '180px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        transition: 'background-color 0.2s',
        '&:hover': {
          backgroundColor: '#e5d8f2'
        }
      }}
      onClick={handleClick}
    >
      <CardContent style={{ textAlign: 'center' }}>
        <BsFillRocketTakeoffFill style={{ fontSize: 40, color: '#7c4dff' }} />
        <Typography variant='h6' style={{ color: '#7c4dff' }}>
          Create New Campaign
        </Typography>
      </CardContent>
    </Card>
  )
}

export default CreateNewCampaignCard
