import { postRequest, getRequest } from '../axiosWrapper'
import { LeadsListApiResponse } from '../leads/leads.service'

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
  personas: {
    name: string
    jobTitles: string[]
    seniority: string[]
    painPoints: string[]
    keyFeatures: string[]
    proofPoints: string[]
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
  personas?: any[]
  leadPerCompany: number
  toneId: number
  personalityId: number
  parentId: number
  languageId: number
  instructions: GenerateEmailInstruction[]
  leadsPerDay: number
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
  instructions: GenerateEmailInstruction[]
  product_service_description: string
  product_service: string
  pain_point: string
  key_feature: string
  proof_point: string
  toneId: number
  personalityId: number
  languageId: number
  product_service_name: string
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
    const response = await postRequest(route, payload, { timeout: 180000 })
    return {
      success: true,
      data: response.content // Assuming the API returns the content directly
    }
  } catch (error) {
    console.error('Error in generateEmail:', error)
    throw error
  }
}

// New interface for AI Tones
export interface AITone {
  id: number
  type: string
}

// New function to get AI tones
export const getAITones = async (): Promise<AITone[]> => {
  try {
    const route = '/ai/tones'
    const response = await getRequest(route)
    return response
  } catch (error) {
    console.error('Error in getAITones:', error)
    throw error
  }
}

// New interface for AI Personalities
export interface AIPersonality {
  id: number
  type: string
}

// New function to get AI personalities
export const getAIPersonalities = async (): Promise<AIPersonality[]> => {
  try {
    const route = '/ai/personalities'
    const response = await getRequest(route)
    return response
  } catch (error) {
    console.error('Error in getAIPersonalities:', error)
    throw error
  }
}

// New interface for AI Languages
export interface AILanguage {
  id: number
  language: string
  flagCode: string
}

// New function to get AI languages
export const getAILanguages = async (): Promise<AILanguage[]> => {
  try {
    const route = '/ai/languages'
    const response = await getRequest(route)
    return response
  } catch (error) {
    console.error('Error in getAILanguages:', error)
    throw error
  }
}

// Add this new function to fetch a single campaign
export const getCampaignById = async (id: number): Promise<CampaignV2> => {
  try {
    const route = `/campaigns/${id}`
    const response = await getRequest(route)
    return response
  } catch (error) {
    console.error('Error in getCampaign:', error)
    throw error
  }
}

// New interfaces for campaign parent stats
interface DailyStat {
  date: string
  uniqueLeadsContacted: number
  uniqueReplies: number
  uniquePositiveReplies: number
  uniqueBounced: number
}

interface CampaignTotals {
  uniqueLeadsContacted: number
  uniqueReplies: number
  uniquePositiveReplies: number
  uniqueBounced: number
  totalOOOMessages: number
  totalEmailsSent: number
}

export interface CampaignParentStatsResponse {
  dailyStats: DailyStat[]
  totals: CampaignTotals
}

// New function to get campaign parent stats
export const getCampaignParentStats = async (campaignId: number): Promise<CampaignParentStatsResponse> => {
  try {
    const route = `/campaigns/parent-stats/${campaignId}`
    const response = await getRequest(route)
    return response
  } catch (error) {
    console.error('Error in getCampaignParentStats:', error)
    throw error
  }
}

// Add this interface for the update campaign payload
export interface UpdateCampaignPayload {
  parentId: number
  campaign: {
    campaign: {
      name: string
    }
    campaignDetails: CampaignDetails
    campaignSettings: CampaignSettings
    searchParameters: SearchParameters
  }
}

// Add this interface for the update campaign response
export interface UpdateCampaignResponse {
  success: boolean
  data: CampaignV2
}

// Add the update campaign function
export const updateCampaign = async (
  campaignId: number,
  payload: UpdateCampaignPayload
): Promise<UpdateCampaignResponse> => {
  try {
    const route = `/campaigns/edit`
    const response = await postRequest(route, payload)
    return {
      success: true,
      data: response
    }
  } catch (error) {
    console.error('Error in updateCampaign:', error)
    throw error
  }
}

export const getCampaignLeads = async (
  parentId: number,
  page: number = 1,
  limit: number = 10,
  filterParams: string = '',
  search: string = ''
): Promise<LeadsListApiResponse> => {
  try {
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      'filter.campaign.parentId': `$eq:${parentId}`
    })

    if (search) {
      queryParams.append('search', search)
    }

    let url = `/leads?${queryParams.toString()}`

    if (filterParams) {
      url += `&${filterParams}`
    }

    console.log('Campaign Leads API call URL:', url)
    const response = await getRequest(url)
    return response as LeadsListApiResponse
  } catch (error) {
    console.error('Error getting campaign leads:', error)
    throw error
  }
}

export interface ApproachInstruction {
  type: 'subject' | 'email' | 'followup'
  order: number
  instruction: string
}

export interface Followup {
  order: number
  daysAfter: number
}

export interface PersonaEdit {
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
export interface CampaignEdit {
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
  personas: PersonaEdit[]
}
