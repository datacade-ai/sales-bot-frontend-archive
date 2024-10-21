import React, { useState, useEffect } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Typography,
  useMediaQuery,
  Tabs,
  Tab,
  CircularProgress
} from '@mui/material'
import { ChevronLeft, ChevronRight, ArrowRight, ArrowLeft } from 'lucide-react'
import Step1 from './step1'
import Step2 from './step2'
import Step3 from './step3'
import Step4 from './step4'
import {
  createCampaign,
  generateEmail,
  GenerateEmailPayload,
  GenerateEmailResponse
} from 'src/services/campaignV2/campaignV2.service'
import { useTheme } from '@mui/material/styles'
import { useRouter } from 'next/router'
import { CreateCampaignPayload, CampaignSettings } from 'src/services/campaignV2/campaignV2.service'
import { GenerateEmailInstruction } from 'src/services/campaignV2/campaignV2.service'
import { styled } from '@mui/material/styles'
import { borderBottom } from '@mui/system'
import Step5 from './step5'

// const steps = ['Campaign Details', 'Set Offer', 'Settings', 'Review & Submit']
const steps = ['ICP', 'Set Offer', 'Campaign Settings', 'Approch Definition', 'Launch']

interface Feature {
  feature: string
  painPoint: string
  personas: string[]
}

// Add this styled component
const StyledTab = styled(Tab)(({ theme }) => ({
  '&.Mui-selected': {
    // backgroundColor: theme.palette.primary.light,
    backgroundColor: '#F4EFF9',
    color: theme.palette.primary.main,
    borderBottom: `2px solid ${theme.palette.primary.main}`
    // borderRadius: '4px 4px 0 0' // Optional: adds rounded corners to the top
  }
}))

const CreateCampaignForm: React.FC = () => {
  const theme = useTheme()
  const [activeTab, setActiveTab] = useState(0) // Tabs state instead of stepper
  const [campaignData, setCampaignData] = useState({
    campaign: { name: '' },
    campaignDetails: {
      personas: [],
      productServiceDescription: '',
      purpose: '',
      productServiceName: '',
      productService: 'product' as 'product' | 'service',
      approach: 'direct',
      targetCompanyProductService: 'product' as 'product' | 'service',
      pricePerYearUSD: 1,
      jobTitles: [],
      keyFeatures: [] as Feature[],
      proofPoints: [{ proof: '', personas: [] }]
    },
    campaignSettings: {
      allowSendingFrom: '',
      allowSendingTo: '',
      followups: [],
      dayOfWeek: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
      emailSendTime: '',
      timezone: ''
    },
    searchParameters: {
      keywords: [],
      locations: [],
      leadPerCompany: 0,
      numEmployeesRange: { minimum: 0, maximum: 0 }
    }
  })

  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue)
  }

  const handleDataUpdate = (stepData: any) => {
    setCampaignData(prevData => ({
      ...prevData,
      ...stepData,
      campaignDetails: {
        ...prevData.campaignDetails,
        ...stepData.campaignDetails
      },
      campaignSettings: {
        ...prevData.campaignSettings,
        ...stepData.campaignSettings
      },
      searchParameters: {
        ...prevData.searchParameters,
        ...stepData.searchParameters
      }
    }))
  }

  const transformToRequiredPayload = (data: any): CreateCampaignPayload => {
    const personas = data.campaignDetails.personas.map((persona: any) => ({
      name: persona.title,
      jobTitles: persona.jobFunction,
      seniority: persona.seniority,
      painPoints: data.campaignDetails.keyFeatures
        .filter((feature: Feature) => feature.personas.includes(persona.title))
        .map((feature: Feature) => feature.painPoint),
      keyFeatures: data.campaignDetails.keyFeatures
        .filter((feature: Feature) => feature.personas.includes(persona.title))
        .map((feature: Feature) => feature.feature)
    }))

    const campaignDetails = {
      personas: personas,
      productServiceDescription: data.campaignDetails.productServiceDescription,
      purpose: data.campaignDetails.purpose,
      productServiceName: data.campaignDetails.productServiceName,
      productService: data.campaignDetails.productService,
      approach: data.campaignDetails.approach,
      targetCompanyProductService: data.campaignDetails.targetCompanyProductService,
      pricePerYearUSD: data.campaignDetails.pricePerYearUSD,
      jobTitles: data.campaignDetails.jobTitles,
      painPoints: data.campaignDetails.keyFeatures.map((feature: Feature) => feature.painPoint),
      keyFeatures: data.campaignDetails.keyFeatures.map((feature: Feature) => feature.feature),
      proofPoints: data.campaignDetails.proofPoints.map((pp: any) => pp.proof)
    }

    const campaignSettings: CampaignSettings = {
      allowSendingFrom: data.campaignSettings.allowSendingFrom || '',
      allowSendingTo: data.campaignSettings.allowSendingTo || '',
      followups: data.campaignSettings.followups.map((f: any, i: number) => ({
        order: i + 1,
        daysAfter: f.daysAfter
      })),
      dayOfWeek: data.campaignSettings.dayOfWeek.map((day: string) => {
        const dayMap: { [key: string]: number } = {
          sunday: 6,
          monday: 0,
          tuesday: 1,
          wednesday: 2,
          thursday: 3,
          friday: 4,
          saturday: 5
        }
        return dayMap[day]
      })
      // emailSendTime: data.campaignSettings.emailSendTime || '',
      // timezone: data.campaignSettings.timezone || ''
    }

    const searchParameters = {
      keywords: data.searchParameters.keywords,
      locations: data.searchParameters.locations,
      leadPerCompany: data.searchParameters.leadPerCompany,
      numEmployeesRange: {
        minimum: data.searchParameters.employeeRange ? parseInt(data.searchParameters.employeeRange.split('-')[0]) : 0,
        maximum: data.searchParameters.employeeRange ? parseInt(data.searchParameters.employeeRange.split('-')[1]) : 0
      }
    }

    return {
      campaign: data.campaign,
      campaignDetails: campaignDetails,
      campaignSettings: campaignSettings,
      searchParameters: searchParameters
    }
  }

  const router = useRouter()
  const [currentBot, setCurrentBot] = useState('')
  const [currentPrompt, setCurrentPrompt] = useState('')
  const [isLoading, setIsLoading] = useState(false) // Add this state
  const [currentInstructions, setCurrentInstructions] = useState<GenerateEmailInstruction[]>([])

  // Add this useEffect hook
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [activeTab])

  const handleSubmit = async () => {
    setIsLoading(true)
    try {
      const transformedPayload = transformToRequiredPayload(campaignData)
      const response = await createCampaign(transformedPayload)
      if (response.success) {
        console.log('Campaign created successfully')
        const campaignId = response.data.campaignId
        debugger
        const emailPayload: GenerateEmailPayload = {
          name: currentBot,
          instructions: currentInstructions,
          saveCheckpoint: true,
          campaignId: campaignId,
          product_service_description: campaignData.campaignDetails.productServiceDescription,
          product_service: campaignData.campaignDetails.productService,
          pain_point: campaignData.campaignDetails.keyFeatures.map((feature: any) => feature.painPoint).join(', '),
          key_feature: campaignData.campaignDetails.keyFeatures.map((feature: any) => feature.feature).join(', '),
          proof_point: campaignData.campaignDetails.proofPoints.map((pp: any) => pp.proof).join(', ')
        }

        const emailResponse = await generateEmail(emailPayload)
        if (emailResponse.success) {
          console.log('Email generated successfully')
          router.push('/campaignV2')
        } else {
          console.error('Email generation failed')
        }
      } else {
        console.error('Campaign creation failed')
      }
    } catch (error) {
      console.error('Error in handleSubmit:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Box
      sx={{
        bgcolor: theme.palette.primary.white,
        minHeight: '100vh',
        pb: 3,
        // boxShadow: '0px 2px 10px 0px rgba(50, 71, 92, 0.1)',
        borderRadius: '8px'
      }}
    >
      <div style={{ width: '100%', paddingTop: '5px', paddingBottom: '25px', borderBottom: '1px solid #EEEEEE' }}>
        <Typography
          fontSize={30}
          color={theme.palette.primary.black}
          fontWeight={600}
          // sx={{ sm: { pl: 15 }, md: { pl: 21 }, lg: { pl: 15 } }}
          sx={{ pl: 10 }}
        >
          Create Your own Campaign
        </Typography>
      </div>
      {/* <Container maxWidth='md'> */}
      <Container maxWidth='xl'>
        <Card sx={{ boxShadow: 'none !important' }}>
          {/* <CardContent sx={{ p: 4, backgroundColor: 'primary.white' }}> */}
          <CardContent
            sx={{
              p: 4,
              pt: 0,
              backgroundColor: 'primary.white'
              // boxShadow: 'none !important'
            }}
          >
            <div style={{ borderBottom: '1px solid #EEEEEE' }}>
              <Tabs
                value={activeTab}
                onChange={handleTabChange}
                sx={{
                  '& .MuiTabs-indicator': {
                    display: 'none' // This hides the default indicator
                  }
                }}
                aria-label='campaign steps'
                centered={isMobile}
                // indicatorColor='primary'
                variant={isMobile ? 'scrollable' : 'standard'}
              >
                {steps.map((label, index) => (
                  <StyledTab key={index} label={label} />
                ))}
              </Tabs>
            </div>
            {/* Render content based on the selected tab */}
            {activeTab === 0 && <Step1 campaignData={campaignData} onUpdate={handleDataUpdate} />}
            {activeTab === 1 && <Step2 campaignData={campaignData} onUpdate={handleDataUpdate} />}
            {activeTab === 2 && <Step3 campaignData={campaignData} onUpdate={handleDataUpdate} />}
            {activeTab === 3 && (
              <Step4
                onSubmit={handleSubmit}
                campaignData={campaignData}
                setCurrentBot={setCurrentBot}
                setCurrentPrompt={setCurrentPrompt}
                setCurrentInstructions={setCurrentInstructions}
                numberOfFollowUps={campaignData.campaignSettings.followups.length} // Add this line
              />
            )}
            {activeTab === 4 && (
              <Step5
                onSubmit={handleSubmit}
                campaignData={campaignData}
                setCurrentBot={setCurrentBot}
                setCurrentPrompt={setCurrentPrompt}
                // isLoading={isLoading}
                setCurrentInstructions={setCurrentInstructions}
              />
            )}
          </CardContent>
        </Card>
      </Container>
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          borderTop: '1px solid #EEEEEE'
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'end',
            // mt: 5,
            gap: 2,
            py: 5,
            width: '90%'
          }}
        >
          {activeTab > 0 && (
            <Button
              onClick={() => setActiveTab(prev => Math.max(prev - 1, 0))} // Go back to the previous tab
              disabled={activeTab <= 0}
              startIcon={<ArrowLeft size={18} />}
              sx={{
                // color: theme.palette.primary.main,
                // color: theme.palette.primary.black,
                color: '#344054',
                backgroundColor: theme.palette.primary.white,
                border: '1px solid #D0D5DD',
                background: 'none',
                borderRadius: 50,
                '&:disabled': { color: theme.palette.grey[400] },
                '&:hover': {
                  bgcolor: 'white',
                  color: theme.palette.primary.main,
                  border: `1px solid ${theme.palette.primary.main}`
                },
                // fontWeight: 500,
                // fontSize: 17,
                py: 1,
                px: 6
              }}
            >
              Previous
            </Button>
          )}
          {activeTab === steps.length - 1 ? (
            <Button
              variant='contained'
              onClick={handleSubmit}
              sx={{
                py: 1,
                px: 6,
                color: theme.palette.primary.white,
                background: 'none',
                backgroundColor: theme.palette.primary.main,
                borderRadius: 50,
                '&:hover': { bgcolor: theme.palette.primary.dark }
              }}
            >
              Submit
            </Button>
          ) : (
            <Button
              variant='contained'
              onClick={() => setActiveTab(prev => Math.min(prev + 1, steps.length - 1))} // Move to the next tab
              endIcon={<ArrowRight size={18} />}
              sx={{
                // bgcolor: theme.palette.primary.main,
                // bgcolor: theme.palette.primary.main,
                py: 1,
                px: 6,
                color: theme.palette.primary.white,
                background: 'none',
                backgroundColor: theme.palette.primary.main,
                borderRadius: 50,
                '&:hover': { bgcolor: theme.palette.primary.dark }
              }}
            >
              Next
            </Button>
          )}
        </Box>
      </div>
    </Box>
  )
}

export default CreateCampaignForm
