import { postRequest } from '../axiosWrapper'

// TypeScript interfaces for the payload structure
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
  emailSendTime?: string
  timezone?: string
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

// Function to create a campaign
export const createCampaign = async (payload: CreateCampaignPayload): Promise<any> => {
  try {
    const route = '/campaigns'
    const response = await postRequest(route, payload)
    console.log('Campaign created successfully:', response)
    return response
  } catch (error) {
    console.error('Error in createCampaign:', error)
    throw error
  }
}
