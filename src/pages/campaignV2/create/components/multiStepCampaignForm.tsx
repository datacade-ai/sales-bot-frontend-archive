import React, { useState, useEffect, useRef } from 'react'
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
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert
} from '@mui/material'
import { ChevronLeft, ChevronRight, ArrowRight, ArrowLeft, SendHorizonal } from 'lucide-react'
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
import { campaignStorage } from 'src/utils/localStorage'

// const steps = ['Campaign Details', 'Set Offer', 'Settings', 'Review & Submit']
const steps = ['ICP', 'Set Offer', 'Campaign Settings', 'Approach Definition', 'Launch']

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

// Add these interfaces at the top of the file
interface CampaignState {
  campaign: {
    name: string
  }
  campaignDetails: {
    personas: any[]
    productServiceDescription: string
    purpose: string
    productServiceName: string
    productService: 'product' | 'service'
    approach: string
    targetCompanyProductService: 'product' | 'service'
    pricePerYearUSD: number
    jobTitles: string[]
    keyFeatures: Feature[]
    proofPoints: { proof: string; personas: string[] }[]
    toneId: number
    personalityId: number
    languageId: number
    instructions: GenerateEmailInstruction[],
    leadsPerDay: number
  }
  campaignSettings: {
    allowSendingFrom: string
    allowSendingTo: string
    followups: { order: number; daysAfter: number }[]
    dayOfWeek: string[]
  }
  searchParameters: {
    keywords: string[]
    locations: string[]
    leadPerCompany: number
    industries: string[]
    numEmployeesRange: {
      minimum: number
      maximum: number
    }
  }
}

interface StepRef {
  validateForm: () => boolean
  updateFields: (data: any) => void
}

// Add this helper function at the top of the file
const isDraftEmpty = (draft: any): boolean => {
  if (!draft) return true

  // Helper function to check if a value is effectively empty
  const isEmptyValue = (value: any): boolean => {
    if (Array.isArray(value)) {
      return value.length === 0 || value.every(isEmptyValue)
    }
    if (typeof value === 'object' && value !== null) {
      return Object.values(value).every(isEmptyValue)
    }
    if (typeof value === 'string') {
      return value.trim() === ''
    }
    if (typeof value === 'number') {
      return false // Consider numbers as non-empty
    }
    return !value
  }

  // Check campaign details
  const hasCampaignDetails = !isEmptyValue(draft.campaignDetails) && (
    draft.campaignDetails?.purpose?.trim() ||
    draft.campaignDetails?.productServiceName?.trim() ||
    draft.campaignDetails?.productServiceDescription?.trim() ||
    (draft.campaignDetails?.keyFeatures || []).some((f: any) => 
      f.feature?.trim() || f.painPoint?.trim() || f.personas?.length
    ) ||
    (draft.campaignDetails?.proofPoints || []).some((p: any) => 
      p.proof?.trim() || p.personas?.length
    )
  )

  // Check search parameters
  const hasSearchParams = !isEmptyValue(draft.searchParameters) && (
    (draft.searchParameters?.industries || []).length > 0 ||
    (draft.searchParameters?.keywords || []).length > 0 ||
    (draft.searchParameters?.locations || []).length > 0 ||
    (draft.searchParameters?.fundingStages || []).length > 0 ||
    (draft.searchParameters?.numEmployeesRange?.minimum !== 1 ||
     draft.searchParameters?.numEmployeesRange?.maximum !== 5000)
  )

  // Check campaign settings
  const hasCampaignSettings = !isEmptyValue(draft.campaignSettings) && (
    draft.campaignSettings?.allowSendingFrom?.trim() ||
    draft.campaignSettings?.allowSendingTo?.trim() ||
    (draft.campaignSettings?.dayOfWeek || []).length > 0 ||
    (draft.campaignSettings?.followups || []).some((f: any) => f.days > 0)
  )

  return !(hasCampaignDetails || hasSearchParams || hasCampaignSettings)
}

const CreateCampaignForm: React.FC = () => {
  const theme = useTheme()
  const [activeTab, setActiveTab] = useState(0) // Tabs state instead of stepper
  const [campaignData, setCampaignData] = useState<CampaignState>({
    campaign: { name: '' },
    campaignDetails: {
      personas: [],
      productServiceDescription: '',
      purpose: '',
      productServiceName: '',
      productService: 'product',
      approach: 'direct',
      targetCompanyProductService: 'product',
      pricePerYearUSD: 0,
      jobTitles: [],
      keyFeatures: [],
      proofPoints: [{ proof: '', personas: [] }],
      toneId: 1,
      personalityId: 1,
      languageId: 1,
      instructions: [],
      leadsPerDay: 20
    },
    campaignSettings: {
      allowSendingFrom: '',
      allowSendingTo: '',
      followups: [],
      dayOfWeek: []
    },
    searchParameters: {
      keywords: [],
      locations: [],
      leadPerCompany: 0,
      industries: [],
      numEmployeesRange: {
        minimum: 0,
        maximum: 1000
      }
    }
  })

  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const [unlockedTabs, setUnlockedTabs] = useState<number[]>([0]) // Track unlocked tabs

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    if (unlockedTabs.includes(newValue)) {
      setActiveTab(newValue)
    }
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
    const personas = data.campaignDetails.personas.map((persona: any) => {
      const personaFeatures = data.campaignDetails.keyFeatures
        .filter((feature: Feature) => feature.personas.includes(persona.title))
        .map((feature: Feature) => feature.feature)

      const personaPainPoints = data.campaignDetails.keyFeatures
        .filter((feature: Feature) => feature.personas.includes(persona.title))
        .map((feature: Feature) => feature.painPoint)

      const personaProofPoints = data.campaignDetails.proofPoints
        .filter((proof: any) => proof.personas.includes(persona.title))
        .map((proof: any) => proof.proof)

      return {
        name: persona.title,
        jobTitles: persona.jobFunction,
        seniority: persona.seniority,
        painPoints: personaPainPoints,
        keyFeatures: personaFeatures,
        proofPoints: personaProofPoints
      }
    })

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
      proofPoints: data.campaignDetails.proofPoints.map((pp: any) => pp.proof),
      toneId: data.campaignDetails.toneId || 1,
      personalityId: data.campaignDetails.personalityId || 1,
      languageId: data.campaignDetails.languageId || 1,
      instructions: data.campaignDetails.instructions || [],
      leadsPerDay:data.campaignDetails.leadsPerDay || 20
    }

    const campaignSettings: CampaignSettings = {
      allowSendingFrom: data.campaignSettings.allowSendingFrom || '',
      allowSendingTo: data.campaignSettings.allowSendingTo || '',
      followups: data.campaignSettings.followups
        .filter((f: any) => f.days > 0)
        .map((f: any, i: number) => ({
          order: i + 1,
          daysAfter: f.days
        })),
      dayOfWeek: (data.campaignSettings.dayOfWeek || []).map((day: string) => {
        const dayMap: { [key: string]: number } = {
          sunday: 0,
          monday: 1,
          tuesday: 2,
          wednesday: 3,
          thursday: 4,
          friday: 5,
          saturday: 6
        }
        return dayMap[day.toLowerCase()]
      })
    }

    const searchParameters = {
      keywords: [...(data.searchParameters.industries || []), ...(data.searchParameters.keywords || [])],
      locations: data.searchParameters.locations,
      leadPerCompany: data.searchParameters.leadPerCompany,
      numEmployeesRange: data.searchParameters.numEmployeesRange || {
        minimum: 1,
        maximum: 5000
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

  // Add this useEffect for initial data loading
  useEffect(() => {
    const savedData = campaignStorage.load()
    if (savedData && !isDraftEmpty(savedData)) {
      setSavedDraft(savedData)
      setShowDraftDialog(true)
    } else {
      // If draft is empty or invalid, clear it
      campaignStorage.clear()
    }
  }, [])

  // Modify your existing handleUpdate function
  const handleUpdate = (data: Partial<any>) => {
    const updatedData = {
      ...campaignData,
      ...data
    }
    setCampaignData(updatedData)
    campaignStorage.save(updatedData)
  }

  const handleSubmit = async () => {
    // Get the Step5 ref
    const step5Ref = stepRefs.current[4]; // Index 4 is Step5
    
    // Validate Step5 first
    if (!step5Ref?.current) {
      console.error('Step5 ref not found');
      return;
    }

    // Run validation - hasErrors is true when there are errors
    const hasErrors = step5Ref.current.validateForm();
    
    // Debug logs
    console.log('Campaign Data:', campaignData);
    console.log('Validation result (hasErrors):', hasErrors);

    // IMPORTANT: Changed the condition - proceed if there are NO errors
    if (!hasErrors) {
      try {
        setIsLoading(true);
        
        // Transform the campaign data into the required format
        const payload: CreateCampaignPayload = {
          campaign: {
            name: campaignData.campaign.name.trim()
          },
          campaignDetails: {
            // Fix the personas mapping
            personas: campaignData.campaignDetails.personas.map((persona: any) => {
              // Get all features/pain points where this persona is included
              const relevantFeatures = campaignData.campaignDetails.keyFeatures.filter((feature: any) => 
                feature.personas.includes(persona.title)
              );

              // Get all proof points where this persona is included
              const relevantProofPoints = campaignData.campaignDetails.proofPoints.filter((proof: any) => 
                proof.personas.includes(persona.title)
              );

              return {
                name: persona.title,
                jobTitles: persona.jobFunction,
                seniority: persona.seniority,
                // Map pain points and features separately
                painPoints: relevantFeatures.map(feature => feature.painPoint),
                keyFeatures: relevantFeatures.map(feature => feature.feature),
                proofPoints: relevantProofPoints.map(proof => proof.proof)
              };
            }),
            productServiceDescription: campaignData.campaignDetails.productServiceDescription,
            purpose: campaignData.campaignDetails.purpose,
            productServiceName: campaignData.campaignDetails.productServiceName,
            productService: campaignData.campaignDetails.productService,
            approach: campaignData.campaignDetails.approach,
            targetCompanyProductService: campaignData.campaignDetails.targetCompanyProductService,
            pricePerYearUSD: campaignData.campaignDetails.pricePerYearUSD,
            jobTitles: campaignData.campaignDetails.jobTitles,
            // Include all pain points and features at the campaign level
            painPoints: campaignData.campaignDetails.keyFeatures.map((feature: any) => feature.painPoint),
            keyFeatures: campaignData.campaignDetails.keyFeatures.map((feature: any) => feature.feature),
            proofPoints: campaignData.campaignDetails.proofPoints.map((pp: any) => pp.proof),
            toneId: campaignData.campaignDetails.toneId || 1,
            personalityId: campaignData.campaignDetails.personalityId || 1,
            languageId: campaignData.campaignDetails.languageId || 1,
            instructions: campaignData.campaignDetails.instructions || [],
            leadsPerDay: campaignData.campaignDetails.leadsPerDay || 20
          },
          campaignSettings: {
            allowSendingFrom: campaignData.campaignSettings.allowSendingFrom || '',
            allowSendingTo: campaignData.campaignSettings.allowSendingTo || '',
            followups: campaignData.campaignSettings.followups
              .filter((f: any) => f.days > 0)
              .map((followup: any, index: number) => ({
                order: index + 1,
                daysAfter: followup.days
              })),
            dayOfWeek: (campaignData.campaignSettings.dayOfWeek || []).map((day: string) => {
              const dayMap: { [key: string]: number } = {
                monday: 1,
                tuesday: 2,
                wednesday: 3,
                thursday: 4,
                friday: 5,
                saturday: 6,
                sunday: 0
              }
              return dayMap[day.toLowerCase()]
            })
          },
          searchParameters: {
            keywords: [
              ...(campaignData.searchParameters.industries),
              ...(campaignData.searchParameters.keywords)
            ],
            locations: campaignData.searchParameters.locations,
            leadPerCompany: campaignData.searchParameters.leadPerCompany || 0,
            numEmployeesRange: campaignData.searchParameters.numEmployeesRange || {
              minimum: 1,
              maximum: 5000
            }
          }
        };

        console.log('Submitting campaign with payload:', payload);
        const response = await createCampaign(payload);
        console.log('Campaign created:', response);
        if (response.data.campaignId) {
          router.push(`/campaignV2/campaignDetails/${response.data.campaignId}/?parentId=${response.data.campaignId}`);
        }

        // Clear storage after successful submission
        campaignStorage.clear();
      } catch (error) {
        console.error('Error creating campaign:', error);
      } finally {
        setIsLoading(false);
      }
    } else {
      console.log('Validation failed, not submitting');
    }
  };

  const handleAISettingsUpdate = (settings: {
    toneId: number
    personalityId: number
    languageId: number
    instructions: GenerateEmailInstruction[]
  }) => {
    setCampaignData(prev => ({
      ...prev,
      campaignDetails: {
        ...prev.campaignDetails,
        toneId: settings.toneId,
        personalityId: settings.personalityId,
        languageId: settings.languageId,
        instructions: settings.instructions
      }
    }))
  }

  const stepRefs = useRef<React.RefObject<StepRef>[]>([
    React.createRef<StepRef>(),
    React.createRef<StepRef>(),
    React.createRef<StepRef>(),
    React.createRef<StepRef>(),
    React.createRef<StepRef>()
  ])

  const handleNext = () => {
    const currentStepRef = stepRefs.current[activeTab]
    
    // Add debug logging
    console.log('Validating step:', activeTab)
    
    // Important: Check if the ref exists AND if validateForm returns false (valid)
    if (!currentStepRef?.current?.validateForm()) {
      // Save to localStorage before proceeding
      campaignStorage.save(campaignData)
      
      const nextTab = activeTab + 1
      setActiveTab(nextTab)

      if (nextTab <= 3 && !unlockedTabs.includes(nextTab)) {
        setUnlockedTabs(prev => [...prev, nextTab])
      }
      if (nextTab === 3) {
        setUnlockedTabs([0, 1, 2, 3, 4])
      }
    }
  }

  // Add cleanup on component unmount (optional)
  useEffect(() => {
    return () => {
      // Optionally save current state when component unmounts
      if (campaignData) {
        campaignStorage.save(campaignData)
      }
    }
  }, [campaignData])

  // Add new state for dialog
  const [showDraftDialog, setShowDraftDialog] = useState(false)
  const [savedDraft, setSavedDraft] = useState<any>(null)

  // Add handlers for dialog actions
  const handleUseDraft = () => {
    if (savedDraft) {
      // Update main campaign data
      setCampaignData(savedDraft)
      
      // Delay the validation until after state updates are complete
      setTimeout(() => {
        // Update each step's state through their refs
        stepRefs.current.forEach((ref, index) => {
          if (ref?.current?.updateFields) {
            ref.current.updateFields(savedDraft)
          }
        })
        
        // Force a validation check after populating fields
        const currentStepRef = stepRefs.current[activeTab]
        if (currentStepRef?.current?.validateForm) {
          currentStepRef.current.validateForm()
        }
      }, 0)
    }
    setShowDraftDialog(false)
  }

  const handleDiscardDraft = () => {
    campaignStorage.clear()
    setShowDraftDialog(false)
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
                  <StyledTab
                    key={index}
                    label={label}
                    disabled={!unlockedTabs.includes(index)}
                    sx={{
                      opacity: unlockedTabs.includes(index) ? 1 : 0.5,
                      cursor: unlockedTabs.includes(index) ? 'pointer' : 'not-allowed'
                    }}
                  />
                ))}
              </Tabs>
            </div>
            {/* Render content based on the selected tab */}
            {activeTab === 0 && (
              <Step1 
                ref={stepRefs.current[0]}
                campaignData={campaignData} 
                onUpdate={handleDataUpdate} 
              />
            )}
            {activeTab === 1 && (
              <Step2 
                ref={stepRefs.current[1]}
                campaignData={campaignData} 
                onUpdate={handleDataUpdate} 
              />
            )}
            {activeTab === 2 && (
              <Step3 
                ref={stepRefs.current[2]}
                campaignData={campaignData} 
                onUpdate={handleDataUpdate} 
              />
            )}
            {activeTab === 3 && (
              <Step4
                onSubmit={handleSubmit}
                campaignData={campaignData}
                setCurrentBot={setCurrentBot}
                setCurrentPrompt={setCurrentPrompt}
                setCurrentInstructions={setCurrentInstructions}
                numberOfFollowUps={campaignData.campaignSettings?.followups?.length || 1}
                onAISettingsUpdate={handleAISettingsUpdate}
              />
            )}
            {activeTab === 4 && (
              <Step5
                ref={stepRefs.current[4]}
                onSubmit={handleSubmit}
                campaignData={campaignData}
                setCurrentBot={setCurrentBot}
                setCurrentPrompt={setCurrentPrompt}
                setCurrentInstructions={setCurrentInstructions}
                onUpdate={handleDataUpdate}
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
              disabled={isLoading}
              sx={{
                py: 1,
                px: 6,
                color: theme.palette.primary.white,
                background: 'none',
                backgroundColor: theme.palette.primary.main,
                borderRadius: 50,
                '&:hover': { 
                  bgcolor: theme.palette.primary.dark 
                },
                '&:disabled': {
                  bgcolor: 'rgba(0, 0, 0, 0.12)',
                  color: 'rgba(0, 0, 0, 0.26)'
                }
              }}
              endIcon={isLoading ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <SendHorizonal size={20} />
              )}
            >
              {isLoading ? 'Submitting...' : 'Submit'}
            </Button>
          ) : (
            <Button
              variant='contained'
              onClick={handleNext}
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
      {/* Add Dialog component */}
      <Dialog
        open={showDraftDialog}
        onClose={() => setShowDraftDialog(false)}
        aria-labelledby="draft-dialog-title"
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '12px',
            p: 2,
            bgcolor: '#FFFFFF'
          }
        }}
      >
        <DialogTitle id="draft-dialog-title" sx={{ pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography 
              variant="h6" 
              sx={{ 
                color: '#344054',
                fontSize: '18px',
                fontWeight: 600
              }}
            >
              Saved Draft Found
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ 
            color: '#667085',
            fontSize: '14px'
          }}>
            We found a saved draft of your campaign. Would you like to continue where you left off?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 3 }}>
          <Button
            onClick={handleDiscardDraft}
            variant="outlined"
            sx={{
              textTransform: 'none',
              borderRadius: '50px',
              px: 4,
              py: 1,
              border: '1px solid #D0D5DD',
              color: '#344054',
              bgcolor: '#FFFFFF',
              '&:hover': {
                border: '1px solid #D0D5DD',
                bgcolor: '#F9FAFB'
              }
            }}
          >
            Start New
          </Button>
          <Button
            onClick={handleUseDraft}
            variant="contained"
            sx={{
              textTransform: 'none',
              borderRadius: '50px',
              px: 4,
              py: 1,
              bgcolor: '#7F56D9',
              color: '#FFFFFF',
              '&:hover': {
                bgcolor: '#6941C6'
              }
            }}
          >
            Use Draft
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default CreateCampaignForm
