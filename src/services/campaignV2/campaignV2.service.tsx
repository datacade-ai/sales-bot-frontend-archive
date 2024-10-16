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
  // emailSendTime: string
  // timezone: string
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
  campaignDetails: {
    personas: {
      name: string
      jobTitles: string[]
      seniority: string[]
      painPoints: string[]
      keyFeatures: string[]
    }[]
    productServiceDescription: string
    purpose: string
    productServiceName: string
    productService: 'product' | 'service'
    approach: string
    targetCompanyProductService: 'product' | 'service'
    pricePerYearUSD: number
    jobTitles: string[]
    painPoints: string[]
    keyFeatures: string[]
    proofPoints: string[]
  }
  campaignSettings: CampaignSettings
  searchParameters: {
    keywords: string[]
    locations: string[]
    leadPerCompany: number
    numEmployeesRange: {
      minimum: number
      maximum: number
    }
  }
}

// Function to create a campaign
export const createCampaign = async (payload: CreateCampaignPayload): Promise<any> => {
  try {
    const route = '/campaigns'
    const response = await postRequest(route, payload)
    console.log('Campaign created successfully:', response)
    return { success: true, data: response }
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

// New interface for AI Approach
export interface AIApproach {
  id: number
  name: string
  tone: string
  language: string
  formality: string
  wordChoice: string
}

// New function to get AI approaches
export const getAIApproaches = async (): Promise<AIApproach[]> => {
  try {
    const route = '/ai/approaches'
    const response = await getRequest(route)
    return response
  } catch (error) {
    console.error('Error in getAIApproaches:', error)
    throw error
  }
}

// Updated interface for the generate email payload
export interface GenerateEmailInstruction {
  type: string
  order: number
  instruction: string
}

export interface GenerateEmailPayload {
  name: string;
  instructions: GenerateEmailInstruction[];
  saveCheckpoint: boolean;
  campaignId: number | null;
  product_service_description: string;
  product_service: string;
  pain_point: string;
  key_feature: string;
  proof_point: string;
}

// Update or add this interface
export interface GenerateEmailResponse {
  success: boolean
  data: {
    type: 'email' | 'subject' | 'followup'
    order: number
    body: string
    subject?: string
  }[]
}

// Updated function to generate email
export const generateEmail = async (payload: GenerateEmailPayload): Promise<GenerateEmailResponse> => {
  try {
    const route = '/ai/generate-email'
    const response = await postRequest(route, payload)
    return {
      success: true,
      data: response.content // Assuming the API returns the content directly
    }
  } catch (error) {
    console.error('Error in generateEmail:', error)
    throw error
  }
}
