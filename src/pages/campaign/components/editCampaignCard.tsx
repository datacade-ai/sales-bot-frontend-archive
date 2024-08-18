import React from 'react'
import { useRouter } from 'next/router'
import { Card, CardContent, Typography, IconButton, Box, Avatar, CircularProgress } from '@mui/material'
import { SlOptionsVertical } from 'react-icons/sl'
import ToggleSwitch from '@mui/material/Switch'
import { MdPeopleAlt } from 'react-icons/md'

interface Campaign {
  id: number
  name: string
  createdAt: string
  jobTitles?: string[] // Optional
  totalLeads?: number // Optional
  maxLeads?: number // Optional
}

interface ExistingCampaignCardProps {
  campaign: Campaign
}

const ExistingCampaignCard: React.FC<ExistingCampaignCardProps> = ({ campaign }) => {
  const router = useRouter()

  const handleCardClick = () => {
    router.push(`/campaign/campaignDetails/${campaign.id}`)
  }

  const leadProgress = campaign.totalLeads && campaign.maxLeads ? (campaign.totalLeads / campaign.maxLeads) * 100 : 0 //oonga boonga maths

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
      <CardContent>
        <Typography variant='h6'>{campaign.name}</Typography>
        <Typography variant='body2' color='textSecondary'>
          Created at: {new Date(campaign.createdAt).toLocaleDateString()}
        </Typography>
        {campaign.jobTitles && (
          <Typography variant='body2' color='textSecondary'>
            Job Titles: {campaign.jobTitles.join(', ')}
          </Typography>
        )}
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
          {campaign.totalLeads || 0}/{campaign.maxLeads || 100} Leads
        </Typography>
      </Box>

      <Box style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', alignItems: 'center' }}>
        <ToggleSwitch defaultChecked color='primary' />
        <IconButton>
          <SlOptionsVertical fontSize='16px' />
        </IconButton>
      </Box>
    </Card>
  )
}

export default ExistingCampaignCard
