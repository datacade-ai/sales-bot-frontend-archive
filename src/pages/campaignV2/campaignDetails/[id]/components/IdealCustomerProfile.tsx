import React from 'react'
import { Card, CardContent, Typography, Grid, Chip, Avatar, Box, useTheme, CardProps } from '@mui/material'
import { motion } from 'framer-motion'
import { forwardRef } from 'react'
import { CampaignV2 } from 'src/services/campaignV2/campaignV2.service'

// Define MotionCardProps
type MotionCardProps = CardProps & {
  // Add custom props if needed
}

// Create a forwarded Card component
const ForwardedCard = forwardRef<HTMLDivElement, CardProps>((props, ref) => <Card {...props} ref={ref} />)

// Set the display name for better debugging
ForwardedCard.displayName = 'ForwardedCard'

// Create the AnimatedCard component with Framer Motion and Card
const AnimatedCard = motion(ForwardedCard)

interface IdealCustomerProfileProps {
  campaign: CampaignV2 | null
}

const IdealCustomerProfile: React.FC<IdealCustomerProfileProps> = ({ campaign }) => {
  const theme = useTheme()

  return (
    <AnimatedCard
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      sx={{ mb: 3 }}
    >
      <CardContent>
        <Typography variant='h4' color='primary' gutterBottom>
          Target Companies
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant='subtitle1'>Company Type:</Typography>
            <Chip label={campaign?.campaignDetails?.targetCompanyProductService || 'N/A'} color='primary' />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant='subtitle1'>Industry:</Typography>
            {campaign?.searchParameters?.keywords?.map((keyword, index) => (
              <Chip key={index} label={keyword} sx={{ m: 0.5 }} />
            )) || <Chip label='No keywords' sx={{ m: 0.5 }} />}
          </Grid>
        </Grid>
        <Typography variant='h6' gutterBottom sx={{ mt: 3 }}>
          Personas
        </Typography>
        {campaign?.campaignDetails?.personas && campaign.campaignDetails.personas.length > 0 ? (
          campaign.campaignDetails.personas.map((persona, index) => (
            <Box key={index} sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
              <Avatar sx={{ bgcolor: theme.palette.primary.main, mr: 2 }}>{persona.name?.charAt(0) || 'N/A'}</Avatar>
              <Box>
                <Typography variant='subtitle1'>{persona.name || 'Unnamed'}</Typography>
                <Typography variant='body2'>Job Functions: {persona.function?.join(', ') || 'N/A'}</Typography>
                <Typography variant='body2'>Seniority: {persona.seniority?.join(', ') || 'N/A'}</Typography>
              </Box>
            </Box>
          ))
        ) : (
          <Typography>No personas defined</Typography>
        )}
      </CardContent>
    </AnimatedCard>
  )
}

export default IdealCustomerProfile
