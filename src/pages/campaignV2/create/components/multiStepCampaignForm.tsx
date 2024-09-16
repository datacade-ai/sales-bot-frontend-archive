import React, { useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Step,
  StepLabel,
  Stepper,
  Typography,
  useMediaQuery,
  Alert, // Import Alert component
  AlertTitle // Import AlertTitle for styled titles in Alert
} from '@mui/material'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Step1 from './step1'
import Step2 from './step2'
import Step3 from './step3'
import Step4 from './step4'
import { createCampaign } from 'src/services/campaignV2/campaignV2.service'
import { useTheme } from '@mui/material/styles'
import { useRouter } from 'next/router'

const steps = ['Campaign Details', 'Set Offer', 'Settings', 'Review & Submit']

const CreateCampaignForm: React.FC = () => {
  const router = useRouter()
  const theme = useTheme()
  const [activeStep, setActiveStep] = useState(0)
  const [campaignData, setCampaignData] = useState({
    campaign: { name: '' },
    campaignDetails: {
      personas: [],
      productServiceDescription: '',
      purpose: '',
      productServiceName: '',
      productService: 'product',
      approach: 'direct',
      targetCompanyProductService: 'product',
      pricePerYearUSD: 1,
      jobTitles: [],
      painPoints: [],
      keyFeatures: [],
      proofPoints: []
    },
    campaignSettings: {
      _allowSendingFrom: '',
      _allowSendingTo: '',
      followups: [],
      dayOfWeek: [],
      emailSendTime: '',
      timezone: ''
    },
    searchParameters: { keywords: [], locations: [], leadPerCompany: 0, numEmployeesRange: { minimum: 0, maximum: 0 } }
  })

  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const handleNext = () => setActiveStep(prevStep => Math.min(prevStep + 1, steps.length - 1))
  const handleBack = () => setActiveStep(prevStep => Math.max(prevStep - 1, 0))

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

  const transformToRequiredPayload = (data: any) => {
    const personas = data.campaignDetails.personas.map((persona: any, index: number) => ({
      name: persona.title,
      jobTitles: [],
      function: persona.jobFunction,
      seniority: persona.seniority,
      painPointsMapping: data.campaignDetails.painPoints
        .map((painPoint: any, i: number) => (painPoint.personas.includes(persona.title) ? i : -1))
        .filter((i: number) => i !== -1),
      keyFeaturesMapping: data.campaignDetails.keyFeatures
        .map((keyFeature: any, i: number) => (keyFeature.personas.includes(persona.title) ? i : -1))
        .filter((i: number) => i !== -1),
      proofPointsMapping: data.campaignDetails.proofPoints
        .map((proofPoint: any, i: number) => (proofPoint.personas.includes(persona.title) ? i : -1))
        .filter((i: number) => i !== -1)
    }))

    const timeRangeMap: { [key: string]: { from: string; to: string } } = {
      '8am-11am': { from: '08:00:00', to: '11:00:00' },
      '11am-2pm': { from: '11:00:00', to: '14:00:00' },
      '2pm-5pm': { from: '14:00:00', to: '17:00:00' },
      '5pm-8pm': { from: '17:00:00', to: '20:00:00' },
      '8pm-11pm': { from: '20:00:00', to: '23:00:00' }
    }

    const timeRange = timeRangeMap[data.campaignSettings.timeRange] || { from: '', to: '' }

    const campaignDetails = {
      personas: personas,
      productServiceDescription: data.campaignDetails.productServiceDescription,
      purpose: data.campaignDetails.purpose,
      productServiceName: data.campaignDetails.productServiceName,
      productService: data.campaignDetails.productService,
      approach: data.campaignDetails.approach,
      targetCompanyProductService: data.campaignDetails.targetCompanyProductService,
      pricePerYearUSD: data.campaignDetails.pricePerYearUSD,
      jobTitles: [],
      painPoints: data.campaignDetails.painPoints.map((p: any) => p.point),
      keyFeatures: data.campaignDetails.keyFeatures.map((kf: any) => kf.feature),
      proofPoints: data.campaignDetails.proofPoints.map((pp: any) => pp.proof)
    }

    const campaignSettings = {
      _allowSendingFrom: timeRange.from,
      _allowSendingTo: timeRange.to,
      followups: data.campaignSettings.followups.map((f: any, i: number) => ({
        order: i + 1,
        daysAfter: f.type
      })),
      dayOfWeek: data.campaignSettings.dayOfWeek.map((day: string) => {
        const dayMap: { [key: string]: number } = {
          monday: 1,
          tuesday: 2,
          wednesday: 3,
          thursday: 4,
          friday: 5,
          saturday: 6,
          sunday: 7
        }
        return dayMap[day]
      })
    }

    const searchParameters = {
      keywords: data.searchParameters.keywords,
      locations: data.searchParameters.locations,
      leadPerCompany: data.searchParameters.leadPerCompany,
      numEmployeesRange: { minimum: 0, maximum: 0 }
    }

    if (data.searchParameters.employeeRange && data.searchParameters.employeeRange.length > 0) {
      const rangeString = data.searchParameters.employeeRange[data.searchParameters.employeeRange.length - 1]
      const [min, max] = rangeString.split('-').map((num: string) => parseInt(num.replace(/\D/g, ''), 10))
      searchParameters.numEmployeesRange.minimum = min
      searchParameters.numEmployeesRange.maximum = max
    }

    return {
      campaign: data.campaign,
      campaignDetails: campaignDetails,
      campaignSettings: campaignSettings,
      searchParameters: searchParameters
    }
  }

  const [created, setCreated] = useState<boolean | null>(null) // Track success or failure

  const handleSubmit = async () => {
    try {
      const transformedPayload = transformToRequiredPayload(campaignData)
      const response = await createCampaign(transformedPayload)
      if (response.success) {
        console.log('Campaign created successfully')
        setCreated(true)
        router.push('/campaignV2/')
      } else {
        setCreated(false)
        console.error('Failed to create campaign')
      }
    } catch (error) {
      setCreated(false)
      console.error('Error creating campaign:', error)
    }
  }

  return (
    <Box sx={{ bgcolor: theme.palette.background.paper, minHeight: '100vh', py: 6 }}>
      <Container maxWidth='md'>
        <Card>
          <CardContent
            sx={{
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
              color: 'white',
              p: 3,
              mb: 7
            }}
          >
            <Typography variant='h4' align='center' sx={{ mb: 2 }}>
              Create Your Campaign
            </Typography>
          </CardContent>

          <CardContent sx={{ p: 4 }}>
            <Stepper
              activeStep={activeStep}
              alternativeLabel={!isMobile}
              orientation={isMobile ? 'vertical' : 'horizontal'}
              sx={{ mb: 5 }}
            >
              {steps.map((label, index) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>

            {created === true && (
              <Alert severity='success' sx={{ mb: 2 }}>
                <AlertTitle>Success</AlertTitle>
                Campaign has been created successfully!
              </Alert>
            )}

            {created === false && (
              <Alert severity='error' sx={{ mb: 2 }}>
                <AlertTitle>Error</AlertTitle>
                There was an error creating the campaign. Please try again.
              </Alert>
            )}

            {activeStep === 0 && <Step1 campaignData={campaignData} onUpdate={handleDataUpdate} />}
            {activeStep === 1 && <Step2 campaignData={campaignData} onUpdate={handleDataUpdate} />}
            {activeStep === 2 && <Step3 campaignData={campaignData} onUpdate={handleDataUpdate} />}
            {activeStep === 3 && <Step4 onSubmit={handleSubmit} campaignData={[]} />}

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 5 }}>
              <Button
                onClick={handleBack}
                disabled={activeStep <= 0}
                startIcon={<ChevronLeft size={18} />}
                sx={{
                  color: theme.palette.primary.main,
                  '&:disabled': { color: theme.palette.grey[400] },
                  '&:hover': { bgcolor: 'white', color: theme.palette.primary.main },
                  padding: '6px 16px'
                }}
              >
                Back
              </Button>
              {activeStep === steps.length - 1 ? (
                <Button
                  variant='contained'
                  onClick={handleSubmit}
                  sx={{
                    bgcolor: theme.palette.primary.main,
                    '&:hover': { bgcolor: theme.palette.primary.dark }
                  }}
                >
                  Submit
                </Button>
              ) : (
                <Button
                  variant='contained'
                  onClick={handleNext}
                  endIcon={<ChevronRight size={18} />}
                  sx={{
                    bgcolor: theme.palette.primary.main,
                    '&:hover': { bgcolor: theme.palette.primary.dark }
                  }}
                >
                  Next
                </Button>
              )}
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  )
}

export default CreateCampaignForm
