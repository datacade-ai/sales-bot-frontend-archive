import React from 'react'
import {
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  useTheme,
  Chip,
  CardProps
} from '@mui/material'
import { motion } from 'framer-motion'
import { CheckCircle, Flag, Rocket } from 'lucide-react'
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

interface SetOfferProps {
  campaign: CampaignV2 | null
}

const SetOffer: React.FC<SetOfferProps> = ({ campaign }) => {
  const theme = useTheme()

  return (
    <AnimatedCard
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      sx={{ mb: 3 }}
    >
      <CardContent>
        <Typography variant='h4' color='primary'>
          {campaign?.campaignDetails?.productServiceName || 'N/A'}
        </Typography>
        <Typography variant='body1' paragraph>
          {campaign?.campaignDetails?.productServiceDescription || 'No description available'}
        </Typography>

        <Typography variant='h6' gutterBottom sx={{ mt: 3 }}>
          Key Features
        </Typography>
        <List>
          {campaign?.campaignDetails?.keyFeatures && campaign.campaignDetails.keyFeatures.length > 0 ? (
            campaign.campaignDetails.keyFeatures.map((feature, index) => (
              <ListItem key={index}>
                <ListItemIcon>
                  <CheckCircle color={theme.palette.success.main} size={20} />
                </ListItemIcon>
                <ListItemText primary={feature} />
              </ListItem>
            ))
          ) : (
            <ListItem>
              <ListItemText primary='No key features defined' />
            </ListItem>
          )}
        </List>

        <Typography variant='h6' gutterBottom sx={{ mt: 3 }}>
          Pain Points
        </Typography>
        <List>
          {campaign?.campaignDetails?.painPoints && campaign.campaignDetails.painPoints.length > 0 ? (
            campaign.campaignDetails.painPoints.map((point, index) => (
              <ListItem key={index}>
                <ListItemIcon>
                  <Flag color={theme.palette.error.main} size={20} />
                </ListItemIcon>
                <ListItemText primary={point} />
              </ListItem>
            ))
          ) : (
            <ListItem>
              <ListItemText primary='No pain points defined' />
            </ListItem>
          )}
        </List>

        <Typography variant='h6' gutterBottom sx={{ mt: 3 }}>
          Proof Points
        </Typography>
        <List>
          {campaign?.campaignDetails?.proofPoints && campaign.campaignDetails.proofPoints.length > 0 ? (
            campaign.campaignDetails.proofPoints.map((proof, index) => (
              <ListItem key={index}>
                <ListItemIcon>
                  <Rocket color={theme.palette.info.main} size={20} />
                </ListItemIcon>
                <ListItemText primary={proof} />
              </ListItem>
            ))
          ) : (
            <ListItem>
              <ListItemText primary='No proof points defined' />
            </ListItem>
          )}
        </List>
      </CardContent>
    </AnimatedCard>
  )
}

export default SetOffer
