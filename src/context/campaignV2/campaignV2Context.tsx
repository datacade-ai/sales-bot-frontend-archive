// src/context/Campaign/CampaignContext.tsx
import React, { createContext, useState, ReactNode } from 'react'
import { useRouter } from 'next/router'
import { createCampaign as createCampaignService } from 'src/services/campaign/campaign.service'

interface Persona {
  name: string
  jobTitles: string[]
  function: string[]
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
}

interface FollowUp {
  order: number
  daysAfter: number
}

interface CampaignSettings {
  _allowSendingFrom: string
  _allowSendingTo: string
  followups: FollowUp[]
  dayOfWeek: number[]
  emailSendTime: string // Added
  timezone: string // Added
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
  updateCampaignData: (newData: Partial<CreateCampaignPayload>) => void
  submitCampaign: () => Promise<void>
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
  searchParameters: {
    keywords: [],
    locations: [],
    leadPerCompany: 0,
    numEmployeesRange: { minimum: 0, maximum: 0 }
  }
}

const CampaignContext = createContext<CampaignContextType>({
  campaignData: defaultCampaignData,
  updateCampaignData: () => {},
  submitCampaign: async () => {}
})

type Props = {
  children: ReactNode
}

const CampaignProvider: React.FC<Props> = ({ children }) => {
  const [campaignData, setCampaignData] = useState<CreateCampaignPayload>(defaultCampaignData)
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

  const submitCampaign = async () => {
    try {
      const response = await createCampaignService(campaignData)
      if (response.success) {
        router.push('/campaigns') // Redirect on success
      } else {
        console.error('Failed to create campaign')
      }
    } catch (error) {
      console.error('Error creating campaign:', error)
    }
  }

  return (
    <CampaignContext.Provider value={{ campaignData, updateCampaignData, submitCampaign }}>
      {children}
    </CampaignContext.Provider>
  )
}

export { CampaignContext, CampaignProvider }
