import React, { useState } from 'react'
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
  Avatar
} from '@mui/material'
import { motion, AnimatePresence } from 'framer-motion'
import { Rocket, Flag, Settings, CheckCircle, Users, Briefcase, TrendingUp } from 'lucide-react'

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

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }

  const tabConfig = [
    { label: 'Ideal Customer Profile', icon: <Users size={20} /> },
    { label: 'Set Offer', icon: <Briefcase size={20} /> },
    { label: 'Settings', icon: <Settings size={20} /> },
    { label: 'Approach', icon: <TrendingUp size={20} /> }
  ]

  const AnimatedCard = motion(Card)

  // Static campaign data
  const campaignData: CampaignData = {
    companyType: 'B2B SaaS',
    customerDescriptions: ['Technology', 'Enterprise', 'Startups'],
    personas: [
      {
        title: 'Marketing Director',
        jobFunction: ['Digital Marketing', 'Brand Management'],
        seniority: ['Senior', 'Director']
      },
      {
        title: 'Persona title to be placed here',
        jobFunction: ['Infrastructure', 'Cloud Computing'],
        seniority: ['Manager', 'Senior']
      }
    ],
    productName: 'CloudBoost Pro',
    productDescription: 'An AI-powered cloud optimization solution for enterprise businesses.',
    keyFeatures: [
      { feature: 'Automated resource allocation', persona: 'IT Manager' },
      { feature: 'Real-time cost optimization', persona: 'Marketing Director' },
      { feature: 'Advanced analytics dashboard', persona: 'Both' }
    ],
    painPoints: [
      { point: 'High cloud infrastructure costs', persona: 'IT Manager' },
      { point: 'Lack of performance insights', persona: 'Marketing Director' }
    ],
    proofPoints: [
      { proof: '30% average cost reduction', persona: 'IT Manager' },
      { proof: '50% faster deployment cycles', persona: 'Both' }
    ],
    selectedDays: ['Monday', 'Wednesday', 'Friday'],
    selectedTimeRanges: ['9am-12pm', '2pm-5pm'],
    followUps: [3, 7],
    approach: 'Personalized',
    sampleEmail: `Dear {FirstName},

I hope this email finds you well. I recently came across {CompanyName} and was impressed by your innovative approach to {IndustryTrend}.

At CloudBoost, we've developed a solution that has helped companies like yours achieve significant cost savings and performance improvements in their cloud infrastructure.

Would you be open to a brief call this week to discuss how CloudBoost Pro could potentially benefit {CompanyName}?

Best regards,
{YourName}`
  }

  const renderIdealCustomerProfile = () => (
    <AnimatedCard
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      sx={{ mb: 3 }}
    >
      <CardContent>
        <Typography variant='h6' gutterBottom>
          Target Companies
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant='subtitle1'>Company Type:</Typography>
            <Chip label={campaignData.companyType} color='primary' />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant='subtitle1'>Industry:</Typography>
            {campaignData.customerDescriptions.map((desc, index) => (
              <Chip key={index} label={desc} sx={{ m: 0.5 }} />
            ))}
          </Grid>
        </Grid>
        <Typography variant='h6' gutterBottom sx={{ mt: 3 }}>
          Personas
        </Typography>
        {campaignData.personas.map((persona, index) => (
          <Box key={index} sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
            <Avatar sx={{ bgcolor: theme.palette.primary.main, mr: 2 }}>{persona.title.charAt(0)}</Avatar>
            <Box>
              <Typography variant='subtitle1'>{persona.title}</Typography>
              <Typography variant='body2'>Job Functions: {persona.jobFunction.join(', ')}</Typography>
              <Typography variant='body2'>Seniority: {persona.seniority.join(', ')}</Typography>
            </Box>
          </Box>
        ))}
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
        <Typography variant='h6' gutterBottom>
          Product Details
        </Typography>
        <Typography variant='h5' color='primary'>
          {campaignData.productName}
        </Typography>
        <Typography variant='body1' paragraph>
          {campaignData.productDescription}
        </Typography>

        <Typography variant='h6' gutterBottom sx={{ mt: 3 }}>
          Key Features
        </Typography>
        <List>
          {campaignData.keyFeatures.map((feature, index) => (
            <ListItem key={index}>
              <ListItemIcon>
                <CheckCircle color={theme.palette.success.main} size={20} />
              </ListItemIcon>
              <ListItemText primary={feature.feature} secondary={`For ${feature.persona}`} />
            </ListItem>
          ))}
        </List>

        <Typography variant='h6' gutterBottom sx={{ mt: 3 }}>
          Pain Points
        </Typography>
        <List>
          {campaignData.painPoints.map((point, index) => (
            <ListItem key={index}>
              <ListItemIcon>
                <Flag color={theme.palette.error.main} size={20} />
              </ListItemIcon>
              <ListItemText primary={point.point} secondary={`Experienced by ${point.persona}`} />
            </ListItem>
          ))}
        </List>

        <Typography variant='h6' gutterBottom sx={{ mt: 3 }}>
          Proof Points
        </Typography>
        <List>
          {campaignData.proofPoints.map((proof, index) => (
            <ListItem key={index}>
              <ListItemIcon>
                <Rocket color={theme.palette.info.main} size={20} />
              </ListItemIcon>
              <ListItemText primary={proof.proof} secondary={`Relevant for ${proof.persona}`} />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </AnimatedCard>
  )

  const renderSettings = () => (
    <AnimatedCard
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      sx={{ mb: 3 }}
    >
      <CardContent>
        <Typography variant='h6' gutterBottom>
          Campaign Schedule
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant='subtitle1'>Days:</Typography>
            {campaignData.selectedDays.map((day, index) => (
              <Chip key={index} label={day} sx={{ m: 0.5 }} color='primary' variant='outlined' />
            ))}
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant='subtitle1'>Time Ranges:</Typography>
            {campaignData.selectedTimeRanges.map((range, index) => (
              <Chip key={index} label={range} sx={{ m: 0.5 }} color='secondary' variant='outlined' />
            ))}
          </Grid>
        </Grid>

        <Typography variant='h6' gutterBottom sx={{ mt: 3 }}>
          Follow-up Schedule
        </Typography>
        <List>
          {campaignData.followUps.map((days, index) => (
            <ListItem key={index}>
              <ListItemIcon>
                <Flag color={theme.palette.warning.main} size={20} />
              </ListItemIcon>
              <ListItemText primary={`Follow-up ${index + 1}`} secondary={`After ${days} days`} />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </AnimatedCard>
  )

  const renderApproach = () => (
    <AnimatedCard
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      sx={{ mb: 3 }}
    >
      <CardContent>
        <Typography variant='h6' gutterBottom>
          Email Approach
        </Typography>
        <Chip label={campaignData.approach} color='primary' sx={{ mb: 2 }} />

        <Typography variant='h6' gutterBottom sx={{ mt: 3 }}>
          Sample Email
        </Typography>
        <Card variant='outlined' sx={{ bgcolor: theme.palette.grey[50], p: 2 }}>
          <Typography variant='body2' sx={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
            {campaignData.sampleEmail}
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
      <AnimatePresence mode='wait'>
        <motion.div
          key={value}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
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
        </motion.div>
      </AnimatePresence>
    </Box>
  )
}

export default CampaignDetails
