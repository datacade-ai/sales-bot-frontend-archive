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
import IdealCustomerProfile from './components/IdealCustomerProfile'
import SetOffer from './components/SetOffer'
import SettingsID from './components/SettingsID'
import Approach from './components/Approch'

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

// CampaignDetails Component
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
        <IdealCustomerProfile campaign={campaign} />
      </TabPanel>
      <TabPanel value={value} index={1}>
        <SetOffer campaign={campaign} />
      </TabPanel>
      <TabPanel value={value} index={2}>
        <SettingsID campaign={campaign} />
      </TabPanel>
      <TabPanel value={value} index={3}>
        <Approach campaign={campaign} />
      </TabPanel>
    </Box>
  )
}

export default CampaignDetails
