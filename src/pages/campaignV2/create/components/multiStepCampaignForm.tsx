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
  GenerateEmailResponse,
  updateCampaign,
  UpdateCampaignPayload
} from 'src/services/campaignV2/campaignV2.service'
import { useTheme } from '@mui/material/styles'
import { useRouter } from 'next/router'
import { CreateCampaignPayload, CampaignSettings } from 'src/services/campaignV2/campaignV2.service'
import { GenerateEmailInstruction, getCampaignById } from 'src/services/campaignV2/campaignV2.service'
import { styled } from '@mui/material/styles'
import { borderBottom } from '@mui/system'
import Step5 from './step5'
import { campaignStorage } from 'src/utils/localStorage'
import { CampaignEdit, Followup, ApproachInstruction, PersonaEdit } from 'src/services/campaignV2/campaignV2.service'

const steps = ['ICP', 'Set Offer', 'Campaign Settings', 'Approach Definition', 'Launch']

interface Feature {
  feature: string
  painPoint: string
  personas: string[]
}

interface MultiStepCampaignFormProps {
  isEdit?: boolean
  id?: number
}

const StyledTab = styled(Tab)(({ theme }) => ({
  '&.Mui-selected': {
    backgroundColor: '#F4EFF9',
    color: theme.palette.primary.main,
    borderBottom: `2px solid ${theme.palette.primary.main}`
  }
}))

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
    followups: { order: number; daysAfter: number }[]
    dayOfWeek: string[]
    followupsCount: number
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

const isDraftEmpty = (draft: any): boolean => {
  if (!draft) return true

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
      return false
    }
    return !value
  }

  const hasCampaignDetails =
    !isEmptyValue(draft.campaignDetails) &&
    (draft.campaignDetails?.purpose?.trim() ||
      draft.campaignDetails?.productServiceName?.trim() ||
      draft.campaignDetails?.productServiceDescription?.trim() ||
      (draft.campaignDetails?.keyFeatures || []).some(
        (f: any) => f.feature?.trim() || f.painPoint?.trim() || f.personas?.length
      ) ||
      (draft.campaignDetails?.proofPoints || []).some((p: any) => p.proof?.trim() || p.personas?.length))

  const hasSearchParams =
    !isEmptyValue(draft.searchParameters) &&
    ((draft.searchParameters?.industries || []).length > 0 ||
      (draft.searchParameters?.keywords || []).length > 0 ||
      (draft.searchParameters?.locations || []).length > 0 ||
      (draft.searchParameters?.fundingStages || []).length > 0 ||
      draft.searchParameters?.numEmployeesRange?.minimum !== 1 ||
      draft.searchParameters?.numEmployeesRange?.maximum !== 5000)

  const hasCampaignSettings =
    !isEmptyValue(draft.campaignSettings) &&
    (draft.campaignSettings?.allowSendingFrom?.trim() ||
      draft.campaignSettings?.allowSendingTo?.trim() ||
      (draft.campaignSettings?.dayOfWeek || []).length > 0 ||
      (draft.campaignSettings?.followups || []).some((f: any) => f.daysAfter > 0))

  return !(hasCampaignDetails || hasSearchParams || hasCampaignSettings)
}

const CreateCampaignForm: React.FC<MultiStepCampaignFormProps> = ({ isEdit = false, id }) => {
  const theme = useTheme()
  const router = useRouter()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const [campaign, setCampaign] = useState<any>(null)
  const [followupsCount, setFollowupsCount] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState(0)
  const [unlockedTabs, setUnlockedTabs] = useState<number[]>([0])
  const [currentBot, setCurrentBot] = useState('')
  const [currentPrompt, setCurrentPrompt] = useState('')
  const [currentInstructions, setCurrentInstructions] = useState<GenerateEmailInstruction[]>([])
  const [parentId, setParentId] = useState<number | null>(null)
  const [campaignData, setCampaignData] = useState<CampaignState>({
    campaign: {
      name: ''
    },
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
      dayOfWeek: [],
      followupsCount: 1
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
      leadsPerDay: data.campaignDetails.leadsPerDay || 20
    }

    const campaignSettings: CampaignSettings = {
      allowSendingFrom: data.campaignSettings.allowSendingFrom || '',
      allowSendingTo: data.campaignSettings.allowSendingTo || '',
      followups: data.campaignSettings.followups
        .filter((f: any) => f.daysAfter > 0)
        .map((f: any, i: number) => ({
          order: i + 1,
          daysAfter: f.daysAfter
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

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [activeTab])

  useEffect(() => {
    const savedData = campaignStorage.load()
    if (savedData && !isDraftEmpty(savedData)) {
      setSavedDraft(savedData)
      setShowDraftDialog(true)
    } else {
      campaignStorage.clear()
    }
  }, [])

  const handleUpdate = (data: Partial<any>) => {
    const updatedData = {
      ...campaignData,
      ...data
    }
    setCampaignData(updatedData)
    campaignStorage.save(updatedData)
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
  interface ApproachInstruction {
    type: 'subject' | 'email' | 'followup'
    order: number
    instruction: string
  }

  const handleSubmit = async () => {
    const step5Ref = stepRefs.current[4]

    if (!step5Ref?.current) {
      console.error('Step5 ref not found')
      return
    }

    const hasErrors = step5Ref.current.validateForm()

    console.log('Campaign Data:', campaignData)
    console.log('Validation result (hasErrors):', hasErrors)

    if (!hasErrors) {
      try {
        setIsLoading(true)

        const payload: CreateCampaignPayload = {
          campaign: {
            name: campaignData.campaign.name.trim()
          },
          campaignDetails: {
            personas: campaignData.campaignDetails.personas.map((persona: any) => {
              const relevantFeatures = campaignData.campaignDetails.keyFeatures.filter((feature: any) =>
                feature.personas.includes(persona.title)
              )

              const relevantProofPoints = campaignData.campaignDetails.proofPoints.filter((proof: any) =>
                proof.personas.includes(persona.title)
              )

              return {
                name: persona.title,
                jobTitles: persona.jobFunction,
                seniority: persona.seniority,
                painPoints: relevantFeatures.map(feature => feature.painPoint),
                keyFeatures: relevantFeatures.map(feature => feature.feature),
                proofPoints: relevantProofPoints.map(proof => proof.proof)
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
            instructions: campaignData.campaignDetails.instructions || [],
            leadsPerDay: campaignData.campaignDetails.leadsPerDay || 20
          },
          campaignSettings: {
            allowSendingFrom: campaignData.campaignSettings.allowSendingFrom || '',
            allowSendingTo: campaignData.campaignSettings.allowSendingTo || '',
            followups: campaignData.campaignSettings.followups
              .filter((f: any) => f.daysAfter > 0)
              .map((followup: any, index: number) => ({
                order: index + 1,
                daysAfter: followup.daysAfter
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
            keywords: [...campaignData.searchParameters.industries, ...campaignData.searchParameters.keywords],
            locations: campaignData.searchParameters.locations,
            leadPerCompany: campaignData.searchParameters.leadPerCompany || 0,
            numEmployeesRange: campaignData.searchParameters.numEmployeesRange || {
              minimum: 1,
              maximum: 5000
            }
          }
        }

        console.log('Submitting campaign with payload:', payload)
        const response = await createCampaign(payload)
        console.log('Campaign created:', response)
        if (response.data.campaignId) {
          router.push(`/campaignV2/campaignDetails/${response.data.campaignId}/?parentId=${response.data.campaignId}`)
        }

        campaignStorage.clear()
      } catch (error) {
        console.error('Error creating campaign:', error)
      } finally {
        setIsLoading(false)
      }
    } else {
      console.log('Validation failed, not submitting')
    }
  }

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

    console.log('Validating step:', activeTab)

    if (!currentStepRef?.current?.validateForm()) {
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

  useEffect(() => {
    return () => {
      if (campaignData) {
        campaignStorage.save(campaignData)
      }
    }
  }, [campaignData])

  const [showDraftDialog, setShowDraftDialog] = useState(false)
  const [savedDraft, setSavedDraft] = useState<any>(null)

  const handleUseDraft = () => {
    if (savedDraft) {
      setCampaignData(savedDraft)

      setTimeout(() => {
        stepRefs.current.forEach((ref, index) => {
          if (ref?.current?.updateFields) {
            ref.current.updateFields(savedDraft)
          }
        })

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

  useEffect(() => {
    const fetchCampaign = async () => {
      if (isEdit && id) {
        try {
          setIsLoading(true)
          const response = await getCampaignById(Number(id))
          const campaign = response as unknown as CampaignEdit

          const featurePainPointPairs: Feature[] = []

          campaign.personas.forEach((persona: Persona) => {
            const maxLength = Math.max(persona.keyFeatures?.length || 0, persona.painPoints?.length || 0)

            for (let i = 0; i < maxLength; i++) {
              const feature = persona.keyFeatures?.[i] || ''
              const painPoint = persona.painPoints?.[i] || ''

              const existingPairIndex = featurePainPointPairs.findIndex(
                pair => pair.feature === feature && pair.painPoint === painPoint
              )

              if (existingPairIndex === -1) {
                featurePainPointPairs.push({
                  feature,
                  painPoint,
                  personas: [persona.name]
                })
              } else if (!featurePainPointPairs[existingPairIndex].personas.includes(persona.name)) {
                featurePainPointPairs[existingPairIndex].personas.push(persona.name)
              }
            }
          })

          const initialInstructions = (campaign.approachInstructions || [])
            .filter(instruction => {
              if (instruction.type === 'followup') {
                const followupsLength = campaign.followups?.length || 0
                return instruction.instruction.trim() !== '' && instruction.order <= followupsLength
              }
              return instruction.instruction.trim() !== ''
            })
            .map(instruction => ({
              type: instruction.type,
              order: instruction.order,
              instruction: instruction.instruction
            }))

          setFollowupsCount(campaign.followups?.length || 1)
          setCurrentInstructions(initialInstructions)

          const transformedData = {
            campaign: {
              name: campaign.name
            },
            campaignDetails: {
              personas: campaign.personas.map(persona => ({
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
              keyFeatures: featurePainPointPairs,
              proofPoints: campaign.proofPoints.map(proof => ({
                proof,
                personas: campaign.personas.map(p => p.name)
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
                ...(campaign.followups || []).map(followup => ({
                  order: followup.order,
                  daysAfter: followup.daysAfter
                }))
              ],
              dayOfWeek: campaign.dayOfWeek.map(day => {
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
              }),
              followupsCount: (campaign.followups?.length || 0) + 1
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

          setCampaignData(transformedData)
          setCampaign(campaign)
          setParentId(campaign.parentId || null)

          setUnlockedTabs([0, 1, 2, 3, 4])
        } catch (error) {
          console.error('Error fetching campaign:', error)
        } finally {
          setIsLoading(false)
        }
      }
    }

    fetchCampaign()
  }, [isEdit, id])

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

  return (
    <Box
      sx={{
        bgcolor: theme.palette.primary.white,
        minHeight: '100vh',
        pb: 3,
        borderRadius: '8px'
      }}
    >
      <div style={{ width: '100%', paddingTop: '5px', paddingBottom: '25px', borderBottom: '1px solid #EEEEEE' }}>
        <Typography fontSize={30} color={theme.palette.primary.black} fontWeight={600} sx={{ pl: 10 }}>
          {isEdit ? 'Edit Your Campaign' : 'Create Your own Campaign'}
        </Typography>
      </div>
      <Container maxWidth='xl'>
        <Card sx={{ boxShadow: 'none !important' }}>
          <CardContent
            sx={{
              p: 4,
              pt: 0,
              backgroundColor: 'primary.white'
            }}
          >
            <div style={{ borderBottom: '1px solid #EEEEEE' }}>
              <Tabs
                value={activeTab}
                onChange={handleTabChange}
                sx={{
                  '& .MuiTabs-indicator': {
                    display: 'none'
                  }
                }}
                aria-label='campaign steps'
                centered={isMobile}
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
            {activeTab === 0 && (
              <Step1 ref={stepRefs.current[0]} campaignData={campaignData} onUpdate={handleDataUpdate} />
            )}
            {activeTab === 1 && (
              <Step2 ref={stepRefs.current[1]} campaignData={campaignData} onUpdate={handleDataUpdate} />
            )}
            {activeTab === 2 && (
              <Step3 ref={stepRefs.current[2]} campaignData={campaignData} onUpdate={handleDataUpdate} />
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
              onClick={isEdit ? handleUpdateCampaign : handleSubmit}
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
              endIcon={isLoading ? <CircularProgress size={20} color='inherit' /> : <SendHorizonal size={20} />}
            >
              {isLoading ? 'Submitting...' : 'Submit'}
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
      <Dialog
        open={showDraftDialog}
        onClose={() => setShowDraftDialog(false)}
        aria-labelledby='draft-dialog-title'
        maxWidth='sm'
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '12px',
            p: 2,
            bgcolor: '#FFFFFF'
          }
        }}
      >
        <DialogTitle id='draft-dialog-title' sx={{ pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography
              variant='h6'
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
          <Typography
            sx={{
              color: '#667085',
              fontSize: '14px'
            }}
          >
            We found a saved draft of your campaign. Would you like to continue where you left off?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 3 }}>
          <Button
            onClick={handleDiscardDraft}
            variant='outlined'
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
            variant='contained'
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
