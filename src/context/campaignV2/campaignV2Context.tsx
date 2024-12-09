// src/context/Campaign/CampaignContext.tsx
import React, { createContext, useState, ReactNode, useCallback } from 'react'
import { useRouter } from 'next/router'
import { createCampaign, getCampaignsV2, CampaignV2,GenerateEmailInstruction } from 'src/services/campaignV2/campaignV2.service'

interface Persona {
  name: string
  jobTitles: string[] // Changed from jobFunction to jobTitles
  function: string[] // Keep this if it's still needed, otherwise you can remove it
  seniority: string[]
  painPointsMapping: number[]
  keyFeaturesMapping: number[]
  proofPointsMapping: number[]
}

interface CampaignDetails {
  personas: Persona[]
  productServiceDescription: string
  purpose: string
  productServiceName: string
  productService: 'product' | 'service'
  approach: 'personalized' | string
  targetCompanyProductService: 'product' | 'service'
  pricePerYearUSD: number
  jobTitles: string[]
  painPoints: string[]
  keyFeatures: string[]
  proofPoints: string[]
  toneId: number
  personalityId: number
  languageId: number
  instructions: GenerateEmailInstruction[]
  leadsPerDay: number
}

interface FollowUp {
  order: number
  daysAfter: number
}

interface CampaignSettings {
  allowSendingFrom: string
  allowSendingTo: string
  followups: FollowUp[]
  dayOfWeek: number[]
  emailSendTime: string
  timezone: string
}

interface NumEmployeesRange {
  minimum: number
  maximum: number
}

interface SearchParameters {
  keywords: string[]
  locations: string[]
  leadPerCompany: number
  numEmployeesRange: NumEmployeesRange
}

interface CreateCampaignPayload {
  campaign: {
    name: string
  }
  campaignDetails: CampaignDetails
  campaignSettings: CampaignSettings
  searchParameters: SearchParameters
}

interface CampaignContextType {
  campaignData: CreateCampaignPayload
  campaigns: CampaignV2[]
  updateCampaignData: (newData: Partial<CreateCampaignPayload>) => void
  // submitCampaign: () => Promise<void>
  fetchCampaigns: () => Promise<void>
}

const defaultCampaignData: CreateCampaignPayload = {
  campaign: { name: '' },
  campaignDetails: {
    personas: [],
    productServiceDescription: '',
    purpose: '',
    productServiceName: '',
    productService: 'product',
    approach: 'personalized',
    targetCompanyProductService: 'product',
    pricePerYearUSD: 0,
    jobTitles: [],
    painPoints: [],
    keyFeatures: [],
    proofPoints: [],
    toneId: 1,
    personalityId: 1,
    languageId: 1,
    instructions: [],
    leadsPerDay: 5
  },
  campaignSettings: {
    allowSendingFrom: '',
    allowSendingTo: '',
    followups: [],
    dayOfWeek: [],
    emailSendTime: '',
    timezone: ''
  },
  searchParameters: {
    keywords: [],
    locations: [],
    leadPerCompany: 0,
    numEmployeesRange: { minimum: 0, maximum: 0 }
  }
}

const CampaignContext = createContext<CampaignContextType>({
  campaignData: defaultCampaignData,
  campaigns: [],
  updateCampaignData: () => {},
  // submitCampaign: async () => {},
  fetchCampaigns: async () => {}
})

type Props = {
  children: ReactNode
}

const CampaignProvider: React.FC<Props> = ({ children }) => {
  const [campaignData, setCampaignData] = useState<CreateCampaignPayload>(defaultCampaignData)
  const [campaigns, setCampaigns] = useState<CampaignV2[]>([])
  const router = useRouter()

  const updateCampaignData = (newData: Partial<CreateCampaignPayload>) => {
    setCampaignData(prevData => ({
      ...prevData,
      ...newData,
      campaignDetails: {
        ...prevData.campaignDetails,
        ...newData.campaignDetails
      },
      campaignSettings: {
        ...prevData.campaignSettings,
        ...newData.campaignSettings
      },
      searchParameters: {
        ...prevData.searchParameters,
        ...newData.searchParameters
      }
    }))
  }

  // const submitCampaign = async () => {
  //   try {
  //     const response = await createCampaign(campaignData)
  //     if (response.success) {
  //       router.push('/campaigns') // Redirect on success
  //     } else {
  //       console.error('Failed to create campaign')
  //     }
  //   } catch (error) {
  //     console.error('Error creating campaign:', error)
  //   }
  // }

  const fetchCampaigns = useCallback(async () => {
    try {
      const response = await getCampaignsV2()
      if (response.success) {
        console.log('Fetched campaigns:', response.data)
        setCampaigns(response.data)
      } else {
        console.error('Failed to fetch campaigns')
      }
    } catch (error) {
      console.error('Error fetching campaigns:', error)
    }
  }, [])

  return (
    <CampaignContext.Provider value={{ campaignData, campaigns, updateCampaignData, fetchCampaigns }}>
      {children}
    </CampaignContext.Provider>
  )
}

export { CampaignContext, CampaignProvider }
