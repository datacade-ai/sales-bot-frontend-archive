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
  CircularProgress,
  Button,
  Divider
} from '@mui/material'
import { styled } from '@mui/material/styles'
import { forwardRef } from 'react'
import { motion } from 'framer-motion'
import {
  Rocket,
  Settings,
  Users,
  Briefcase,
  TrendingUp,
  Megaphone,
  UserCheck,
  MessageCircle,
  AlertCircle,
  Clock
} from 'lucide-react'
import {
  getCampaignParentStats,
  CampaignParentStatsResponse,
  getCampaignById,
  CampaignV2
} from 'src/services/campaignV2/campaignV2.service'
import { CardProps } from '@mui/material'
import CampaignLeadGrid from '../../components/CampaignLeadGrid'

import EmailIcon from '@mui/icons-material/Email'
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

// Add these imports at the top
import dynamic from 'next/dynamic'
const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false })
import { ApexOptions } from 'apexcharts'
import { format } from 'date-fns'

// Add this new component for Coming Soon presentation
const ComingSoonTab = () => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '300px',
      bgcolor: 'white',
      borderRadius: 1,
      p: 4
    }}
  >
    <Typography variant='h5' sx={{ mb: 2, color: 'primary.main' }}>
      Coming Soon
    </Typography>
    <Typography variant='body1' color='text.secondary'>
      This feature is under development
    </Typography>
  </Box>
)

// Add these styled components
const StatBox = styled(Card)({
  borderRadius: '16px',
  boxShadow: '0px 0px 20px 2px rgba(0, 0, 0, 0.1)',
  backgroundColor: '#FFFFFF',
  color: '#000000',
  padding: '20px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: '0 6px 12px rgba(0, 0, 0, 0.15)'
  }
})

const IconWrapper = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: 'rgba(153, 90, 232, 0.1)',
  borderRadius: '12px',
  width: '48px',
  height: '48px',
  marginBottom: '16px'
})

// Replace the existing Box with this BentoGrid styled component
const BentoGrid = styled(Box)({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, 1fr)',
  gridTemplateRows: 'repeat(2, 1fr)',
  gap: '24px'
})

// Add this helper function before the component
interface PainPointFeaturePair {
  painPoint: string
  keyFeature: string
}

const createPainPointFeaturePairs = (painPoints: string[], keyFeatures: string[]): PainPointFeaturePair[] => {
  return painPoints.map((painPoint, index) => ({
    painPoint,
    keyFeature: keyFeatures[index] || 'N/A'
  }))
}

// Add this helper function near the top of the file with other helper functions
const convertTo12Hour = (time24: string) => {
  const [hours, minutes] = time24.split(':')
  const hour = parseInt(hours, 10)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 || 12
  return `${hour12}:${minutes} ${ampm}`
}

// Add this mapping before the CampaignDetails component
const dayNumberToName: { [key: number]: string } = {
  0: 'Sunday',
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday'
}

const CampaignDetails: React.FC = () => {
  const theme = useTheme()
  const [value, setValue] = useState(0)
  const [campaign, setCampaign] = useState<CampaignV2 | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const { id, parentId } = router.query
  const [campaignStats, setCampaignStats] = useState<CampaignParentStatsResponse | null>(null)

  useEffect(() => {
    const fetchCampaign = async () => {
      if (id) {
        try {
          const campaign = await getCampaignById(Number(id))
          console.log('campaign', campaign)
          setCampaign(campaign)
        } catch (error) {
          console.error('Error fetching campaign:', error)
        } finally {
          setLoading(false)
        }
      }
    }

    fetchCampaign()
  }, [id])

  useEffect(() => {
    const fetchCampaignStats = async () => {
      if (parentId) {
        try {
          const stats = await getCampaignParentStats(Number(parentId))
          setCampaignStats(stats)
        } catch (error) {
          console.error('Error fetching campaign stats:', error)
        }
      }
    }

    fetchCampaignStats()
  }, [parentId])

  const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }

  const tabConfig = [
    { label: 'Campaign Output', icon: <Users size={20} /> },
    { label: 'ICP Overview', icon: <Briefcase size={20} /> },
    { label: 'Offer and Settings', icon: <Settings size={20} /> },
    { label: 'Advanced Analytics', icon: <TrendingUp size={20} /> }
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
      sx={{ mb: 3, bgcolor: theme.palette.primary.white, boxShadow: 'none !important' }}
    >
      <CardContent sx={{ boxShadow: 'none' }}>
        <Box sx={{ mt: 4 }}>
          <Typography variant='h6' color='primary.black' gutterBottom>
            Campaign Leads
          </Typography>
          <CampaignLeadGrid parentId={Number(parentId)} />
        </Box>
      </CardContent>
    </AnimatedCard>
  )

  const renderICPOverview = () => (
    <AnimatedCard
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      sx={{ mb: 3, bgcolor: theme.palette.primary.white, boxShadow: 'none !important' }}
    >
      <CardContent>
        <Typography variant='h6' color='primary.black' gutterBottom>
          ICP Overview
        </Typography>
        <Box sx={{ display: 'flex', gap: 5 }}>
          <Typography variant='body2' color='primary.black'>
            Company Product Type:
          </Typography>
          <Chip
            label={campaign.productService.toUpperCase()}
            sx={{ bgcolor: theme.palette.primary.lightPink, color: theme.palette.primary.main, fontWeight: 600 }}
          />
        </Box>
        <Box sx={{ display: 'flex', gap: 5, mt: 2 }}>
          <Typography variant='body2' color='primary.black'>
            Company Size:
          </Typography>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Chip
              label={campaign.numEmployeesRange.minimum}
              sx={{
                bgcolor: theme.palette.primary.lightPink,
                color: theme.palette.primary.main,
                fontWeight: 600
              }}
            />
            <span>-</span>
            <Chip
              label={campaign.numEmployeesRange.maximum}
              sx={{
                bgcolor: theme.palette.primary.lightPink,
                color: theme.palette.primary.main,
                fontWeight: 600
              }}
            />
          </div>
        </Box>
        <Divider sx={{ my: 2 }} />
        <Box sx={{ display: 'flex', gap: 5, alignItems: 'center' }}>
          <Typography variant='body2' color='primary.black'>
            Keywords and Industries:
          </Typography>
          {campaign.keywords.map((keyword: string, index: number) => (
            <Chip
              key={index}
              label={keyword}
              sx={{ bgcolor: theme.palette.primary.lightPink, color: theme.palette.primary.main }}
            />
          ))}
        </Box>
        <Divider sx={{ my: 2 }} />
        <Box sx={{ display: 'flex', gap: 5, alignItems: 'center' }}>
          <Typography variant='body2' color='primary.black'>
            Locations:
          </Typography>
          {campaign.locations.map((location: string, index: number) => (
            <Chip
              key={index}
              label={location}
              sx={{ bgcolor: theme.palette.primary.lightPink, color: theme.palette.primary.main }}
            />
          ))}
        </Box>
        <Divider sx={{ my: 2 }} />
        <Box>
          <Typography variant='h6' color='primary.black' fontWeight={600}>
            Personas
          </Typography>
          {campaign.personas?.map((persona: any, index: number) => (
            <Box key={index} my={2}>
              <div style={{ color: theme.palette.primary.black }}>
                Name:{' '}
                <Chip
                  key={index}
                  label={persona.name}
                  sx={{ bgcolor: theme.palette.primary.lightPink, color: theme.palette.primary.main }}
                />
              </div>
              <div style={{ color: theme.palette.primary.black, marginTop: 5 }}>
                Title:{' '}
                {persona.jobTitles.map((title: string, index: number) => (
                  <Chip
                    key={index}
                    label={title}
                    sx={{ bgcolor: theme.palette.primary.lightPink, color: theme.palette.primary.main, mr: 1 }}
                  />
                ))}
              </div>
              <div style={{ color: theme.palette.primary.black, marginTop: 5 }}>
                Seniority:{' '}
                {persona.seniority.map((seniority: string, index: number) => (
                  <Chip
                    key={index}
                    label={seniority}
                    sx={{ bgcolor: theme.palette.primary.lightPink, color: theme.palette.primary.main, mr: 1 }}
                  />
                ))}
              </div>
              <Divider sx={{ my: 2 }} />
            </Box>
          ))}
        </Box>
        <Box sx={{ display: 'flex', gap: 5, alignItems: 'center', mt: 2 }}>
          <Typography variant='body2' color='primary.black'>
            Days of the Week:
          </Typography>
          {campaign.dayOfWeek.map((day: number, index: number) => (
            <Chip
              key={index}
              label={dayNumberToName[day]}
              sx={{ bgcolor: theme.palette.primary.lightPink, color: theme.palette.primary.main }}
            />
          ))}
        </Box>
        <Box sx={{ display: 'flex', gap: 5, alignItems: 'center', mt: 2 }}>
          <Typography variant='body2' color='primary.black'>
            Time of Day:
          </Typography>
          <Typography variant='body2' color='primary.black'>
            {convertTo12Hour(campaign.allowSendingFrom)} - {convertTo12Hour(campaign.allowSendingTo)}
          </Typography>
        </Box>
      </CardContent>
    </AnimatedCard>
  )

  const renderOfferAndSettings = () => {
    return (
      <AnimatedCard
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        sx={{ mb: 3, bgcolor: theme.palette.primary.white, boxShadow: 'none !important' }}
      >
        <CardContent>
          <Typography variant='h6' color='primary.black' gutterBottom>
            Offer and Settings
          </Typography>
          <Box sx={{ display: 'flex', gap: 5, alignItems: 'center' }}>
            <Typography variant='body2' color='primary.black'>
              Name of your Product/Service:
            </Typography>
            <Chip
              label={campaign.productServiceName.toUpperCase()}
              sx={{ bgcolor: theme.palette.primary.lightPink, color: theme.palette.primary.main, fontWeight: 600 }}
            />
          </Box>
          <Box sx={{ display: 'flex', gap: 5, alignItems: 'center', mt: 2 }}>
            <Typography variant='body2' color='primary.black'>
              Offer Description:
            </Typography>
            <Chip
              label={campaign.productServiceDescription}
              sx={{ bgcolor: theme.palette.primary.lightPink, color: theme.palette.primary.main, fontWeight: 600 }}
            />
          </Box>
          <Divider sx={{ my: 2 }} />
          <Box sx={{ display: 'flex', gap: 5, alignItems: 'center', mt: 2 }}>
            <Typography variant='body2' color='primary.black'>
              Proof Points:
            </Typography>
            {campaign.proofPoints.map((proofPoint: string, index: number) => (
              <Chip
                key={index}
                label={proofPoint}
                sx={{ bgcolor: theme.palette.primary.lightPink, color: theme.palette.primary.main, fontWeight: 600 }}
              />
            ))}
          </Box>

          <Divider sx={{ my: 2 }} />
          <Typography variant='h6' color='primary.black' gutterBottom>
            Pain Points & Solutions by Persona
          </Typography>
          {campaign.personas?.map((persona: any, index: number) => (
            <Box key={index} sx={{ mb: 3 }}>
              <Typography variant='subtitle1' color='primary.black' sx={{ mb: 1 }}>
                Persona: {persona.name}
              </Typography>
              {createPainPointFeaturePairs(persona.painPoints, persona.keyFeatures || []).map((pair, pairIndex) => (
                <Box key={pairIndex} sx={{ mt: 1, ml: 2 }}>
                  <Chip
                    label={`Q: ${pair.painPoint}`}
                    sx={{
                      bgcolor: theme.palette.primary.lightPink,
                      color: theme.palette.primary.main,
                      mb: 0.5,
                      maxWidth: '100%'
                    }}
                  />
                  <Chip
                    label={`A: ${pair.keyFeature}`}
                    sx={{
                      bgcolor: '#E8F5E9',
                      color: '#2E7D32',
                      ml: 2,
                      maxWidth: '100%'
                    }}
                  />
                </Box>
              ))}
              {index < (campaign.personas?.length || 0) - 1 && <Divider sx={{ my: 2 }} />}
            </Box>
          ))}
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

  const chartOptions: ApexOptions = {
    chart: {
      type: 'area',
      toolbar: {
        show: false
      },
      zoom: {
        enabled: false
      },
      background: '#FFFFFF',
      fontFamily: 'Inter, sans-serif'
    },
    stroke: {
      curve: 'smooth',
      width: 2
    },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.4,
        opacityTo: 0.1,
        stops: [0, 100]
      }
    },
    grid: {
      borderColor: '#ECEEF1',
      strokeDashArray: 5,
      xaxis: {
        lines: {
          show: true
        }
      },
      yaxis: {
        lines: {
          show: true
        }
      },
      padding: {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0
      }
    },
    colors: ['#FFB547', '#00CFE8', '#36B37E'],
    xaxis: {
      categories: campaignStats?.dailyStats.map(stat => format(new Date(stat.date), 'EEE')) || [],
      labels: {
        style: {
          colors: '#637381',
          fontSize: '12px',
          fontFamily: 'Inter, sans-serif'
        }
      },
      axisBorder: {
        show: false
      },
      axisTicks: {
        show: false
      }
    },
    yaxis: {
      min: 0,
      tickAmount: 5,
      labels: {
        style: {
          colors: '#637381',
          fontSize: '12px',
          fontFamily: 'Inter, sans-serif'
        },
        formatter: (value: number) => value.toFixed(0)
      }
    },
    legend: {
      show: true,
      position: 'top',
      horizontalAlign: 'right',
      floating: true,
      offsetY: -25,
      markers: {
        width: 8,
        height: 8,
        radius: 12
      },
      fontFamily: 'Inter, sans-serif',
      fontSize: '12px',
      itemMargin: {
        horizontal: 10
      }
    },
    tooltip: {
      shared: true,
      intersect: false,
      y: {
        formatter: function (y: number) {
          return y.toFixed(0)
        }
      },
      style: {
        fontSize: '12px',
        fontFamily: 'Inter, sans-serif'
      }
    },
    markers: {
      size: 0,
      strokeWidth: 0,
      hover: {
        size: 0
      }
    },
    dataLabels: {
      enabled: false
    }
  }

  const chartSeries = [
    {
      name: 'Leads Contacted',
      data: campaignStats?.dailyStats.map(stat => stat.uniqueLeadsContacted) || []
    },
    {
      name: 'Replies',
      data: campaignStats?.dailyStats.map(stat => stat.uniqueReplies) || []
    },
    {
      name: 'Positive Replies',
      data: campaignStats?.dailyStats.map(stat => stat.uniquePositiveReplies) || []
    }
  ]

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
          Campaign Details - {campaign.name}
        </Typography>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button
            variant='contained'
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
            // onClick={() => router.push(`/campaignV2/campaignDetails/${campaign.id}/editCampaign`)}
            onClick={() =>
              router.push({
                pathname: '/campaignV2/edit',
                query: { id: campaign.id }
              })
            }
          >
            Edit Campaign
          </Button>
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
      </div>
      {/* <div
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
              {campaignStats?.totals.uniqueLeadsContacted || 0}
            </Typography>
          </Box>
        </div>

        <div>
          <Typography color='#475467' fontWeight={500} variant='body2' sx={{ mb: 1 }}>
            Total Replies
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='h4' color='primary.black' fontWeight='600'>
              {campaignStats?.totals.uniqueReplies || 0}
            </Typography>
          </Box>
        </div>

        <div>
          <Typography color='#475467' fontWeight={500} variant='body2' sx={{ mb: 1 }}>
            Positive Replies
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='h4' color='primary.black' fontWeight='600'>
              {campaignStats?.totals.uniquePositiveReplies || 0}
            </Typography>
          </Box>
        </div>

        <div>
          <Typography color='#475467' fontWeight={500} variant='body2' sx={{ mb: 1 }}>
            Bounce Rate
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='h4' color='primary.black' fontWeight='600'>
              {campaignStats?.totals.uniqueBounced || 0}
            </Typography>
          </Box>
        </div>
      </div> */}

      {/* <Box sx={{ p: 3, mb: 3, backgroundColor: 'white' }}>
        <Card
          sx={{
            boxShadow: 'none',
            border: 'none',
            overflow: 'hidden'
          }}
        >
          <CardContent sx={{ backgroundColor: theme.palette.primary.white }}>
            <Box sx={{ height: '400px', p: 2 }}>
              <ReactApexChart options={chartOptions} series={chartSeries} type='area' height='100%' />
            </Box>
          </CardContent>
        </Card>
      </Box> */}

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
              width: '100%',
              borderRadius: '8px',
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

      {/* Tab Panels */}
      <TabPanel value={value} index={0}>
        {renderIdealCustomerProfile()}
      </TabPanel>
      <TabPanel value={value} index={1}>
        {renderICPOverview()}
      </TabPanel>
      <TabPanel value={value} index={2}>
        {renderOfferAndSettings()}
      </TabPanel>
      <TabPanel value={value} index={3}>
        <AnimatedCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          sx={{ mb: 3, bgcolor: theme.palette.primary.white, boxShadow: 'none !important' }}
        >
          <Card
            sx={{
              boxShadow: 'none',
              border: 'none',
              overflow: 'hidden'
            }}
          >
            <CardContent sx={{ backgroundColor: theme.palette.primary.white }}>
              <Box sx={{ height: '400px', p: 2 }}>
                <ReactApexChart options={chartOptions} series={chartSeries} type='area' height='100%' />
              </Box>
            </CardContent>
          </Card>
          <BentoGrid>
            {[
              {
                icon: Megaphone,
                label: 'Emails Sent',
                value: campaignStats?.totals.totalEmailsSent,
                color: 'red',
                bgColor: '#fde8ec',
                gridArea: '1 / 1 / 3 / 2'
              },
              {
                icon: Users,
                label: 'Unique Leads Contacted',
                value: campaignStats?.totals.uniqueLeadsContacted,
                color: '#d2b478',
                bgColor: '#fef9da',
                gridArea: '1 / 2 / 2 / 3'
              },
              {
                icon: UserCheck,
                label: 'Unique Replies',
                value: campaignStats?.totals.uniqueReplies,
                color: '#4388c3',
                bgColor: '#dbecfc',
                gridArea: '2 / 2 / 3 / 3'
              },
              {
                icon: MessageCircle,
                label: 'Unique Positive Replies',
                value: campaignStats?.totals.uniquePositiveReplies,
                color: '#51a24f',
                bgColor: '#e4f5e3',
                gridArea: '1 / 3 / 2 / 4'
              },
              {
                icon: AlertCircle,
                label: 'Unique Bounced',
                value: campaignStats?.totals.uniqueBounced,
                color: '#ff6b6b',
                bgColor: '#fde8ec',
                gridArea: '2 / 3 / 3 / 4'
              },
              {
                icon: Clock,
                label: 'Out of Office',
                value: campaignStats?.totals.totalOOOMessages,
                color: '#845EC2',
                bgColor: '#fef9da',
                gridArea: '1 / 4 / 3 / 5'
              }
            ].map((stat, index) => (
              <StatBox key={index} sx={{ gridArea: stat.gridArea, mt: 2 }}>
                <IconWrapper sx={{ backgroundColor: stat.bgColor }}>
                  <stat.icon size={24} color={stat.color} />
                </IconWrapper>
                <Typography color='#475467' variant='body2' sx={{ mb: 1 }}>
                  {stat.label}
                </Typography>
                <Typography variant='h4' color='primary.black' fontWeight='600'>
                  {stat.value || 0}
                </Typography>
              </StatBox>
            ))}
          </BentoGrid>
          {/* <Card
          sx={{
            boxShadow: 'none',
            border: 'none',
            overflow: 'hidden'
          }}
        >
          <CardContent sx={{ backgroundColor: theme.palette.primary.white }}>
            <Box sx={{ height: '400px', p: 2 }}>
              <ReactApexChart options={chartOptions} series={chartSeries} type='area' height='100%' />
            </Box>
          </CardContent>
        </Card> */}
          {/* <ComingSoonTab /> */}
        </AnimatedCard>
      </TabPanel>
    </Box>
  )
}

export default CampaignDetails
