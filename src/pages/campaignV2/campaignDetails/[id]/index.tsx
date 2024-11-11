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
  CircularProgress,
  Button,
  TextField,
  InputAdornment,
  IconButton
} from '@mui/material'
import { forwardRef } from 'react'
import { motion, AnimatePresence, MotionProps } from 'framer-motion'
import { Rocket, Flag, Settings, CheckCircle, Users, Briefcase, TrendingUp, Search, Edit2 } from 'lucide-react'
import { getCampaignsV2, CampaignV2 } from 'src/services/campaignV2/campaignV2.service'
import { CardProps } from '@mui/material'

import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import HorizontalRuleIcon from '@mui/icons-material/HorizontalRule'
import EmailIcon from '@mui/icons-material/Email'
import MultiStepCampaignForm from '../../create/components/multiStepCampaignForm'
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
  console.log('campaign', campaign)
  const renderIdealCustomerProfile = () => (
    <AnimatedCard
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      sx={{ mb: 3, bgcolor: theme.palette.primary.white, boxShadow: 'none !important' }}
    >
      <CardContent sx={{ boxShadow: 'none' }}>
        <Typography variant='h6' color='primary.black' sx={{ mb: 3 }}>
          Target Companies
        </Typography>

        {/* Search Bar */}
        <Box sx={{ mb: 3 }}>
          <TextField
            fullWidth
            placeholder='Search'
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <Search size={20} />
                </InputAdornment>
              )
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px'
              }
            }}
          />
        </Box>

        {/* Table Header */}
        <Grid container sx={{ mb: 2, px: 2 }}>
          <Grid item xs={2}>
            <Typography variant='subtitle2' color='text.secondary'>
              Company Name
            </Typography>
          </Grid>
          <Grid item xs={1}>
            <Typography variant='subtitle2' color='text.secondary'>
              Leads
            </Typography>
          </Grid>
          <Grid item xs={3}>
            <Typography variant='subtitle2' color='text.secondary'>
              Description
            </Typography>
          </Grid>
          <Grid item xs={3}>
            <Typography variant='subtitle2' color='text.secondary'>
              Category
            </Typography>
          </Grid>
          <Grid item xs={2}>
            <Typography variant='subtitle2' color='text.secondary'>
              Job Titles Contacted
            </Typography>
          </Grid>
          <Grid item xs={1}></Grid>
        </Grid>

        {/* Table Content */}
        {[
          {
            name: 'Spotify',
            icon: '/images/companies/spotify.png',
            leads: '1,234',
            description: 'Global music streaming platform and audio content provider',
            category: ['Technology', 'Entertainment'],
            jobTitles: 'Marketing Director, Growth Manager'
          },
          {
            name: 'Adobe',
            icon: '/images/companies/adobe.png',
            leads: '892',
            description: 'Creative software and digital experience solutions',
            category: ['Software', 'Enterprise'],
            jobTitles: 'Product Manager, Solutions Architect'
          },
          {
            name: 'Salesforce',
            icon: '/images/companies/salesforce.png',
            leads: '2,156',
            description: 'Cloud-based CRM and enterprise software solutions',
            category: ['SaaS', 'Enterprise'],
            jobTitles: 'Sales Director, Account Executive'
          },
          {
            name: 'Tesla',
            icon: '/images/companies/tesla.png',
            leads: '567',
            description: 'Electric vehicles and clean energy technology',
            category: ['Automotive', 'Technology'],
            jobTitles: 'Engineering Lead, Operations Manager'
          },
          {
            name: 'Stripe',
            icon: '/images/companies/stripe.png',
            leads: '789',
            description: 'Online payment processing and financial services',
            category: ['Fintech', 'Technology'],
            jobTitles: 'Technical Lead, Integration Specialist'
          }
        ].map((company, index) => (
          <Grid
            container
            key={index}
            alignItems='center'
            sx={{
              py: 2,
              px: 2,
              '&:hover': {
                bgcolor: 'grey.50'
              },
              borderBottom: '1px solid',
              borderColor: 'grey.100'
            }}
          >
            <Grid item xs={2} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Avatar src={company.icon} sx={{ width: 24, height: 24 }} />
              <Typography>{company.name}</Typography>
            </Grid>
            <Grid item xs={1}>
              <Typography>{company.leads}</Typography>
            </Grid>
            <Grid item xs={3}>
              <Typography color='text.secondary'>{company.description}</Typography>
            </Grid>
            <Grid item xs={3}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                {company.category.map((cat, idx) => (
                  <Chip
                    key={idx}
                    label={cat}
                    size='small'
                    sx={{
                      bgcolor: idx === 0 ? 'primary.lighter' : 'secondary.lighter',
                      color: idx === 0 ? 'primary.main' : 'secondary.main'
                    }}
                  />
                ))}
              </Box>
            </Grid>
            <Grid item xs={2}>
              <Typography>{company.jobTitles}</Typography>
            </Grid>
            <Grid item xs={1} sx={{ textAlign: 'right' }}>
              <IconButton>
                <Edit2 size={16} />
              </IconButton>
            </Grid>
          </Grid>
        ))}
        {campaign.proofPoints?.length > 0 && (
          <>
            <Typography variant='h6' color='primary.black' gutterBottom sx={{ mt: 3 }}>
              Proof Points
            </Typography>
            {campaign.proofPoints.map((proofPoint, index) => (
              <Typography key={index} sx={{ border: '1px solid #EEEEEE', borderRadius: 1, p: 2, fontSize: 14, mt: 1 }}>
                <span style={{ fontWeight: 600 }}>PROOF POINT {index + 1}:</span> {proofPoint}
              </Typography>
            ))}
          </>
        )}
        {campaign.painPoints?.length > 0 && (
          <>
            <Typography variant='h6' color='primary.black' gutterBottom sx={{ mt: 3 }}>
              Pain Points
            </Typography>
            {campaign.painPoints.map((painPoint, index) => (
              <Typography key={index} sx={{ border: '1px solid #EEEEEE', borderRadius: 1, p: 2, fontSize: 14, mt: 1 }}>
                <span style={{ fontWeight: 600 }}>PAIN POINT {index + 1}:</span> {painPoint}
              </Typography>
            ))}
          </>
        )}
      </CardContent>
    </AnimatedCard>
  )

  const renderSetOffer = () => (
    <AnimatedCard
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      sx={{ mb: 3, bgcolor: theme.palette.primary.white, boxShadow: 'none !important' }}
    >
      <CardContent>
        <Typography variant='h4' color='primary'>
          {campaign.productServiceName || 'N/A'}
        </Typography>
        <Typography variant='body1' paragraph>
          {campaign.productServiceDescription || 'No description available'}
        </Typography>

        <Typography variant='h6' gutterBottom sx={{ mt: 3 }}>
          Key Features
        </Typography>
        <List>
          {campaign.keyFeatures?.length > 0 ? (
            campaign.keyFeatures.map((feature, index) => (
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
          {campaign.painPoints?.length > 0 ? (
            campaign.painPoints.map((point, index) => (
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
          {campaign.proofPoints?.length > 0 ? (
            campaign.proofPoints.map((proof, index) => (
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
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

    return (
      <AnimatedCard
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        sx={{ mb: 3, bgcolor: theme.palette.primary.white, boxShadow: 'none !important' }}
      >
        <CardContent>
          <Typography variant='h6' sx={{ mb: 4 }}>
            Campaign Schedule
          </Typography>

          {/* Days Selection */}
          <Box sx={{ display: 'flex', gap: 2, mb: 4, flexWrap: 'wrap' }}>
            {days.map((day, index) => (
              <Button
                key={day}
                variant='outlined'
                disabled
                sx={{
                  borderRadius: '100px',
                  borderColor: campaign.dayOfWeek?.includes(index + 1) ? 'primary.main' : 'grey.300',
                  color: campaign.dayOfWeek?.includes(index + 1) ? 'primary.main' : 'grey.500',
                  bgcolor: campaign.dayOfWeek?.includes(index + 1) ? 'primary.lighter' : 'transparent',
                  px: 3,
                  '&.Mui-disabled': {
                    borderColor: campaign.dayOfWeek?.includes(index + 1) ? 'primary.main' : 'grey.300',
                    color: campaign.dayOfWeek?.includes(index + 1) ? 'primary.main' : 'grey.500',
                    bgcolor: campaign.dayOfWeek?.includes(index + 1) ? 'primary.lighter' : 'transparent'
                  }
                }}
                startIcon={campaign.dayOfWeek?.includes(index + 1) ? <CheckCircle size={16} /> : null}
              >
                {day}
              </Button>
            ))}
          </Box>

          {/* Time Range Selection */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 6 }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
                Select a Start Time
              </Typography>
              <TextField
                fullWidth
                value={campaign.allowSendingFrom || ''}
                disabled
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px'
                  }
                }}
              />
            </Box>

            <Typography sx={{ pt: 3 }}>to</Typography>

            <Box sx={{ flex: 1 }}>
              <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
                Select an End Time
              </Typography>
              <TextField
                fullWidth
                value={campaign.allowSendingTo || ''}
                disabled
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px'
                  }
                }}
              />
            </Box>
          </Box>

          {/* Follow Up Schedule */}
          <Typography variant='h6' sx={{ mb: 4 }}>
            Follow Up Schedule
          </Typography>

          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 2,
              padding: '20px 30px',
              backgroundColor: theme.palette.primary.bodyBg,
              borderTopLeftRadius: 10,
              borderTopRightRadius: 10
            }}
          >
            {/* Initial Email */}
            <Typography
              variant='body2'
              sx={{
                color: theme.palette.primary.black,
                fontSize: 16,
                fontWeight: 600,
                pr: 2,
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                gap: 1
              }}
            >
              <EmailIcon /> Initial Email
            </Typography>

            {/* Show either follow-ups or "No follow ups" message */}
            {campaign.followups?.length <= 1 ? (
              <>
                <Box sx={{ display: 'flex', flexDirection: 'column-reverse', alignItems: 'center', pt: 4 }}>
                  <Typography variant='body2' sx={{ mr: 1, color: theme.palette.text.primary }}>
                    No follow ups
                  </Typography>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <HorizontalRuleIcon sx={{ color: theme.palette.primary.main }} />
                    <HorizontalRuleIcon sx={{ color: theme.palette.primary.main }} />
                    <HorizontalRuleIcon sx={{ color: theme.palette.primary.main }} />
                    <ArrowForwardIcon sx={{ color: theme.palette.primary.main }} />
                  </div>
                </Box>
              </>
            ) : (
              campaign.followups
                .filter(f => f.order > 1)
                .map((followup, index) => (
                  <React.Fragment key={followup.order}>
                    <Box sx={{ display: 'flex', flexDirection: 'column-reverse', alignItems: 'center', pt: 4 }}>
                      <Typography variant='body2' sx={{ mr: 1, color: theme.palette.text.primary }}>
                        Follow up in
                      </Typography>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <HorizontalRuleIcon sx={{ color: theme.palette.primary.main }} />
                        <HorizontalRuleIcon sx={{ color: theme.palette.primary.main }} />
                        <HorizontalRuleIcon sx={{ color: theme.palette.primary.main }} />
                        <ArrowForwardIcon sx={{ color: theme.palette.primary.main }} />
                      </div>
                    </Box>
                    <Box
                      sx={{
                        width: '80px',
                        height: '40px',
                        fontSize: 24,
                        fontWeight: 600,
                        backgroundColor: theme.palette.common.white,
                        color: theme.palette.primary.main,
                        border: `1px solid ${theme.palette.primary.main}`,
                        borderRadius: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      {followup.daysAfter}
                    </Box>
                    <Typography
                      variant='body2'
                      sx={{ color: theme.palette.primary.black, fontSize: 16, fontWeight: 600, pr: 2 }}
                    >
                      days
                    </Typography>
                  </React.Fragment>
                ))
            )}
          </Box>
        </CardContent>
      </AnimatedCard>
    )
  }

  const renderApproach = () => (
    <AnimatedCard
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      sx={{ mb: 3, bgcolor: theme.palette.primary.white }}
    >
      {/* <CardContent>
        <Typography variant='h4' color='primary' gutterBottom>
          Email Approach
        </Typography>
        <Chip label={campaign.approach || 'N/A'} color='primary' sx={{ mb: 2 }} />

        <Typography variant='h6' gutterBottom sx={{ mt: 3 }}>
          Purpose
        </Typography>
        <Card variant='outlined' sx={{ bgcolor: theme.palette.grey[50], p: 2 }}>
          <Typography variant='body2' sx={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
            {campaign.purpose || 'No purpose defined'}
          </Typography>
        </Card>
      </CardContent> */}
    </AnimatedCard>
  )

  return (
    <Box sx={{ boxShadow: 'none', width: '100%', bgcolor: theme.palette.primary.white, borderRadius: 2 }}>
      <div
        style={{
          // marginBottom: '25px',
          boxShadow: 'none',
          width: '100%',
          paddingTop: '25px',
          paddingBottom: '25px',
          borderBottom: '1px solid #EEEEEE',
          paddingLeft: '35px',
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '25px'
        }}
      >
        <Typography fontSize={30} color={theme.palette.primary.black} fontWeight={600} sx={{}}>
          {campaign.name}
        </Typography>
        <Button
          variant='contained'
          onClick={() => router.push(`/campaignV2`)}
          sx={{
            background: 'none',
            backgroundColor: theme.palette.primary.white,
            border: `1px solid ${theme.palette.primary.main}`,
            color: theme.palette.primary.black,
            borderRadius: 50,
            '&:hover': {
              color: theme.palette.primary.white,
              border: 'none'
            }
          }}
        >
          Back to Campaigns
        </Button>
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-evenly',
          gap: '24px',
          // padding: '24px',
          paddingBottom: '24px',
          borderBottom: '1px solid #EEEEEE'
        }}
      >
        <div>
          <Typography color='#475467' fontWeight={500} variant='body2' sx={{ mb: 1 }}>
            Leads Contacted
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='h4' color='primary.black' fontWeight='600'>
              8.8k
            </Typography>
            <Typography
              color='success.main'
              sx={{
                display: 'flex',
                alignItems: 'center',
                border: `1px solid ${theme.palette.success.main}`,
                borderRadius: 50,
                px: 2
              }}
            >
              <span style={{ fontSize: '24px' }}>↑</span> 7.4%
            </Typography>
          </Box>
        </div>

        <div>
          <Typography color='#475467' fontWeight={500} variant='body2' sx={{ mb: 1 }}>
            Leads Contacted
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='h4' color='primary.black' fontWeight='600'>
              10.2k
            </Typography>
            <Typography
              color='success.main'
              sx={{
                display: 'flex',
                alignItems: 'center',
                border: `1px solid ${theme.palette.success.main}`,
                borderRadius: 50,
                px: 2
              }}
            >
              <span style={{ fontSize: '24px' }}>↑</span> 7.2%
            </Typography>
          </Box>
        </div>

        <div>
          <Typography color='#475467' fontWeight={500} variant='body2' sx={{ mb: 1 }}>
            Bounce Rate
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='h4' color='primary.black' fontWeight='600'>
              46.2%
            </Typography>
            <Typography
              color='error.main'
              sx={{
                display: 'flex',
                alignItems: 'center',
                border: `1px solid ${theme.palette.error.main}`,
                borderRadius: 50,
                px: 2
              }}
            >
              <span style={{ fontSize: '24px' }}>↓</span> 0.2%
            </Typography>
          </Box>
        </div>

        <div>
          <Typography color='#475467' fontWeight={500} variant='body2' sx={{ mb: 1 }}>
            Conversation Time
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='h4' color='primary.black' fontWeight='600'>
              4m 24s
            </Typography>
            <Typography
              color='success.main'
              sx={{
                display: 'flex',
                alignItems: 'center',
                border: `1px solid ${theme.palette.success.main}`,
                borderRadius: 50,
                px: 2
              }}
            >
              <span style={{ fontSize: '24px' }}>↑</span> 10.8%
            </Typography>
          </Box>
        </div>
      </div>

      {/* <Button variant='contained' onClick={() => router.push(`/campaignV2/create?id=${campaign.id}`)}> */}
      <Button variant='contained' onClick={() => router.push(`/campaignV2/create?campID=${campaign.id}`)}>
        Edit Campaign
      </Button>
      {/* <Box sx={{ borderBottom: 1, borderColor: 'divider', boxShadow: 'none !important' }}> */}
      <Box sx={{ boxShadow: 'none !important', width: '100%' }}>
        <div>
          <Tabs
            value={value}
            onChange={handleChange}
            aria-label='campaign details tabs'
            variant='fullWidth'
            TabIndicatorProps={{
              sx: { display: 'none' }
            }}
            sx={{
              mt: 10,
              width: '100%',
              borderRadius: '8px',
              // padding: '4px',
              border: `1px solid #D0D5DD`,
              '& .MuiTabs-flexContainer': {
                justifyContent: 'space-between',
                borderRadius: '8px'
              }
            }}
          >
            {tabConfig.map((tab, index) => (
              <Tab
                key={index}
                icon={tab.icon}
                label={tab.label}
                sx={{
                  minHeight: '26px',
                  // borderRadius: '8px',
                  borderLeft: '1px solid #D0D5DD',
                  borderRight: '1px solid #D0D5DD',
                  color: '#344054',
                  '&.Mui-selected': {
                    color: theme.palette.primary.main,
                    bgcolor: theme.palette.primary.lightPink,
                    boxShadow: '0px 1px 3px rgba(16, 24, 40, 0.1), 0px 1px 2px rgba(16, 24, 40, 0.06)'
                  }
                }}
              />
            ))}
          </Tabs>
        </div>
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
      {/* <TabPanel value={value} index={3}>
        {renderApproach()}
      </TabPanel> */}
    </Box>
  )
}

export default CampaignDetails
