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
    { label: 'Campaign Leads', icon: <Users size={20} /> },
    ...(campaign && campaign.leadSource === 'Lead Database'
      ? [{ label: 'Campaign Overview', icon: <Briefcase size={20} /> }]
      : // ? [{ label: 'ICP Overview', icon: <Briefcase size={20} /> }]
        []),
    // { label: 'Offer and Settings', icon: <Settings size={20} /> },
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
        <Box
          sx={{
            // mt: 4,
            // backgroundColor: theme.palette.grey[100],
            // paddingTop: 2,
            // paddingBottom: 4,
            // paddingLeft: 4,
            // paddingRight: 4,
            borderRadius: 1
            // boxShadow: 'inset 0px 0px 5px 0px rgb(0 0 0 / 26%)'
          }}
        >
          {/* <Typography
            variant='h6'
            color='primary.black'
            gutterBottom
            ml={6}
            border={`1px solid ${theme.palette.grey[100]}`}
            display={'inline-block'}
            px={2}
            py={1}
            borderRadius={1}
          >
            Campaign Leads
          </Typography> */}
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
      <CardContent sx={{}}>
        <div style={{ backgroundColor: theme.palette.primary.white, padding: 10, borderRadius: 10, marginBottom: 10 }}>
          <Typography variant='h6' color='primary.black' gutterBottom textAlign={'center'}>
            ICP Overview
          </Typography>
          <Divider sx={{ my: 2, borderWidth: 1 }} />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Typography variant='body2' fontWeight={600} fontSize={16} color='primary.black'>
              Name of Product/Service:
            </Typography>
            <Chip
              label={campaign.productServiceName}
              sx={{
                bgcolor: theme.palette.primary.lightPink,
                color: theme.palette.primary.main,
                fontWeight: 600,
                whiteSpace: 'wrap'
              }}
            />
          </Box>
          <Divider sx={{ my: 2, borderWidth: 1 }} />
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 5, mt: 2 }}>
            <Typography variant='body2' fontWeight={600} fontSize={16} color='primary.black'>
              Description of Product/Service:
            </Typography>
            <Chip
              label={campaign.productServiceDescription}
              sx={{ bgcolor: theme.palette.primary.lightPink, color: theme.palette.primary.main, fontWeight: 600 }}
            />
          </Box>
          <Divider sx={{ my: 2, borderWidth: 1 }} />
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 5, mt: 2 }}>
            <Typography variant='body2' fontWeight={600} fontSize={16} color='primary.black' flexWrap={'wrap'}>
              Key Features:
            </Typography>
            {campaign.keyFeatures.length > 0 ? (
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {campaign.keyFeatures.map((keyFeature: string, index: number) => (
                  <Chip
                    key={index}
                    label={keyFeature}
                    sx={{
                      bgcolor: theme.palette.primary.lightPink,
                      color: theme.palette.primary.main,
                      fontWeight: 600
                    }}
                  />
                ))}
              </Box>
            ) : (
              <Typography variant='body2' color='primary.black'>
                No key features defined
              </Typography>
            )}
          </Box>
          <Divider sx={{ my: 2, borderWidth: 1 }} />
          <Box sx={{ display: 'flex', gap: 5, mt: 2, flexWrap: 'wrap' }}>
            <Typography
              variant='body2'
              fontWeight={600}
              fontSize={16}
              color='primary.black'
              whiteSpace={'nowrap'}
              flexWrap={'wrap'}
            >
              Pain Points:
            </Typography>
            {campaign.painPoints.length > 0 ? (
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {campaign.painPoints.map((painPoint: string, index: number) => (
                  <Chip
                    key={index}
                    label={painPoint}
                    sx={{
                      bgcolor: theme.palette.primary.lightPink,
                      color: theme.palette.primary.main,
                      fontWeight: 600
                    }}
                  />
                ))}
              </Box>
            ) : (
              <Typography variant='body2' color='primary.black'>
                No pain points defined
              </Typography>
            )}
          </Box>
          <Divider sx={{ my: 2, borderWidth: 1 }} />
          <Box sx={{ display: 'flex', gap: 5, mt: 2, flexWrap: 'wrap' }}>
            <Typography variant='body2' fontWeight={600} fontSize={16} color='primary.black' flexWrap={'wrap'}>
              Proof Points:
            </Typography>
            {campaign.proofPoints.length > 0 ? (
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {campaign.proofPoints.map((proofPoint: string, index: number) => (
                  <Chip
                    key={index}
                    label={proofPoint}
                    sx={{
                      bgcolor: theme.palette.primary.lightPink,
                      color: theme.palette.primary.main,
                      fontWeight: 600
                    }}
                  />
                ))}
              </Box>
            ) : (
              <Typography variant='body2' color='primary.black'>
                No proof points defined
              </Typography>
            )}
          </Box>
          {/* <Divider sx={{ my: 2, borderWidth: 1 }} /> */}
        </div>
        <div style={{ backgroundColor: theme.palette.primary.white, padding: 10, borderRadius: 10, marginBottom: 10 }}>
          <Typography variant='h6' color='primary.black' gutterBottom textAlign={'center'}>
            Schedule
          </Typography>
          <Divider sx={{ my: 2, borderWidth: 1 }} />
          <Box sx={{ display: 'flex', gap: 5, alignItems: 'center', mt: 2 }}>
            <Typography variant='body2' color='primary.black' fontWeight={600} fontSize={16}>
              Days of the Week:
            </Typography>
            {campaign.dayOfWeek.map((day: number, index: number) => (
              <Chip
                key={index}
                label={dayNumberToName[day]}
                sx={{
                  bgcolor: theme.palette.primary.lightPink,
                  color: theme.palette.primary.main,
                  fontWeight: 600,
                  fontSize: 14
                }}
              />
            ))}
          </Box>
          <Divider sx={{ my: 2, borderWidth: 1 }} />
          <Box sx={{ display: 'flex', gap: 5, alignItems: 'center', mt: 2 }}>
            <Typography variant='body2' color='primary.black' fontWeight={600} fontSize={16}>
              Time of Day:
            </Typography>
            <Typography variant='body2' color='primary.main' fontWeight={600} fontSize={16}>
              {convertTo12Hour(campaign.allowSendingFrom)} - {convertTo12Hour(campaign.allowSendingTo)}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 5, alignItems: 'center', mt: 2 }}>
            <Typography variant='body2' color='primary.black' fontWeight={600} fontSize={16}>
              Follow Up Order:
            </Typography>
            <EmailIcon color='primary' />
            {campaign.followups.map((followup, index) => (
              <React.Fragment key={index}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    color: theme.palette.primary.main,
                    mx: 1
                  }}
                >
                  {/* Dashed line with arrow */}
                  <Box
                    sx={{
                      ml: 0,
                      borderTop: '2px dashed currentColor',
                      width: '40px',
                      position: 'relative',
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        right: -4,
                        top: -5,
                        width: 0,
                        height: 0,
                        borderTop: '4px solid transparent',
                        borderBottom: '4px solid transparent',
                        borderLeft: '8px solid currentColor'
                      }
                    }}
                  />
                </Box>
                <Typography sx={{ color: theme.palette.text.secondary, fontSize: '0.875rem' }}>Follow up in</Typography>
                <Box
                  sx={{
                    border: '1px solid #E0E0E0',
                    borderRadius: 1,
                    px: 0,
                    py: 0.5,
                    minWidth: '40px',
                    textAlign: 'center',
                    color: theme.palette.primary.main,
                    fontWeight: 600
                  }}
                >
                  {followup.daysAfter}
                </Box>
                <Typography sx={{ color: theme.palette.text.secondary }}>days</Typography>
              </React.Fragment>
            ))}
          </Box>
        </div>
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
            Launch Details
          </Typography>

          <Box sx={{ display: 'flex', gap: 5, alignItems: 'center' }}>
            {campaign.leadSource === 'CSV' ? (
              <>
                <Typography variant='body2' color='primary.black'>
                  Campaign Name:
                </Typography>
                <Chip
                  label={campaign.name}
                  sx={{ bgcolor: theme.palette.primary.lightPink, color: theme.palette.primary.main, fontWeight: 600 }}
                />
              </>
            ) : null}
            <Typography variant='body2' color='primary.black'>
              Campaign Name:
            </Typography>
            <Chip
              label={campaign.name}
              sx={{ bgcolor: theme.palette.primary.lightPink, color: theme.palette.primary.main, fontWeight: 600 }}
            />
          </Box>
          <Box sx={{ display: 'flex', gap: 5, alignItems: 'center', mt: 2 }}>
            <Typography variant='body2' color='primary.black'>
              Number of Leads:
            </Typography>
            <Chip
              label={campaign.leadsPerDay}
              sx={{ bgcolor: theme.palette.primary.lightPink, color: theme.palette.primary.main, fontWeight: 600 }}
            />
          </Box>

          <Box sx={{ display: 'flex', gap: 5, alignItems: 'center', mt: 2 }}>
            {/* <Typography variant='body2' color='primary.black'>
              Connected Mailbox:
            </Typography>
            {campaign.campaignMailboxes.map((mailbox: string, index: number) => (
              <Chip
                key={index}
                label={mailbox.}
                sx={{ bgcolor: theme.palette.primary.lightPink, color: theme.palette.primary.main, fontWeight: 600 }}
              />
            ))} */}
          </Box>
          <Divider sx={{ my: 2 }} />
          <Typography variant='h6' color='primary.black' gutterBottom>
            Schedule
          </Typography>
          <Divider sx={{ my: 2 }} />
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

          <Divider sx={{ my: 2 }} />
          <Typography variant='h6' color='primary.black' gutterBottom>
            {campaign.leadSource === 'Lead Database' ? 'Pain Points & Solutions by Persona' : 'Pain Points & Solutions'}
          </Typography>

          {campaign.personas?.map((persona: any, index: number) => (
            <Box key={index} sx={{ mb: 3 }}>
              {campaign.leadSource === 'Lead Database' && (
                <Typography variant='subtitle1' color='primary.black' sx={{ mb: 1 }}>
                  Persona: {persona.name}
                </Typography>
              )}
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
          {/* <Button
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
          </Button> */}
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
      {campaign.leadSource === 'Lead Database' && (
        <TabPanel value={value} index={1}>
          {renderICPOverview()}
        </TabPanel>
      )}
      {/* <TabPanel value={value} index={campaign.leadSource === 'Lead Database' ? 2 : 1}>
        {renderOfferAndSettings()}
      </TabPanel> */}
      <TabPanel value={value} index={campaign.leadSource === 'Lead Database' ? 2 : 1}>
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
