import React from 'react'
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  useTheme,
  CardProps
} from '@mui/material'
import { motion } from 'framer-motion'
import { forwardRef } from 'react'
import { Flag } from 'lucide-react'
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

interface SettingsProps {
  campaign: CampaignV2 | null
}

const SettingsID: React.FC<SettingsProps> = ({ campaign }) => {
  const theme = useTheme()

  // Day of the week mapping
  const dayMapping: { [key: string]: string } = {
    '1': 'Monday',
    '2': 'Tuesday',
    '3': 'Wednesday',
    '4': 'Thursday',
    '5': 'Friday',
    '6': 'Saturday',
    '7': 'Sunday'
  }

  return (
    <AnimatedCard
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      sx={{ mb: 3 }}
    >
      <CardContent>
        <Typography variant='h4' color='primary' gutterBottom>
          Campaign Schedule
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant='subtitle1'>Days:</Typography>
            {campaign?.campaignSettings?.dayOfWeek && campaign.campaignSettings.dayOfWeek.length > 0 ? (
              campaign.campaignSettings.dayOfWeek.map((day, index) => (
                <Chip key={index} label={dayMapping[day] || day} sx={{ m: 0.5 }} color='primary' variant='outlined' />
              ))
            ) : (
              <Chip label='No days set' sx={{ m: 0.5 }} color='primary' variant='outlined' />
            )}
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant='subtitle1'>Time Ranges:</Typography>
            <Chip
              label={`${campaign?.campaignSettings?._allowSendingFrom || 'N/A'} - ${
                campaign?.campaignSettings?._allowSendingTo || 'N/A'
              }`}
              sx={{ m: 0.5 }}
              color='secondary'
              variant='outlined'
            />
          </Grid>
        </Grid>

        <Typography variant='h6' gutterBottom sx={{ mt: 3 }}>
          Follow-up Schedule
        </Typography>
        <List>
          {campaign?.campaignSettings?.followups && campaign.campaignSettings.followups.length > 0 ? (
            campaign.campaignSettings.followups.map((followup, index) => (
              <ListItem key={index}>
                <ListItemIcon>
                  <Flag color={theme.palette.warning.main} size={20} />
                </ListItemIcon>
                <ListItemText primary={`Follow-up ${followup.order}`} secondary={`After ${followup.daysAfter} days`} />
              </ListItem>
            ))
          ) : (
            <ListItem>
              <ListItemText primary='No follow-ups defined' />
            </ListItem>
          )}
        </List>
      </CardContent>
    </AnimatedCard>
  )
}

export default SettingsID
