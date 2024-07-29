import React, { useState } from 'react'
import { useRouter } from 'next/router'
import { Card, CardContent, Typography, IconButton, Avatar, Box, CircularProgress, Menu, MenuItem } from '@mui/material'
import { SlOptionsVertical } from 'react-icons/sl'
import ToggleSwitch from '@mui/material/Switch'
import { MdPeopleAlt } from 'react-icons/md'
import { CiCalendar } from 'react-icons/ci'
import { duplicateCampaign, deleteCampaign } from 'src/services/campaign/campaign.service' // Make sure to adjust the import path

interface CampaignDetails {
  campaign_id: number
  product_service_description: string
}

interface Campaign {
  id: number
  name: string
  created_at: string
  campaign_details: CampaignDetails
}

interface ExistingCampaignCardProps {
  campaign: Campaign
}

const ExistingCampaignCard: React.FC<ExistingCampaignCardProps> = ({ campaign }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const router = useRouter()

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation() // Stop event propagation
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const handleCardClick = () => {
    router.push(`campaign/campaignDetails/${campaign.id}?editable=false&isCreating=false`)
  }

  const handleEditClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation() // Stop event propagation
    router.push(`campaign/campaignDetails/${campaign.id}?editable=true&isCreating=false`)
  }

  const handleDuplicateClick = async (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation() // Stop event propagation
    try {
      await duplicateCampaign(campaign.id)
      window.location.reload() // Reload the page to reflect the new campaign
    } catch (error) {
      console.error('Error duplicating campaign:', error)
    }
  }

  const handleDeleteClick = async (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation() // Stop event propagation
    try {
      await deleteCampaign(campaign.id)
      window.location.reload() // Reload the page to reflect the deletion
    } catch (error) {
      console.error('Error deleting campaign:', error)
    }
  }

  return (
    <Card
      onClick={handleCardClick}
      style={{
        width: '100%',
        height: '180px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '16px',
        boxSizing: 'border-box',
        cursor: 'pointer'
      }}
    >
      <CardContent style={{ position: 'absolute', top: '-10px' }}>
        <Typography variant='h6'>{campaign.name}</Typography>
        <Typography variant='body2' color='textSecondary'>
          <CiCalendar fontSize='20px' style={{ transform: 'translateY(5px)' }} /> Created at:{' '}
          {new Date(campaign.created_at).toLocaleDateString()}
        </Typography>
        <Typography variant='body2' color='textSecondary'>
          Campaign ID: {campaign.campaign_details.campaign_id}
        </Typography>
      </CardContent>

      <Box style={{ position: 'absolute', bottom: '10px', left: '42px', display: 'flex', gap: '5px' }}>
        <Avatar src='https://example.invalid' alt='Flag 1' style={{ width: 24, height: 24 }} />
        <Avatar src='https://example.invalid' alt='Flag 2' style={{ width: 24, height: 24 }} />
        <Avatar src='https://example.invalid' alt='Flag 3' style={{ width: 24, height: 24 }} />
      </Box>

      <Box style={{ position: 'absolute', bottom: '10px', right: '10px', textAlign: 'center' }}>
        <Box position='relative' display='inline-flex'>
          <CircularProgress variant='determinate' value={(15000 / 20000) * 100} />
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

      <Box style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', alignItems: 'center' }}>
        <ToggleSwitch defaultChecked color='primary' />
        <IconButton onClick={handleClick}>
          <SlOptionsVertical fontSize='16px' />
        </IconButton>
        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
          <MenuItem onClick={handleEditClick}>Edit</MenuItem>
          <MenuItem onClick={handleDuplicateClick}>Duplicate</MenuItem>
          <MenuItem onClick={handleDeleteClick}>Delete</MenuItem>
        </Menu>
      </Box>
    </Card>
  )
}

export default ExistingCampaignCard
