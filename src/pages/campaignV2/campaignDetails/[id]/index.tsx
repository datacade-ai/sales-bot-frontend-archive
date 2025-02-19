import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import {
  Box,
  Tabs,
  Tab,
  Typography,
  // useTheme,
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
import Home from 'src/pages/home'
import EmailIcon from '@mui/icons-material/Email'
import CampaignAnalytics from '../../components/CampaignAnalytics'
import { useTheme } from '@mui/material/styles'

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
  <div
    role='tabpanel'
    hidden={value !== index}
    style={{
      height: 'calc(100vh - 200px)', // Adjust this value based on your header height
      overflowY: 'auto',
      overflowX: 'hidden'
    }}
    {...other}
  >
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

  const [value, setValue] = useState(0)
  const [campaign, setCampaign] = useState<CampaignV2 | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const { id, parentId } = router.query
  const [campaignStats, setCampaignStats] = useState<CampaignParentStatsResponse | null>(null)

  const theme = useTheme()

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
      <CardContent>
        <Typography variant='h6' color='primary.black' gutterBottom textAlign={'center'}>
          ICP Overview
        </Typography>

        {/* Product/Service Information */}
        <Box sx={{ mb: 3 }}>
          <Typography variant='subtitle1' color='primary.black' sx={{ mb: 2, fontWeight: 600 }}>
            Product/Service Information
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <Typography variant='body2' fontWeight={600}>Name:</Typography>
            <Chip
              label={campaign.productServiceName}
              sx={{ bgcolor: theme.palette.primary.lightPink }}
            />
          </Box>
          
          {/* <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <Typography variant='body2' fontWeight={600}>Type:</Typography>
            <Chip
              label={campaign.productService}
              sx={{ bgcolor: theme.palette.primary.lightPink }}
            />
          </Box>
          
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <Typography variant='body2' fontWeight={600}>Price per Year:</Typography>
            <Chip
              label={`$${campaign.pricePerYearUSD}`}
              sx={{ bgcolor: theme.palette.primary.lightPink }}
            />
          </Box> */}

          <Box sx={{ mb: 2 }}>
            <Typography variant='body2' fontWeight={600} sx={{ mb: 1 }}>Description:</Typography>
            <Typography variant='body2' sx={{ pl: 2 }}>
              {campaign.productServiceDescription}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Person Parameters Section */}
        <Box sx={{ mb: 3 }}>
          <Typography variant='subtitle1' color='primary.black' sx={{ mb: 2, fontWeight: 600 }}>
            Target Person Criteria
          </Typography>
          
          {campaign.personParams?.seniorities && (
            <ChipGroup label="Seniority Levels" items={campaign.personParams.seniorities} />
          )}
          
          {campaign.personParams?.jobTitles && (
            <ChipGroup label="Job Titles" items={campaign.personParams.jobTitles} />
          )}
          
          {campaign.personParams?.excludeJobTitles && (
            <ChipGroup label="Excluded Job Titles" items={campaign.personParams.excludeJobTitles} />
          )}
          
          {campaign.personParams?.departments && (
            <ChipGroup label="Departments" items={campaign.personParams.departments} />
          )}
          
          {campaign.personParams?.countries && (
            <ChipGroup label="Countries" items={campaign.personParams.countries} />
          )}
          
          {campaign.personParams?.keywords && (
            <ChipGroup label="Keywords" items={campaign.personParams.keywords} />
          )}
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Company Parameters Section */}
        <Box sx={{ mb: 3 }}>
          <Typography variant='subtitle1' color='primary.black' sx={{ mb: 2, fontWeight: 600 }}>
            Target Company Criteria
          </Typography>

          {campaign.companyParams?.companySizes && (
            <ChipGroup label="Company Sizes" items={campaign.companyParams.companySizes} />
          )}

          {campaign.companyParams?.yearFounded && (
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <Typography variant='body2' fontWeight={600}>Year Founded Range:</Typography>
              <Chip
                label={`${campaign.companyParams.yearFounded.from} - ${campaign.companyParams.yearFounded.to}`}
                sx={{ bgcolor: theme.palette.primary.lightPink }}
              />
            </Box>
          )}

          {campaign.companyParams?.industries?.industries && (
            <ChipGroup 
              label={`Industries (${campaign.companyParams.industries.mode})`} 
              items={campaign.companyParams.industries.industries} 
            />
          )}

          {campaign.companyParams?.excludeIndustries && (
            <ChipGroup label="Excluded Industries" items={campaign.companyParams.excludeIndustries} />
          )}

          {campaign.companyParams?.industryCategories?.industryCategories && (
            <ChipGroup 
              label={`Industry Categories (${campaign.companyParams.industryCategories.mode})`} 
              items={campaign.companyParams.industryCategories.industryCategories} 
            />
          )}

          {campaign.companyParams?.technologies?.technologies && (
            <ChipGroup 
              label={`Technologies (${campaign.companyParams.technologies.mode})`} 
              items={campaign.companyParams.technologies.technologies} 
            />
          )}

          {campaign.companyParams?.webTrafficVisits && (
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <Typography variant='body2' fontWeight={600}>Web Traffic (visits):</Typography>
              <Chip
                label={`${campaign.companyParams.webTrafficVisits.from} - ${campaign.companyParams.webTrafficVisits.to}`}
                sx={{ bgcolor: theme.palette.primary.lightPink }}
              />
            </Box>
          )}

          {campaign.companyParams?.departmentSizes?.map((dept, index) => (
            <Box key={index} sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <Typography variant='body2' fontWeight={600}>{`${dept.department} Size:`}</Typography>
              <Chip
                label={`${dept.from} - ${dept.to} employees`}
                sx={{ bgcolor: theme.palette.primary.lightPink }}
              />
            </Box>
          ))}

          {campaign.companyParams?.excludeDomains && (
            <ChipGroup label="Excluded Domains" items={campaign.companyParams.excludeDomains} />
          )}

          {campaign.companyParams?.ecommerce && (
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <Typography variant='body2' fontWeight={600}>E-commerce:</Typography>
              <Chip label="Yes" sx={{ bgcolor: theme.palette.primary.lightPink }} />
            </Box>
          )}
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Pain Points & Solutions Section */}
        <Box sx={{ mb: 3 }}>
          <Typography variant='subtitle1' color='primary.black' sx={{ mb: 2, fontWeight: 600 }}>
            Pain Points & Solutions
          </Typography>
          
          {campaign.painPoints && campaign.painPoints.length > 0 && (
            <ChipGroup label="Pain Points" items={campaign.painPoints} />
          )}
          
          {campaign.keyFeatures && campaign.keyFeatures.length > 0 && (
            <ChipGroup label="Key Features" items={campaign.keyFeatures} />
          )}
          
          {campaign.proofPoints && campaign.proofPoints.length > 0 && (
            <ChipGroup label="Proof Points" items={campaign.proofPoints} />
          )}
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Campaign Settings Section */}
        <Box sx={{ mb: 3 }}>
          <Typography variant='subtitle1' color='primary.black' sx={{ mb: 2, fontWeight: 600 }}>
            Campaign Settings
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <Typography variant='body2' fontWeight={600}>Sending Time:</Typography>
            <Chip
              label={`${convertTo12Hour(campaign.allowSendingFrom)} - ${convertTo12Hour(campaign.allowSendingTo)}`}
              sx={{ bgcolor: theme.palette.primary.lightPink }}
            />
          </Box>
          
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <Typography variant='body2' fontWeight={600}>Active Days:</Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {campaign.dayOfWeek.map((day, index) => (
                <Chip
                  key={index}
                  label={dayNumberToName[day]}
                  sx={{ bgcolor: theme.palette.primary.lightPink }}
                />
              ))}
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <Typography variant='body2' fontWeight={600}>Leads per Day:</Typography>
            <Chip
              label={campaign.leadsPerDay}
              sx={{ bgcolor: theme.palette.primary.lightPink }}
            />
          </Box>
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
    <Box
      sx={{
        boxShadow: 'none',
        height: '100vh',
        width: '100%',
        bgcolor: theme.palette.primary.white,
        borderRadius: 2,
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Header section */}
      <div
        style={{
          boxShadow: 'none',
          width: '100%',
          paddingTop: '25px',
          paddingBottom: '25px',
          borderBottom: '1px solid #EEEEEE',
          paddingLeft: '35px',
          paddingRight: '35px',
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '25px',
          flexShrink: 0 // Prevent header from shrinking
        }}
      >
        <Typography fontSize={30} color={theme.palette.primary.black} fontWeight={600} sx={{}}>
          Campaign Details - {campaign.name}
        </Typography>
        <div style={{ display: 'flex', gap: 10 }}>
          {/* <Button
            variant='contained'
            sx={{
              display: 'none',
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

      {/* Tabs section */}
      <Box
        sx={{
          boxShadow: 'none !important',
          paddingLeft: '35px',
          width: { lg: 'calc(100% - 70px)', md: '100%', xs: '100%' },
          flexShrink: 0 // Prevent tabs from shrinking
        }}
      >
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
              // width: '100%',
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

      {/* Tab Panels - will scroll independently */}
      <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
        <TabPanel value={value} index={0}>
          {renderIdealCustomerProfile()}
        </TabPanel>
        {campaign.leadSource === 'Lead Database' && (
          <TabPanel value={value} index={1}>
            {renderICPOverview()}
          </TabPanel>
        )}
        <TabPanel value={value} index={campaign.leadSource === 'Lead Database' ? 2 : 1}>
          <CampaignAnalytics />
        </TabPanel>
      </Box>
    </Box>
  )
}

// Helper component for consistent chip groups
const ChipGroup = ({ label, items }: { label: string; items: string[] }) => (
  <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
    <Typography variant='body2' fontWeight={600}>{label}:</Typography>
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
      {items.map((item, index) => (
        <Chip
          key={index}
          label={item}
          sx={{ bgcolor:'#F4EFF9' }}
        />
      ))}
    </Box>
  </Box>
)

export default CampaignDetails
