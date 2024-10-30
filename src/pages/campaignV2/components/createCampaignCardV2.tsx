import React from 'react'
import { Card, CardContent, Typography } from '@mui/material'
import { BsFillRocketTakeoffFill } from 'react-icons/bs'
import { useRouter } from 'next/router'
import { styled, keyframes } from '@mui/system'

// my version
import AddBoxIcon from '@mui/icons-material/AddBox'
import AddCircleIcon from '@mui/icons-material/AddCircle'
import CreateIcon from '@mui/icons-material/Create'
import Tooltip from '@mui/material/Tooltip'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import AddIcon from '@mui/icons-material/Add'

// Gradient animation
const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`

const AnimatedCard = styled(Card)(({ theme }) => ({
  background: 'linear-gradient(45deg,#301934, #825AC9, #301934)',
  // background: 'linear-gradient(45deg, #995AEB , #2BCDFC, #995AEB);',
  backgroundSize: '300% 300%',
  width: '100%',
  height: '180px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  transition: 'background-color 0.2s, transform 0.2s',
  animation: `${gradientAnimation} 6s ease infinite`,
  '&:hover': {
    backgroundColor: '#e5d8f2',
    transform: 'scale(1.05)', // Slight scaling on hover
    boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.1)'
  }
}))

const CreateNewCampaignCard = () => {
  const router = useRouter()

  const handleClick = () => {
    router.push('/campaignV2/create')
  }

  return (
    <Tooltip title='Create New Campaign' placement='left'>
      <AnimatedCard onClick={handleClick} sx={{ width: '75px', height: '75px', borderRadius: '50px' }}>
        {/* <CardContent style={{ textAlign: 'center', color: '#FFF' }}> */}
        {/* <BsFillRocketTakeoffFill style={{ fontSize: 40, color: '#FFF' }} /> */}
        {/* <AddBoxIcon style={{ height: '100%', width: '100%', color: '#FFF' }} /> */}
        {/* <AddCircleIcon style={{ height: '100%', width: '100%', color: '#FFF' }} /> */}
        {/* <CreateIcon style={{ height: '60%', width: '60%', color: '#FFF' }} /> */}
        {/* <EditOutlinedIcon style={{ height: '60%', width: '60%', color: '#FFF' }} /> */}
        <AddIcon style={{ fontSize: 60, color: '#FFF' }} />
        {/* <Typography variant='h6' style={{ color: '#FFF', marginTop: '8px' }}>
          Create
          </Typography> */}
        {/* </CardContent> */}
      </AnimatedCard>
    </Tooltip>
  )
}

export default CreateNewCampaignCard
