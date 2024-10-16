import React from 'react'
import { useRouter } from 'next/router'
import { Card, CardContent, Typography, IconButton, Box, CircularProgress } from '@mui/material'
import { SlOptionsVertical } from 'react-icons/sl'
import ToggleSwitch from '@mui/material/Switch'
import { MdPeopleAlt } from 'react-icons/md'
import { CiCalendar } from 'react-icons/ci'
import { formatDistanceToNow } from 'date-fns'
import { CampaignV2 } from 'src/services/campaignV2/campaignV2.service'

interface ExistingCampaignCardProps {
  campaign: CampaignV2
}

const ExistingCampaignCard: React.FC<ExistingCampaignCardProps> = ({ campaign }) => {
  const router = useRouter()

  const handleCardClick = () => {
    router.push(`campaignV2/campaignDetails/${campaign.id}`)
  }

  const handleToggleClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation()
  }

  const leadProgress = (15000 / 20000) * 100 // Static value for example

  return (
    <Card
      onClick={handleCardClick}
      sx={{
        width: '100%',
        height: '180px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '16px',
        boxSizing: 'border-box',
        cursor: 'pointer',
        transition: 'transform 0.3s ease-in-out',
        '&:hover': {
          transform: 'scale(1.02)'
        },
        backgroundColor: 'primary.white'
      }}
    >
      <CardContent style={{ position: 'absolute', top: '-10px' }}>
        <Typography variant='h6'>{campaign.name || 'Unnamed Campaign'}</Typography>
        <Typography variant='body2' color='textSecondary' sx={{ paddingBottom: '20px' }}>
          <CiCalendar fontSize='20px' style={{ transform: 'translateY(5px)' }} /> Created{' '}
          {formatDistanceToNow(new Date(campaign.createdAt), { addSuffix: true })}
        </Typography>
        <Typography variant='body2' color='textSecondary'>
          Campaign ID: {campaign.id}
        </Typography>

        <Typography variant='body2' color='textSecondary'>
          Keywords: {campaign.keywords?.join(', ') || 'N/A'}
        </Typography>
        <Typography variant='body2' color='textSecondary'>
          Locations: {campaign.locations?.join(', ') || 'N/A'}
        </Typography>
      </CardContent>

      <Box style={{ position: 'absolute', bottom: '10px', right: '10px', textAlign: 'center' }}>
        <Box position='relative' display='inline-flex'>
          <CircularProgress variant='determinate' value={leadProgress} />
          <Box
            top={0}
            left={0}
            bottom={0}
            right={0}
            position='absolute'
            display='flex'
            alignItems='center'
            justifyContent='center'
          >
            <MdPeopleAlt />
          </Box>
        </Box>
        <Typography variant='body2' style={{ marginTop: '5px' }}>
          15/20,000
        </Typography>
      </Box>

      <Box
        sx={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          display: 'flex',
          alignItems: 'center',
          backgroundColor: 'primary.white'
        }}
      >
        <ToggleSwitch defaultChecked={campaign.isActive} color='primary' onClick={handleToggleClick} />
        <IconButton onClick={e => e.stopPropagation()}>
          <SlOptionsVertical fontSize='16px' />
        </IconButton>
      </Box>
    </Card>
  )
}

export default ExistingCampaignCard
