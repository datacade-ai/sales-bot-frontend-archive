import React from 'react'
import { Card, CardContent, Typography, Chip, CardProps } from '@mui/material'
import { motion } from 'framer-motion'
import { forwardRef } from 'react'
import { CampaignV2 } from 'src/services/campaignV2/campaignV2.service'

// Define MotionCardProps
type MotionCardProps = CardProps & {
  // Add custom motion props if needed
}

// Create a forwarded Card component
const ForwardedCard = forwardRef<HTMLDivElement, CardProps>((props, ref) => <Card {...props} ref={ref} />)

// Set the display name for better debugging
ForwardedCard.displayName = 'ForwardedCard'

// Create the AnimatedCard component with Framer Motion and Card
const AnimatedCard = motion(ForwardedCard)

interface ApproachProps {
  campaign: CampaignV2 | null
}

const Approach: React.FC<ApproachProps> = ({ campaign }) => {
  return (
    <AnimatedCard
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      sx={{ mb: 3 }}
    >
      <CardContent>
        <Typography variant='h4' color='primary' gutterBottom>
          Email Approach
        </Typography>
        <Chip label={campaign?.campaignDetails?.approach || 'N/A'} color='primary' sx={{ mb: 2 }} />

        <Typography variant='h6' gutterBottom sx={{ mt: 3 }}>
          Purpose
        </Typography>
        <Card variant='outlined' sx={{ bgcolor: 'grey.50', p: 2 }}>
          <Typography variant='body2' sx={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
            {campaign?.campaignDetails?.purpose || 'No purpose defined'}
          </Typography>
        </Card>
      </CardContent>
    </AnimatedCard>
  )
}

export default Approach
