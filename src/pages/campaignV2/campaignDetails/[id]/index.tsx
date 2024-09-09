import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import {
  Box,
  Tabs,
  Tab,
  Typography,
  useTheme,
  Card,
  CardContent,
  Grid,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Avatar,
  CircularProgress
} from '@mui/material'
import { forwardRef } from 'react'
import { motion, AnimatePresence, MotionProps } from 'framer-motion'
import { Rocket, Flag, Settings, CheckCircle, Users, Briefcase, TrendingUp } from 'lucide-react'
import { getCampaignsV2, CampaignV2 } from 'src/services/campaignV2/campaignV2.service'
import { CardProps } from '@mui/material'

// Update the MotionCardProps type
type MotionCardProps = CardProps & MotionProps

// Create a forwarded Card component
const ForwardedCard = forwardRef<HTMLDivElement, CardProps>((props, ref) => <Card {...props} ref={ref} />)

// Set the display name
ForwardedCard.displayName = 'ForwardedCard'

// Update the AnimatedCard definition
const AnimatedCard = motion(ForwardedCard)

interface TabPanelProps {
  children?: React.ReactNode
  value: number
  index: number
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index, ...other }) => (
  <div role='tabpanel' hidden={value !== index} {...other}>
    {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
  </div>
)

interface Persona {
  title: string
  jobFunction: string[]
  seniority: string[]
}

interface Feature {
  feature: string
  persona: string
}

interface PainPoint {
  point: string
  persona: string
}

interface ProofPoint {
  proof: string
  persona: string
}

interface CampaignData {
  companyType: string
  customerDescriptions: string[]
  personas: Persona[]
  productName: string
  productDescription: string
  keyFeatures: Feature[]
  painPoints: PainPoint[]
  proofPoints: ProofPoint[]
  selectedDays: string[]
  selectedTimeRanges: string[]
  followUps: number[]
  approach: string
  sampleEmail: string
}

const CampaignDetails: React.FC = () => {
  const theme = useTheme()
  const [value, setValue] = useState(0)
  const [campaign, setCampaign] = useState<CampaignV2 | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const { id } = router.query

  useEffect(() => {
    const fetchCampaign = async () => {
      if (id) {
        try {
          const response = await getCampaignsV2()
          if (response.success) {
            const foundCampaign = response.data.find(c => c.id === Number(id))
            if (foundCampaign) {
              setCampaign(foundCampaign)
            } else {
              console.error('Campaign not found')
            }
          } else {
            console.error('Failed to fetch campaigns')
          }
        } catch (error) {
          console.error('Error fetching campaign:', error)
        } finally {
          setLoading(false)
        }
      }
    }

    fetchCampaign()
  }, [id])

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }

  const tabConfig = [
    { label: 'Ideal Customer Profile', icon: <Users size={20} /> },
    { label: 'Set Offer', icon: <Briefcase size={20} /> },
    { label: 'Settings', icon: <Settings size={20} /> },
    { label: 'Approach', icon: <TrendingUp size={20} /> }
  ]

  if (loading) {
    return (
      <Box display='flex' justifyContent='center' alignItems='center' height='100vh'>
        <CircularProgress />
      </Box>
    )
  }

  if (!campaign) {
    return <Typography>Campaign not found</Typography>
  }

  const renderIdealCustomerProfile = () => (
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
            <Chip label={campaign.campaignDetails?.targetCompanyProductService || 'N/A'} color='primary' />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant='subtitle1'>Industry:</Typography>
            {campaign.searchParameters?.keywords?.map((keyword, index) => (
              <Chip key={index} label={keyword} sx={{ m: 0.5 }} />
            )) || <Chip label='No keywords' sx={{ m: 0.5 }} />}
          </Grid>
        </Grid>
        <Typography variant='h6' gutterBottom sx={{ mt: 3 }}>
          Personas
        </Typography>
        {campaign.campaignDetails?.personas?.length > 0 ? (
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

  const renderSetOffer = () => (
    <AnimatedCard
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      sx={{ mb: 3 }}
    >
      <CardContent>
        <Typography variant='h4' color='primary'>
          {campaign.campaignDetails?.productServiceName || 'N/A'}
        </Typography>
        <Typography variant='body1' paragraph>
          {campaign.campaignDetails?.productServiceDescription || 'No description available'}
        </Typography>

        <Typography variant='h6' gutterBottom sx={{ mt: 3 }}>
          Key Features
        </Typography>
        <List>
          {campaign.campaignDetails?.keyFeatures?.length > 0 ? (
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
          {campaign.campaignDetails?.painPoints?.length > 0 ? (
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
          {campaign.campaignDetails?.proofPoints?.length > 0 ? (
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

  const renderSettings = () => {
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
              {campaign.campaignSettings?.dayOfWeek?.map((day, index) => (
                <Chip key={index} label={dayMapping[day] || day} sx={{ m: 0.5 }} color='primary' variant='outlined' />
              )) || <Chip label='No days set' sx={{ m: 0.5 }} color='primary' variant='outlined' />}
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant='subtitle1'>Time Ranges:</Typography>
              <Chip
                label={`${campaign.campaignSettings?._allowSendingFrom || 'N/A'} - ${
                  campaign.campaignSettings?._allowSendingTo || 'N/A'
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
            {campaign.campaignSettings?.followups?.length > 0 ? (
              campaign.campaignSettings.followups.map((followup, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <Flag color={theme.palette.warning.main} size={20} />
                  </ListItemIcon>
                  <ListItemText
                    primary={`Follow-up ${followup.order}`}
                    secondary={`After ${followup.daysAfter} days`}
                  />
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

  const renderApproach = () => (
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
        <Chip label={campaign.campaignDetails?.approach || 'N/A'} color='primary' sx={{ mb: 2 }} />

        <Typography variant='h6' gutterBottom sx={{ mt: 3 }}>
          Purpose
        </Typography>
        <Card variant='outlined' sx={{ bgcolor: theme.palette.grey[50], p: 2 }}>
          <Typography variant='body2' sx={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
            {campaign.campaignDetails?.purpose || 'No purpose defined'}
          </Typography>
        </Card>
      </CardContent>
    </AnimatedCard>
  )

  return (
    <Box sx={{ width: '100%', bgcolor: 'background.paper', borderRadius: 2, overflow: 'hidden', boxShadow: 3 }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={value}
          onChange={handleChange}
          aria-label='campaign details tabs'
          variant='fullWidth'
          sx={{
            '& .MuiTab-root': {
              minHeight: 72,
              fontWeight: theme.typography.fontWeightMedium
            }
          }}
        >
          {tabConfig.map((tab, index) => (
            <Tab
              key={index}
              icon={tab.icon}
              label={tab.label}
              sx={{
                '&.Mui-selected': {
                  color: theme.palette.primary.main
                }
              }}
            />
          ))}
        </Tabs>
      </Box>
      <TabPanel value={value} index={0}>
        {renderIdealCustomerProfile()}
      </TabPanel>
      <TabPanel value={value} index={1}>
        {renderSetOffer()}
      </TabPanel>
      <TabPanel value={value} index={2}>
        {renderSettings()}
      </TabPanel>
      <TabPanel value={value} index={3}>
        {renderApproach()}
      </TabPanel>
    </Box>
  )
}

export default CampaignDetails
