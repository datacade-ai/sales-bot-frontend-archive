import { postRequest, getRequest } from '../axiosWrapper'

// TypeScript interfaces for the payload structure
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
}

interface FollowUp {
  order: number
  daysAfter: number
}

export interface CampaignSettings {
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

export interface CreateCampaignPayload {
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

// New interfaces for the getCampaigns response
export interface CampaignV2 {
  id: number
  createdAt: string
  updatedAt: string
  createdBy: number
  updatedBy: number | null
  isDeleted: boolean
  name: string
  status: string
  version: number
  reason: string | null
  isActive: boolean
  approach: string
  productServiceDescription: string
  purpose: string
  productServiceName: string
  productService: 'product' | 'service'
  targetCompanyProductService: 'product' | 'service'
  pricePerYearUSD: number
  jobTitles: string[]
  targetPreviousLeads: boolean
  painPoints: string[]
  keyFeatures: string[]
  proofPoints: string[]
  allowSendingFrom: string
  allowSendingTo: string
  followups: FollowUp[]
  dayOfWeek: number[]
  keywords: string[]
  locations: string[]
  leadPerCompany: number
  numEmployeesRange: NumEmployeesRange
}

interface GetCampaignsV2Response {
  success: boolean
  data: CampaignV2[]
}

// New function to get campaigns
export const getCampaignsV2 = async (): Promise<GetCampaignsV2Response> => {
  try {
    const route = '/campaigns'
    const response = await getRequest(route)
    return { success: true, data: response }
  } catch (error) {
    console.error('Error in getCampaignsV2:', error)
    throw error
  }
}
