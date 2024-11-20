import React, { useState, useEffect, useRef, use } from 'react'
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
import { ArrowRight, ArrowLeft } from 'lucide-react'
import EditStep1 from './Editstep1'
import EditStep2 from './Editstep2'
import EditStep3 from './Editstep3'
import EditStep4 from './Editstep4'
import EditStep5 from './Editstep5'
import {
  createCampaign,
  getCampaignById,
  updateCampaign,
  UpdateCampaignPayload
} from 'src/services/campaignV2/campaignV2.service'
import { useTheme } from '@mui/material/styles'
import { useRouter } from 'next/router'
import { CreateCampaignPayload } from 'src/services/campaignV2/campaignV2.service'
import { GenerateEmailInstruction } from 'src/services/campaignV2/campaignV2.service'
import { styled } from '@mui/material/styles'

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
    instructions: GenerateEmailInstruction[]
    leadsPerDay: number
  }
  campaignSettings: {
    allowSendingFrom: string
    allowSendingTo: string
    followups: { order: number; daysAfter: number; }[]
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

interface ApproachInstruction {
  type: 'subject' | 'email' | 'followup'
  order: number
  instruction: string
}

interface Persona {
  id: number
  name: string
  jobTitles: string[]
  seniority: string[]
  painPoints: string[]
  keyFeatures: string[]
  proofPoints?: string[]
  baseColumn: {
    userOrganizationId: number | null
  }
}

interface Followup {
  order: number
  daysAfter: number
}

interface NumEmployeesRange {
  minimum: number
  maximum: number
}

interface CampaignV2 {
  id: number
  parentId?: number
  createdAt: string
  updatedAt: string
  name: string
  status: string
  isActive: boolean
  approachInstructions: ApproachInstruction[]
  productServiceDescription: string
  purpose: string
  productServiceName: string
  productService: 'product' | 'service'
  approach: string
  targetCompanyProductService: 'product' | 'service'
  pricePerYearUSD: number
  jobTitles: string[]
  proofPoints: string[]
  allowSendingFrom: string
  allowSendingTo: string
  followups: Followup[]
  dayOfWeek: number[]
  keywords: string[]
  locations: string[]
  leadPerCompany: number
  numEmployeesRange: NumEmployeesRange
  leadsPerDay: number
  toneId: number
  personalityId: number
  languageId: number
  personas: Persona[]
}

const EditMultiStepCampaignForm: React.FC = () => {
  // 1. All hooks first
  const theme = useTheme()
  const router = useRouter()
  const { id } = router.query
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  // 2. All state declarations
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState(0)
  const [campaign, setCampaign] = useState<any>(null)
  const [unlockedTabs, setUnlockedTabs] = useState<number[]>([0, 1, 2, 3, 4])
  const [currentBot, setCurrentBot] = useState('')
  const [currentPrompt, setCurrentPrompt] = useState('')
  const [currentInstructions, setCurrentInstructions] = useState<GenerateEmailInstruction[]>([])
  const [followupsCount, setFollowupsCount] = useState(1)
  const [campaignData, setCampaignData] = useState<CampaignState>({
    campaign: campaign?.name,
    campaignDetails: {
      personas: [],
      productServiceDescription: '',
      purpose: '',
      productServiceName: '',
      productService: 'product',
      approach: '',
      targetCompanyProductService: 'product',
      pricePerYearUSD: 0,
      jobTitles: [],
      keyFeatures: [],
      proofPoints: [],
      toneId: 0,
      personalityId: 0,
      languageId: 0,
      instructions: [],
      leadsPerDay: 0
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
        maximum: 0
      }
    }
  })
  const [currentStep, setCurrentStep] = useState(0)
  const [parentId, setParentId] = useState<number | null>(null)

  // 3. All refs
  const step1Ref = useRef<{ validateForm: () => boolean }>(null)
  const step2Ref = useRef<{ validateForm: () => boolean }>(null)
  const step3Ref = useRef<{ validateForm: () => boolean }>(null)

  // 4. All useEffect hooks grouped together
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [activeTab])

  useEffect(() => {
    if (campaignData?.campaignSettings?.followups) {
      const currentFollowupsCount = campaignData.campaignSettings.followups.length - 1
      
      // Don't clean up instructions here, just update the count
      setFollowupsCount(currentFollowupsCount)
      
      // Ensure instructions are properly synchronized with followups
      if (campaignData.campaignDetails?.instructions) {
        const validInstructions = campaignData.campaignDetails.instructions.filter(instruction => 
          instruction.instruction.trim() !== '' && 
          (instruction.type !== 'followup' || instruction.order <= currentFollowupsCount)
        )
        
        setCampaignData(prev => ({
          ...prev,
          campaignDetails: {
            ...prev.campaignDetails,
            instructions: validInstructions
          }
        }))
        
        // Also update currentInstructions to maintain consistency
        setCurrentInstructions(validInstructions)
      }
    }
  }, [campaignData?.campaignSettings?.followups])

  useEffect(() => {
    const fetchCampaign = async () => {
      if (id) {
        try {
          setIsLoading(true)
          const response = await getCampaignById(Number(id))
          const campaign = response as unknown as CampaignV2

          // Create a map of all feature-pain point pairs from all personas
          const featurePainPointPairs: Feature[] = []

          // Process each persona's features and pain points
          campaign.personas.forEach((persona: Persona) => {
            // Combine features and pain points as pairs
            const maxLength = Math.max(persona.keyFeatures?.length || 0, persona.painPoints?.length || 0)

            for (let i = 0; i < maxLength; i++) {
              const feature = persona.keyFeatures?.[i] || ''
              const painPoint = persona.painPoints?.[i] || ''

              // Check if this pair already exists
              const existingPairIndex = featurePainPointPairs.findIndex(
                pair => pair.feature === feature && pair.painPoint === painPoint
              )

              if (existingPairIndex === -1) {
                // Add new pair with the current persona
                featurePainPointPairs.push({
                  feature,
                  painPoint,
                  personas: [persona.name]
                })
              } else {
                // Add persona to existing pair if not already included
                if (!featurePainPointPairs[existingPairIndex].personas.includes(persona.name)) {
                  featurePainPointPairs[existingPairIndex].personas.push(persona.name)
                }
              }
            }
          })

          // Update how instructions are initialized
          const initialInstructions = (campaign.approachInstructions || [])
            .filter(instruction => {
              if (instruction.type === 'followup') {
                const followupsLength = campaign.followups?.length || 0
                return instruction.instruction.trim() !== '' && instruction.order <= followupsLength
              }
              return instruction.instruction.trim() !== ''
            })
            .map((instruction: ApproachInstruction) => ({
              type: instruction.type,
              order: instruction.order,
              instruction: instruction.instruction
            }))

          // Set the followups count before setting instructions
          const currentFollowupsCount = campaign.followups?.length || 0
          setFollowupsCount(currentFollowupsCount)

          // Update both current instructions and campaign data
          setCurrentInstructions(initialInstructions)
          
          // Update campaignData with the filtered instructions
          const transformedData = {
            campaign: {
              name: campaign.name
            },
            campaignDetails: {
              personas: (campaign.personas || []).map((persona: Persona) => ({
                title: persona.name,
                jobFunction: persona.jobTitles || [],
                seniority: persona.seniority || []
              })),
              productServiceDescription: campaign.productServiceDescription || '',
              purpose: campaign.purpose || '',
              productServiceName: campaign.productServiceName || '',
              productService: campaign.productService || 'product',
              approach: campaign.approach || '',
              targetCompanyProductService: campaign.targetCompanyProductService || 'product',
              pricePerYearUSD: campaign.pricePerYearUSD || 0,
              jobTitles: campaign.jobTitles || [],
              // Use the constructed feature-pain point pairs
              keyFeatures: featurePainPointPairs,
              proofPoints: (campaign.proofPoints || []).map((proof: string) => ({
                proof,
                personas: (campaign.personas || []).map((p: Persona) => p.name)
              })),
              toneId: campaign.toneId || 1,
              personalityId: campaign.personalityId || 1,
              languageId: campaign.languageId || 1,
              instructions: initialInstructions,
              leadsPerDay: campaign.leadsPerDay || 20
            },
            campaignSettings: {
              allowSendingFrom: campaign.allowSendingFrom || '',
              allowSendingTo: campaign.allowSendingTo || '',
              followups: [
                { order: 0, daysAfter: 0 },
                ...(campaign.followups || []).map((followup: Followup) => ({
                  order: followup.order,
                  daysAfter: followup.daysAfter,
                }))
              ],
              dayOfWeek: (campaign.dayOfWeek || []).map((day: number) => {
                const dayMap: { [key: number]: string } = {
                  1: 'monday',
                  2: 'tuesday',
                  3: 'wednesday',
                  4: 'thursday',
                  5: 'friday',
                  6: 'saturday',
                  0: 'sunday'
                }
                return dayMap[day] || ''
              })
            },
            searchParameters: {
              keywords: campaign.keywords?.slice(0, Math.ceil(campaign.keywords.length / 2)) || [],
              locations: campaign.locations || [],
              leadPerCompany: campaign.leadPerCompany || 0,
              industries: campaign.keywords?.slice(Math.ceil(campaign.keywords.length / 2)) || [],
              numEmployeesRange: {
                minimum: campaign.numEmployeesRange?.minimum || 0,
                maximum: campaign.numEmployeesRange?.maximum || 0
              }
            }
          }

          console.log('Transformed Data:', transformedData)
          setCampaignData(transformedData)
          setCampaign(campaign)

          // Store the parentId from the API response
          setParentId(campaign.parentId || null)
        } catch (error) {
          console.error('Error fetching campaign:', error)
        } finally {
          setIsLoading(false)
        }
      }
    }
    fetchCampaign()
  }, [id])

  // 5. Loading state
  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          bgcolor: theme.palette.primary.white
        }}
      >
        <CircularProgress />
      </Box>
    )
  }

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    if (unlockedTabs.includes(newValue)) {
      setActiveTab(newValue)
      setCurrentStep(newValue)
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

  const handleSubmit = async () => {
    try {
      const updatePayload: UpdateCampaignPayload = {
        parentId: Number(parentId),
        campaign: {
          campaign: {
            name: campaign?.name || ''
          },
          campaignDetails: {
            personas: campaignData.campaignDetails.personas.map((persona: any) => ({
              name: persona.title,
              jobTitles: persona.jobFunction,
              seniority: persona.seniority,
              painPoints: campaignData.campaignDetails.keyFeatures
                .filter((feature: any) => feature.personas.includes(persona.title))
                .map((feature: any) => feature.painPoint),
              keyFeatures: campaignData.campaignDetails.keyFeatures
                .filter((feature: any) => feature.personas.includes(persona.title))
                .map((feature: any) => feature.feature),
              proofPoints: campaignData.campaignDetails.proofPoints
                .filter((proof: any) => proof.personas.includes(persona.title))
                .map((proof: any) => proof.proof)
            })),
            productServiceDescription: campaignData.campaignDetails.productServiceDescription,
            purpose: campaignData.campaignDetails.purpose,
            productServiceName: campaignData.campaignDetails.productServiceName,
            productService: campaignData.campaignDetails.productService,
            approach: campaignData.campaignDetails.approach,
            targetCompanyProductService: campaignData.campaignDetails.targetCompanyProductService,
            pricePerYearUSD: campaignData.campaignDetails.pricePerYearUSD,
            jobTitles: campaignData.campaignDetails.jobTitles,
            painPoints: campaignData.campaignDetails.keyFeatures.map((feature: any) => feature.painPoint),
            keyFeatures: campaignData.campaignDetails.keyFeatures.map((feature: any) => feature.feature),
            proofPoints: campaignData.campaignDetails.proofPoints.map((proof: any) => proof.proof),
            toneId: campaignData.campaignDetails.toneId,
            personalityId: campaignData.campaignDetails.personalityId,
            languageId: campaignData.campaignDetails.languageId,
            instructions: campaignData.campaignDetails.instructions,
            leadsPerDay: campaignData.campaignDetails.leadsPerDay
          },
          campaignSettings: {
            allowSendingFrom: campaignData.campaignSettings.allowSendingFrom,
            allowSendingTo: campaignData.campaignSettings.allowSendingTo,
            followups: campaignData.campaignSettings.followups
              .slice(1) // Remove the initial email
              .map((followup: any, index: number) => ({
                order: index + 1,
                daysAfter: followup.daysAfter || followup.days,
                days: followup.daysAfter
              })),
            dayOfWeek: campaignData.campaignSettings.dayOfWeek.map((day: string) => {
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
            keywords: campaignData.searchParameters.keywords,
            locations: campaignData.searchParameters.locations,
            leadPerCompany: campaignData.searchParameters.leadPerCompany,
            numEmployeesRange: campaignData.searchParameters.numEmployeesRange
          }
        }
      }

      const response = await updateCampaign(Number(id), updatePayload)
      if (response.success) {
        router.push('/campaignV2/')
      }
    } catch (error) {
      console.error('Error updating campaign:', error)
      // Handle error (show error message to user)
    }
  }

  const handleAISettingsUpdate = (settings: {
    toneId: number
    personalityId: number
    languageId: number
    instructions: GenerateEmailInstruction[]
  }) => {
    // Filter out empty instructions and ensure followup order is respected
    const validInstructions = settings.instructions.filter(instruction => 
      instruction.instruction.trim() !== '' && 
      (instruction.type !== 'followup' || instruction.order <= followupsCount)
    )

    setCampaignData(prev => ({
      ...prev,
      campaignDetails: {
        ...prev.campaignDetails,
        toneId: settings.toneId,
        personalityId: settings.personalityId,
        languageId: settings.languageId,
        instructions: validInstructions
      }
    }))
    
    setCurrentInstructions(validInstructions)
  }

  const handleNext = () => {
    // Form validation checks
    if (activeTab === 0) {
      if (step1Ref.current && !step1Ref.current.validateForm()) {
        return
      }
    }
    if (activeTab === 1) {
      if (step2Ref.current && !step2Ref.current.validateForm()) {
        return
      }
    }
    if (activeTab === 2) {
      if (step3Ref.current && !step3Ref.current.validateForm()) {
        return
      }
    }

    // Move to next tab
    const nextTab = activeTab + 1
    setActiveTab(nextTab)
    setCurrentStep(nextTab)
  }

  // Add this function to handle the form submission
  const handleUpdateCampaign = async () => {
    try {
      const updatePayload: UpdateCampaignPayload = {
        parentId: Number(parentId),
        campaign: {
          campaign: {
            name: campaign?.name || ''
          },
          campaignDetails: {
            personas: campaignData.campaignDetails.personas.map((persona: any) => {
              const personaFeatures = campaignData.campaignDetails.keyFeatures
                .filter((feature: any) => feature.personas.includes(persona.title))
                .map((feature: any) => feature.feature)

              const personaPainPoints = campaignData.campaignDetails.keyFeatures
                .filter((feature: any) => feature.personas.includes(persona.title))
                .map((feature: any) => feature.painPoint)

              const personaProofPoints = campaignData.campaignDetails.proofPoints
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
            }),
            productServiceDescription: campaignData.campaignDetails.productServiceDescription,
            purpose: campaignData.campaignDetails.purpose,
            productServiceName: campaignData.campaignDetails.productServiceName,
            productService: campaignData.campaignDetails.productService,
            approach: campaignData.campaignDetails.approach,
            targetCompanyProductService: campaignData.campaignDetails.targetCompanyProductService,
            pricePerYearUSD: campaignData.campaignDetails.pricePerYearUSD,
            jobTitles: campaignData.campaignDetails.jobTitles,
            painPoints: campaignData.campaignDetails.keyFeatures.map((feature: any) => feature.painPoint),
            keyFeatures: campaignData.campaignDetails.keyFeatures.map((feature: any) => feature.feature),
            proofPoints: campaignData.campaignDetails.proofPoints.map((pp: any) => pp.proof),
            toneId: campaignData.campaignDetails.toneId || 1,
            personalityId: campaignData.campaignDetails.personalityId || 1,
            languageId: campaignData.campaignDetails.languageId || 1,
            instructions:
              currentInstructions.length > 0 ? currentInstructions : campaignData.campaignDetails.instructions,
            leadsPerDay: campaignData.campaignDetails.leadsPerDay || 20
          },
          campaignSettings: {
            allowSendingFrom: campaignData.campaignSettings.allowSendingFrom || '',
            allowSendingTo: campaignData.campaignSettings.allowSendingTo || '',
            followups: campaignData.campaignSettings.followups
              .slice(1, followupsCount + 1) // Only include the actual number of followups
              .map((followup: any, index: number) => ({
                order: index + 1,
                daysAfter: followup.daysAfter || followup.days,
                days: followup.daysAfter
              })),
            dayOfWeek: campaignData.campaignSettings.dayOfWeek.map((day: string) => {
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
            keywords: [...campaignData.searchParameters.industries, ...campaignData.searchParameters.keywords],
            locations: campaignData.searchParameters.locations,
            leadPerCompany: campaignData.searchParameters.leadPerCompany || 0,
            numEmployeesRange: campaignData.searchParameters.numEmployeesRange || {
              minimum: 1,
              maximum: 5000
            }
          }
        }
      }

      // Call the update API
      const response = await updateCampaign(Number(id), updatePayload)
      if (response.success) {
        router.push('/campaignV2/')
      }
    } catch (error) {
      console.error('Error updating campaign:', error)
      // Handle error (show error message to user)
    }
  }

  const handleStepUpdate = (data: Partial<any>) => {
    setCampaignData(prevData => ({
      ...prevData,
      ...data
    }))
  }

  // Update handler for Step 3
  const handleStep3Update = (data: Partial<CampaignState>) => {
    setCampaignData(prev => ({
      ...prev,
      ...data
    }))
  }

  console.log('campaignData', campaignData)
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
        <Typography fontSize={30} color={theme.palette.primary.black} fontWeight={600} sx={{ pl: 10 }}>
          {campaign?.name || 'Campaign'}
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
            {activeTab === 0 && <EditStep1 ref={step1Ref} campaignData={campaignData} onUpdate={handleDataUpdate} />}
            {activeTab === 1 && <EditStep2 ref={step2Ref} campaignData={campaignData} onUpdate={handleDataUpdate} />}
            {activeTab === 2 && <EditStep3 ref={step3Ref} campaignData={campaignData} onUpdate={handleDataUpdate} />}
            {activeTab === 3 && (
              <EditStep4
                onSubmit={handleSubmit}
                campaignData={campaignData}
                setCurrentBot={setCurrentBot}
                setCurrentPrompt={setCurrentPrompt}
                setCurrentInstructions={setCurrentInstructions}
                followupsCount={followupsCount}
                onAISettingsUpdate={handleAISettingsUpdate}
              />
            )}
            {activeTab === 4 && (
              <EditStep5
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
            gap: 2,
            py: 5,
            width: '90%'
          }}
        >
          {activeTab > 0 && (
            <Button
              onClick={() => setActiveTab(prev => Math.max(prev - 1, 0))}
              disabled={activeTab <= 0}
              startIcon={<ArrowLeft size={18} />}
              sx={{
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
              onClick={handleUpdateCampaign}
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
              Update Campaign
            </Button>
          ) : (
            <Button
              variant='contained'
              onClick={handleNext}
              endIcon={<ArrowRight size={18} />}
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
              Next
            </Button>
          )}
        </Box>
      </div>
    </Box>
  )
}

export default EditMultiStepCampaignForm
