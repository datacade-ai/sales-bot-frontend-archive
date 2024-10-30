import React, { useState } from 'react'
import { useRouter } from 'next/router'
import { Card, CardContent, Typography, IconButton, Box, CircularProgress, Chip, Menu, MenuItem } from '@mui/material'
import { SlOptionsVertical } from 'react-icons/sl'
import ToggleSwitch from '@mui/material/Switch'
import { MdPeopleAlt } from 'react-icons/md'
import { CiCalendar } from 'react-icons/ci'
import { formatDistanceToNow } from 'date-fns'
import { CampaignV2 } from 'src/services/campaignV2/campaignV2.service'
import { format } from 'date-fns'

interface ExistingCampaignCardProps {
  campaign: CampaignV2
}

const ExistingCampaignCard: React.FC<ExistingCampaignCardProps> = ({ campaign }) => {
  const router = useRouter()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [isActive, setIsActive] = useState(campaign.isActive)

  const handleCardClick = () => {
    router.push(`campaignV2/campaignDetails/${campaign.id}`)
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation()
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleToggleActive = () => {
    setIsActive(!isActive)
    // Here you would typically call an API to update the campaign status
    handleMenuClose()
  }

  const leadProgress = (15000 / 20000) * 100 // Static value for example

  const renderKeywordChips = () => {
    const keywords = campaign.keywords || []
    const visibleKeywords = keywords.slice(0, 2)
    const remainingCount = keywords.length - 2

    return (
      <>
        <Box display='flex' alignItems='center' flexWrap='wrap' gap={0.5}>
          <Typography variant='body2' color='primary.black' fontWeight='400' fontSize='18px' mr={1}>
            Keywords:
          </Typography>
          {visibleKeywords.map((keyword, index) => (
            <Chip
              key={index}
              label={keyword}
              size='small'
              sx={{ backgroundColor: 'primary.lightPink', color: 'primary.main', fontWeight: 600 }}
            />
          ))}
          {remainingCount > 0 && <Chip label={`+${remainingCount}`} size='small' variant='outlined' />}
        </Box>
      </>
    )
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
        border: '1px solid #E0E0E0',
        transition: 'transform 0.3s ease-in-out',
        '&:hover': {
          transform: 'scale(1.02)'
        },
        backgroundColor: 'primary.white'
      }}
    >
      <CardContent
        style={{
          position: 'absolute',
          top: '-10px',
          // backgroundColor: 'red',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: '70px'
        }}
      >
        <Typography variant='h6' color='primary.black' fontWeight='600' fontSize='22px'>
          {campaign.name || 'Unnamed Campaign'}
        </Typography>
        {renderKeywordChips()}
      </CardContent>
      <Box style={{ position: 'absolute', bottom: '30px', right: '50px', textAlign: 'center' }}>
        <Typography variant='body2' color='primary.black' fontWeight='400' fontSize='18px'>
          Started on: {format(new Date(campaign.createdAt), 'MMM d, yyyy')}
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
        <Chip
          label={isActive ? 'Active' : 'Inactive'}
          size='small'
          sx={{
            py: 3,
            borderRadius: 50,
            backgroundColor: 'primary.white',
            border: '2px solid',
            borderColor: isActive ? 'success.main' : 'error.main',
            fontWeight: 600,
            mr: 1,
            '& .MuiChip-label': {
              '&::before': {
                content: isActive ? '""' : '""',
                display: 'inline-block',
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                backgroundColor: isActive ? 'success.main' : 'error.main',
                marginRight: '5px'
              }
            },
            color: isActive ? 'success.main' : 'error.main'
          }}
        />

        <IconButton onClick={handleMenuOpen}>
          <SlOptionsVertical fontSize='16px' />
        </IconButton>
        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose} onClick={e => e.stopPropagation()}>
          <MenuItem onClick={handleToggleActive}>{isActive ? 'Deactivate' : 'Activate'} Campaign</MenuItem>
        </Menu>
      </Box>
    </Card>
  )
}

export default ExistingCampaignCard
