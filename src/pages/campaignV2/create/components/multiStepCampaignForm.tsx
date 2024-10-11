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
  CircularProgress // Add this import
} from '@mui/material'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Step1 from './step1'
import Step2 from './step2'
import Step3 from './step3'
import Step4 from './step4'
import { createCampaign, generateEmail, GenerateEmailPayload, GenerateEmailResponse } from 'src/services/campaignV2/campaignV2.service'
import { useTheme } from '@mui/material/styles'
import { useRouter } from 'next/router'
import { CreateCampaignPayload, CampaignSettings } from 'src/services/campaignV2/campaignV2.service'

const steps = ['Campaign Details', 'Set Offer', 'Settings', 'Review & Submit']

interface Feature {
  feature: string
  painPoint: string
  personas: string[]
}

const CreateCampaignForm: React.FC = () => {
  const theme = useTheme()
  const [activeStep, setActiveStep] = useState(0)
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
        daysAfter: f.type === 'custom' ? parseInt(f.customValue, 10) : parseInt(f.type, 10)
      })),
      dayOfWeek: data.campaignSettings.dayOfWeek.map((day: string) => {
        const dayMap: { [key: string]: number } = {
          monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6, sunday: 7
        }
        return dayMap[day]
      })
    }

    const searchParameters = {
      keywords: data.searchParameters.keywords,
      locations: data.searchParameters.locations,
      leadPerCompany: data.searchParameters.leadPerCompany,
      numEmployeesRange: data.searchParameters.numEmployeesRange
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

  const handleSubmit = async () => {
    setIsLoading(true)
    try {
      const transformedPayload = transformToRequiredPayload(campaignData)
      const response = await createCampaign(transformedPayload)
      if (response.success) {
        console.log('Campaign created successfully')
        const campaignId = response.data.campaignId

        // Generate email with the new campaign ID
        const emailPayload: GenerateEmailPayload = {
          name: currentBot,
          saveCheckpoint: true,
          campaignId: campaignId,
          instructions: [
            { type: 'subject', order: 0, instruction: '' },
            { type: 'email', order: 0, instruction: '' },
            ...campaignData.campaignSettings.followups.map((_, index) => ({
              type: 'followup' as const,
              order: index + 1,
              instruction: ''
            }))
          ]
        }

        const emailResponse: GenerateEmailResponse = await generateEmail(emailPayload)
        if (emailResponse.success) {
          console.log('Email generated successfully:', emailResponse.data)
          // Handle the email response as needed
        } else {
          console.error('Failed to generate email')
        }
      } else {
        console.error('Failed to create campaign')
      }
    } catch (error) {
      console.error('Error creating campaign or generating email:', error)
    } finally {
      setIsLoading(false)
      router.push('/campaignV2')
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

            {activeStep === 0 && <Step1 campaignData={campaignData} onUpdate={handleDataUpdate} />}
            {activeStep === 1 && <Step2 campaignData={campaignData} onUpdate={handleDataUpdate} />}
            {activeStep === 2 && <Step3 campaignData={campaignData} onUpdate={handleDataUpdate} />}
            {activeStep === 3 && (
              <Step4
                onSubmit={handleSubmit}
                campaignData={campaignData}
                setCurrentBot={setCurrentBot}
                setCurrentPrompt={setCurrentPrompt}
                isLoading={isLoading} // Pass isLoading to Step4
              />
            )}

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