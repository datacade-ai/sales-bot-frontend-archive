import React, { useState } from 'react'
import { useRouter } from 'next/router'
import { Card, CardContent, Typography, IconButton, Box, Avatar, CircularProgress, Menu, MenuItem } from '@mui/material'
import { SlOptionsVertical } from 'react-icons/sl'
import ToggleSwitch from '@mui/material/Switch'
import { MdPeopleAlt } from 'react-icons/md'
import { CiCalendar } from 'react-icons/ci'
import { duplicateCampaign, deleteCampaign } from 'src/services/campaign/campaign.service'
import { formatDistanceToNow } from 'date-fns'
import { Campaign } from 'src/context/Campaign/CampaignContext'

interface CampaignDetails {
  id: number
  productServiceDescription: string
  productServiceName: string
  jobTitles: string[]
}

interface SearchParameters {
  keyword: string[]
  locations: string[]
  employeeNumberRange: {
    max: string
    min: string
  }
}

interface ExistingCampaignCardProps {
  campaign: Campaign
}

const ExistingCampaignCard: React.FC<ExistingCampaignCardProps> = ({ campaign }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const router = useRouter()

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation()
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const handleCardClick = () => {
    router.push(`campaign/campaignDetails/${campaign.id}?editable=false&isCreating=false`)
  }

  const handleEditClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation()
    router.push(`campaign/campaignDetails/${campaign.id}?editable=true&isCreating=false`)
  }

  const handleDuplicateClick = async (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation()
    try {
      await duplicateCampaign(campaign.id)
      window.location.reload()
    } catch (error) {
      console.error('Error duplicating campaign:', error)
    }
  }

  const handleDeleteClick = async (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation()
    try {
      await deleteCampaign(campaign.id)
      window.location.reload()
    } catch (error) {
      console.error('Error deleting campaign:', error)
    }
  }

  const leadProgress = (15000 / 20000) * 100 // Static value for example

  const handleToggleClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation() // Stop the click event from propagating to the card
  }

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
        }
      }}
    >
      <CardContent style={{ position: 'absolute', top: '-10px' }}>
        <Typography variant='h6'>{campaign.name}</Typography>
        <Typography variant='body2' color='textSecondary' sx={{ paddingBottom: '20px' }}>
          <CiCalendar fontSize='20px' style={{ transform: 'translateY(5px)' }} /> Created{' '}
          {formatDistanceToNow(new Date(campaign.createdAt), { addSuffix: true })}
        </Typography>
        <Typography variant='body2' color='textSecondary'>
          Campaign ID: {campaign.id}
        </Typography>

        {/* Display keywords and locations safely */}
        {campaign.searchParameters && (
          <>
            <Typography variant='body2' color='textSecondary'>
              Keywords: {campaign.searchParameters.keywords?.join(', ') || 'N/A'}
            </Typography>
            <Typography variant='body2' color='textSecondary'>
              Locations: {campaign.searchParameters.locations?.join(', ') || 'N/A'}
            </Typography>
          </>
        )}
      </CardContent>

      <Box style={{ position: 'absolute', bottom: '10px', left: '42px', display: 'flex', gap: '5px' }}>
        {/* Avatar section can be re-enabled if needed */}
      </Box>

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

      <Box style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', alignItems: 'center' }}>
        <ToggleSwitch defaultChecked color='primary' onClick={handleToggleClick} />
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
