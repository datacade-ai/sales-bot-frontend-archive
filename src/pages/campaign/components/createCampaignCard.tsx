import React from 'react'
import { Card, CardContent, Typography } from '@mui/material'
import { BsFillRocketTakeoffFill } from 'react-icons/bs'
import { useRouter } from 'next/router'
import { styled, keyframes } from '@mui/system'

// Gradient animation
const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`

const AnimatedCard = styled(Card)(({ theme }) => ({
  background: 'linear-gradient(45deg,#301934, #825AC9, #301934)',
  backgroundSize: '300% 300%',
  width: '100%',
  height: '180px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  transition: 'background-color 0.2s, transform 0.2s',
  animation: `${gradientAnimation} 5s ease infinite`,
  '&:hover': {
    backgroundColor: '#e5d8f2',
    transform: 'scale(1.05)', // Slight scaling on hover
    boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.1)',
  }
}))

const CreateNewCampaignCard = () => {
  const router = useRouter()

  const handleClick = () => {
    router.push('/campaign/campaignReview?isCreating=true&editable=true')
  }

  return (
    <AnimatedCard onClick={handleClick}>
      <CardContent style={{ textAlign: 'center', color: '#FFF' }}>
        <BsFillRocketTakeoffFill style={{ fontSize: 40, color: '#FFF' }} />
        <Typography variant='h6' style={{ color: '#FFF', marginTop: '8px' }}>
          Create New Campaign
        </Typography>
      </CardContent>
    </AnimatedCard>
  )
}

export default CreateNewCampaignCard
