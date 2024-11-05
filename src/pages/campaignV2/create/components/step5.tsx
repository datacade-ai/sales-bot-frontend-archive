import React, { ReactNode, useRef, useEffect, useState } from 'react'
import { StrictMode } from 'react'
import {
  Typography,
  Box,
  useTheme,
  TextField,
  Button,
  Avatar,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  CircularProgress,
  Tabs,
  Tab,
  // TabContext,
  // TabPanel,
  Divider,
  Chip,
  Grid,
  Autocomplete,
  InputAdornment,
  LinearProgress,
  Slider
} from '@mui/material'
import { motion, AnimatePresence } from 'framer-motion'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Pagination, Autoplay, EffectCoverflow, Scrollbar, Mousewheel, Navigation } from 'swiper/modules'

import BoxComponent from './step4Components/box'

// Import Swiper styles
import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/scrollbar'
import 'swiper/css/mousewheel'
import 'swiper/css/navigation'

import Typed from 'typed.js'

import { styled, keyframes } from '@mui/system'
import Tooltip from '@mui/material/Tooltip'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import TabPanel from '@mui/lab/TabPanel'
import TabContext from '@mui/lab/TabContext'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'

import {
  getAIApproaches,
  AIApproach,
  generateEmail,
  GenerateEmailInstruction,
  GenerateEmailPayload,
  GenerateEmailResponse
} from '../../../../services/campaignV2/campaignV2.service'
import { Swiper as SwiperType } from 'swiper'
import useMediaQuery from '@mui/material/useMediaQuery'
import { DataGrid, GridColDef } from '@mui/x-data-grid'

interface SectionTitleProps {
  children: ReactNode
}

interface DisabledSectionProps {
  title: string
  children: ReactNode
}

interface CampaignData {
  name: string
  details: {
    productServiceName: string
    productServiceDescription: string
  }
}

interface Step5Props {
  campaignData: any
  onSubmit: (instructions: GenerateEmailInstruction[]) => void
  setCurrentBot: (bot: string) => void
  setCurrentPrompt: (prompt: string) => void
  setCurrentInstructions: React.Dispatch<React.SetStateAction<GenerateEmailInstruction[]>>
  onUpdate: (data: Partial<any>) => void
}

// Update or add this interface if not already present
interface EmailContent {
  type: 'email' | 'subject' | 'followup'
  order: number
  body: string
  subject?: string
}

interface Mailbox {
  id: number
  email: string
  name: string
  connected: boolean
}

const SectionTitle: React.FC<SectionTitleProps> = ({ children }) => {
  const theme = useTheme()
  return (
    <Typography variant='h6' sx={{ mb: 2, color: theme.palette.text.secondary, fontWeight: 'bold' }}>
      {children}
    </Typography>
  )
}

const DisabledSection: React.FC<DisabledSectionProps> = ({ title, children }) => {
  const theme = useTheme()

  return (
    <Box sx={{ mb: 4, position: 'relative' }}>
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: theme.palette.mode,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1
        }}
      >
        <Box sx={{ position: 'relative', mb: 0, top: -50 }}>{/* <ComingSoonOverlay message='Coming Soon' /> */}</Box>
      </Box>
      <SectionTitle>{title}</SectionTitle>
      <Box sx={{ filter: 'blur(2px)', opacity: 0.6 }}>{children}</Box>
    </Box>
  )
}

// Gradient animation
const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`

const AnimatedCard = styled(Box)(({ theme }) => ({
  background: 'linear-gradient(45deg,#301934, #825AC9, #301934)',
  backgroundSize: '300% 300%',
  width: '100%',
  height: '180px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  transition: 'background-color 0.2s, transform 0.2s',
  // animation: `${gradientAnimation} 6s ease infinite`,
  '&:hover': {
    backgroundColor: '#e5d8f2',
    transform: 'scale(1.05)', // Slight scaling on hover
    boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.1)'
  }
}))

const Step5: React.FC<Step5Props> = ({
  onSubmit,
  campaignData,
  setCurrentBot,
  setCurrentPrompt,
  setCurrentInstructions,
  onUpdate
}) => {
  const theme = useTheme()
  const isXs = useMediaQuery(theme.breakpoints.only('xs'))
  const isSm = useMediaQuery(theme.breakpoints.only('sm'))
  const isMd = useMediaQuery(theme.breakpoints.only('md'))

  // Ref to hold the element for Typed.js
  const typedElementRef = useRef(null)

  // useEffect(() => {
  //   const typed = new Typed(typedElementRef.current, {
  //     strings: ['Approach'],
  //     typeSpeed: 70,
  //     backSpeed: 30,
  //     loop: true
  //   })

  //   return () => {
  //     typed.destroy()
  //   }
  // }, [])

  // Swiper references
  const swiperRef = useRef<any>(null)
  const secondSwiperRef = useRef<any>(null)
  const verticalSwipersRef = useRef<{ [key: number]: any }>({})
  const botCreationSwiperRef = useRef<any>(null)

  // State to hold the user's prompt, selected bot, and generated emails
  const [prompt, setPrompt] = useState('')
  const [selectedBot, setSelectedBot] = useState<AIApproach | null>(null)
  const [generatedEmails, setGeneratedEmails] = useState<any[]>([])
  const [navigateToBotId, setNavigateToBotId] = useState<number | null>(null) // New state variable

  // Variable to control the email box height
  const emailBoxHeight = '500px' // Adjust this value as needed

  const [instructions, setInstructions] = useState<GenerateEmailInstruction[]>([])
  const [editingInstruction, setEditingInstruction] = useState<{ index: number; value: string } | null>(null)

  const [isLoading, setIsLoading] = useState(false)
  const [progress, setProgress] = useState(0)

  const topRef = useRef<HTMLDivElement>(null)

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handlePromptChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPrompt(event.target.value)
    setCurrentPrompt(event.target.value)
  }

  const handleBotSelect = (bot: AIApproach) => {
    setSelectedBot(prevBot => (prevBot && prevBot.id === bot.id ? null : bot))
    setCurrentBot(bot.name)
  }

  const simulateProgress = () => {
    setProgress(0)
    const timer = setInterval(() => {
      setProgress(oldProgress => {
        if (oldProgress === 100) {
          clearInterval(timer)
          return 100
        }
        const diff = Math.random() * 10
        return Math.min(oldProgress + diff, 100)
      })
    }, 500)

    return timer
  }

  const handleGenerateEmail = async () => {
    if (selectedBot) {
      try {
        setIsLoading(true)
        const timer = simulateProgress()

        const followupsCount = campaignData.campaignSettings.followups.length
        const initialInstructions: GenerateEmailInstruction[] = [
          { type: 'subject', order: 0, instruction: '' },
          { type: 'email', order: 0, instruction: '' },
          ...Array.from({ length: followupsCount }, (_, i) => ({
            type: 'followup',
            order: i + 1,
            instruction: ''
          }))
        ]

        // Merge user instructions with initial instructions
        const mergedInstructions = initialInstructions.map(initialInstr => {
          const userInstr = instructions.find(
            instr => instr.type === initialInstr.type && instr.order === initialInstr.order
          )
          return userInstr || initialInstr
        })

        // const payload: GenerateEmailPayload = {
        //   name: selectedBot.name,
        //   instructions: mergedInstructions,
        //   saveCheckpoint: false,
        //   campaignId: null,
        //   product_service_description: campaignData.campaignDetails.productServiceDescription,
        //   product_service: campaignData.campaignDetails.productService,
        //   pain_point: campaignData.campaignDetails.keyFeatures.map((feature: any) => feature.painPoint).join(', '),
        //   key_feature: campaignData.campaignDetails.keyFeatures.map((feature: any) => feature.feature).join(', '),
        //   proof_point: campaignData.campaignDetails.proofPoints.map((pp: any) => pp.proof).join(', ')
        // }

        // const response = await generateEmail(payload)

        clearInterval(timer)
        setProgress(100)

        // setGeneratedEmails(prevEmails => [
        //   {
        //     bot: selectedBot,
        //     prompt: prompt,
        //     email: response.data
        //   }
        // ])

        setNavigateToBotId(selectedBot.id)

        setPrompt('')
        setSelectedBot(null)

        setInstructions(mergedInstructions)
        setCurrentInstructions(mergedInstructions) // Update instructions in parent component
      } catch (error) {
        console.error('Error generating email:', error)
        alert('An error occurred while generating the email. Please try again.')
      } finally {
        setIsLoading(false)
        setProgress(0)
      }
    } else {
      scrollToTop()
      alert('Please select a bot before generating an email.')
    }
  }

  const handleInstructButtonClick = (index: number, type: 'subject' | 'email' | 'followup', order: number) => {
    const existingInstruction = instructions.find(instr => instr.type === type && instr.order === order)
    setEditingInstruction({
      index,
      value: existingInstruction ? existingInstruction.instruction : ''
    })
  }

  const handleInstructionChange = (value: string) => {
    if (editingInstruction !== null) {
      setEditingInstruction({ ...editingInstruction, value })
    }
  }

  const handleInstructionSave = () => {
    if (editingInstruction !== null) {
      const { index, value } = editingInstruction
      const emailContent = generatedEmails[generatedEmails.length - 1].email[index]

      setInstructions(prev => {
        const newInstructions = [...prev]
        const existingIndex = newInstructions.findIndex(
          instr => instr.type === emailContent.type && instr.order === emailContent.order
        )

        if (existingIndex !== -1) {
          newInstructions[existingIndex] = { ...newInstructions[existingIndex], instruction: value }
        } else {
          newInstructions.push({
            type: emailContent.type,
            order: emailContent.order,
            instruction: value
          })
        }

        return newInstructions
      })

      setEditingInstruction(null)
    }
  }

  // Control autoplay based on selectedBot
  useEffect(() => {
    if (swiperRef.current && swiperRef.current.autoplay) {
      if (selectedBot) {
        swiperRef.current.autoplay.stop()
      } else {
        swiperRef.current.autoplay.start()
      }
    }
  }, [selectedBot])

  // Navigate to the correct bot in the second Swiper after emails update
  useEffect(() => {
    if (navigateToBotId !== null) {
      const botsWithEmails = botsData.filter(bot => generatedEmails.some(email => email.bot.id === bot.id))
      const botIndex = botsWithEmails.findIndex(bot => bot.id === navigateToBotId)
      if (secondSwiperRef.current && botIndex !== -1) {
        secondSwiperRef.current.slideTo(botIndex)
      }

      // Navigate the vertical swiper for the bot to the first slide
      if (verticalSwipersRef.current[navigateToBotId]) {
        verticalSwipersRef.current[navigateToBotId].slideTo(0)
      }

      // Reset navigateToBotId
      setNavigateToBotId(null)
    }
  }, [generatedEmails, navigateToBotId])

  // State for showing the bot creation form
  const [showBotCreationForm, setShowBotCreationForm] = useState(false)

  // State for new bot data
  const [newBotData, setNewBotData] = useState({
    id: null,
    name: '',
    tone: '',
    language: '',
    formality: '',
    wordChoice: ''
  })

  const [newBotPrompt, setNewBotPrompt] = useState('')
  const [newBotGeneratedEmail, setNewBotGeneratedEmail] = useState('')

  const handleNewBotInputChange = (field: string, value: string) => {
    setNewBotData(prevData => ({ ...prevData, [field]: value }))
  }

  // Sample bots data
  const [botsData, setBotsData] = useState<any[]>([])

  useEffect(() => {
    const fetchAIApproaches = async () => {
      try {
        const approaches = await getAIApproaches()
        setBotsData(
          approaches.map((approach, index) => ({
            ...approach,
            image: `/images/avatars/${(index % 5) + 2}.jpg` // This will cycle through images 2-6
          }))
        )
      } catch (error) {
        console.error('Error fetching AI approaches:', error)
      }
    }

    fetchAIApproaches()
  }, [])

  const CreateNewBotButton: React.FC = () => {
    const handleClick = () => {
      setShowBotCreationForm(true)
    }

    return (
      <Tooltip title='Create New Bot' placement='left'>
        <AnimatedCard onClick={handleClick} sx={{ width: '75px', height: '75px', borderRadius: '50px' }}>
          <SmartToyIcon style={{ height: '60%', width: '60%', color: '#FFF' }} />
        </AnimatedCard>
      </Tooltip>
    )
  }

  useEffect(() => {
    // Set initial empty prompt
    setCurrentPrompt('')
  }, [])

  const [currentTab, setCurrentTab] = useState('0')

  const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
    setCurrentTab(newValue)
  }

  const [selectedTone, setSelectedTone] = useState<string>('')

  const handleToneChange = (event: React.ChangeEvent<{ value: unknown }>) => {
    setSelectedTone(event.target.value as string)
  }

  const [selectedLanguage, setSelectedLanguage] = useState<string>('')

  // Change this to a single number
  const [numberOfLeads, setNumberOfLeads] = useState<number>(250)

  // Update this handler for the slider change
  const handleLeadsChange = (event: Event, newValue: number | number[]) => {
    setNumberOfLeads(newValue as number)
  }

  const [mailboxes, setMailboxes] = useState<Mailbox[]>([
    { id: 1, email: 'REDACTED', name: 'John Doe', connected: true },
    { id: 2, email: 'REDACTED', name: 'Jane Smith', connected: false }
    // Add more sample mailboxes as needed
  ])

  const columns: GridColDef[] = [
    { field: 'email', headerName: 'Email', width: 200 },
    { field: 'name', headerName: 'Name', width: 150 },
    {
      field: 'connected',
      headerName: 'Status',
      width: 120,
      renderCell: params => (
        <Button
          variant={params.value ? 'contained' : 'outlined'}
          color={params.value ? 'primary' : 'secondary'}
          onClick={() => handleConnectToggle(params.row.id)}
        >
          {params.value ? 'Connected' : 'Connect'}
        </Button>
      )
    }
  ]

  const handleConnectToggle = (id: number) => {
    setMailboxes(
      mailboxes.map(mailbox => (mailbox.id === id ? { ...mailbox, connected: !mailbox.connected } : mailbox))
    )
  }

  const [campaignName, setCampaignName] = useState<string>(campaignData.campaign.name || '')

  const handleCampaignNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newName = event.target.value
    setCampaignName(newName)
    onUpdate({
      campaign: {
        name: newName
      }
    })
  }

  return (
    <StrictMode>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div ref={topRef}></div>
        <div
          style={{
            borderBottom: '1px solid #EEEEEE',
            paddingBottom: 20,
            paddingTop: 20,
            textAlign: 'left'
          }}
        >
          <Typography fontSize={18} fontWeight={'500'} color={'primary.black'}>
            Launch your Campaign
          </Typography>
          <Typography color={'primary.black'}>Great job! Get ready to launch our campaign</Typography>
        </div>
        <div style={{ paddingTop: '20px' }}>
          <Typography fontSize={18} fontWeight={'500'} color={'primary.black'}>
            Finally, give your campaign a name
          </Typography>
          <TextField
            sx={{ mt: 2 }}
            label='Campaign Name'
            variant='outlined'
            fullWidth
            value={campaignName}
            onChange={handleCampaignNameChange}
          />
        </div>
        <Tooltip title='Coming Soon' placement='left'>
          <>
            <div style={{ paddingTop: 20, filter: 'blur(2px)', opacity: 0.6 }}>
              <Typography fontSize={18} fontWeight={'500'} color={'primary.black'}>
                How many leads do you want to contact?
              </Typography>
              <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', mt: 2 }}>
                <Slider
                  value={numberOfLeads}
                  onChange={handleLeadsChange}
                  valueLabelDisplay='auto'
                  min={0}
                  max={500}
                  sx={{
                    flex: 1,
                    mx: 2,
                    '& .MuiSlider-rail': { backgroundColor: theme.palette.primary.main, opacity: 0.3 },
                    '& .MuiSlider-track': { backgroundColor: theme.palette.primary.main },
                    '& .MuiSlider-thumb': {
                      backgroundColor: theme.palette.primary.main,
                      border: '2px solid white',
                      '&:hover, &.Mui-focusVisible': {
                        boxShadow: `0px 0px 0px 8px ${theme.palette.primary.main}33`
                      }
                    }
                  }}
                />
                <Box
                  sx={{
                    width: 60,
                    height: 40,
                    border: '1px solid',
                    borderColor: '#EEEEEE',
                    borderRadius: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    ml: 2,
                    color: theme.palette.primary.black,
                    fontSize: 14,
                    fontWeight: 400
                  }}
                >
                  {numberOfLeads}0
                </Box>
              </Box>
            </div>

            <Box sx={{ width: '100%', mx: 'auto', filter: 'blur(2px)', opacity: 0.6 }}>
              <Box sx={{ color: theme.palette.primary.black, my: 4 }}>
                <Typography color={theme.palette.primary.black} variant='h6' gutterBottom>
                  Connect Mailboxes
                </Typography>
                <DataGrid
                  rows={mailboxes}
                  columns={columns}
                  initialState={{
                    pagination: {
                      paginationModel: { pageSize: 5, page: 0 }
                    }
                  }}
                  pageSizeOptions={[5]}
                  checkboxSelection
                  disableRowSelectionOnClick
                  autoHeight
                  sx={{
                    color: theme.palette.primary.black,
                    '& .MuiDataGrid-cell:hover': {
                      color: theme.palette.primary.main
                    }
                  }}
                />
                {/* Remove the Add Mailbox button */}
                {/* <Button startIcon={<AddIcon />} onClick={handleAddMailbox} sx={{ mt: 2 }}>
            Add Mailbox
            </Button> */}
              </Box>
            </Box>
          </>
        </Tooltip>
      </motion.div>
    </StrictMode>
  )
}

export default Step5
