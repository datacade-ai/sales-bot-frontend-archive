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
  // personas: {
  //   name: string
  //   jobTitles: string[]
  //   seniority: string[]
  //   painPoints: string[]
  //   keyFeatures: string[]
  //   proofPoints: string[]
  // }[]
  productServiceDescription: string
  purpose: string
  productServiceName: string
  productService: 'product' | 'service'
  // approach: string
  targetCompanyProductService: 'product' | 'service'
  pricePerYearUSD: number
  // jobTitles: string[]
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

export interface peopleFilters {
  seniorities?: string[]
  jobTitles?: string[]
  excludeJobTitles?: string[]
  departments?: string[]
  countries?: string[]
  //   states: states[] | null
  keywords?: string[]
}

export interface yearFounded {
  to: number | null
  from: number | null
}

export interface webTrafficVisits {
  to: number | null
  from: number | null
}

export interface departmentSizes {
  to: number | null
  from: number | null
  department?: string
}

export interface companiesFilters {
  lookalikeDomains?: string[] // maxItems: 10
  //   minScore: number
  includeDomains?: string[] // maxItems: 10
  excludeDomains?: string[] // maxItems: 10
  companySizes?: string[] // maxItems: 10
  ecommerce?: boolean // maxItems: 10
  yearFounded?: yearFounded | null
  // countriesCount?: {
  //   to: number
  //   from: number
  // } | null
  revenues?: ('0-1M' | '1-10M' | '10-50M' | '50-100M' | '100-500M' | '500-1000M' | '>1000M')[]
  employeeCountOcean?: {
    to: number | null
    from: number | null
  }
  webTrafficVisits?: webTrafficVisits
  // mobileApps?: {
  //   to: number
  //   from: number
  // } | null
  // headquarterGeolocation: headquarterGeolocation | null
  //   geolocation: geolocation | null
  // locationsCount?: {
  //   to: number
  //   from: number
  // } | null
  departmentSizes?: departmentSizes[]
  keywords?: {
    mode: string
    keywords?: string[]
  }
  // states: states[] | null
  employeeCountLinkedin?: {
    to: number | null
    from: number | null
  }
  countries?: string[]
  primaryCountries?: string[]
  industries?: {
    mode: string
    industries: string[]
  }
  excludeIndustries?: string[]
  industryCategories?: {
    mode?: string
    industryCategories?: string[]
  }
  excludeIndustryCategories?: string[]
  technologies?: {
    mode?: string
    technologies?: string[]
  }
  fieldsExist?: Array<
    | 'companySize'
    | 'countries'
    | 'departmentSizes'
    | 'description'
    | 'emails'
    | 'faxes'
    | 'impressum'
    | 'industries'
    | 'industryCategories'
    | 'keywords'
    | 'legalName'
    | 'locations'
    | 'logo'
    | 'medias'
    | 'mobileApps'
    | 'name'
    | 'phones'
    | 'primaryCountry'
    | 'revenue'
    | 'rootUrl'
    | 'technologies'
    | 'technologyCategories'
    | 'webTraffic'
    | 'yearFounded'
  >
  fieldsNotExist?: Array<
    | 'companySize'
    | 'countries'
    | 'departmentSizes'
    | 'description'
    | 'emails'
    | 'faxes'
    | 'impressum'
    | 'industries'
    | 'industryCategories'
    | 'keywords'
    | 'legalName'
    | 'locations'
    | 'logo'
    | 'medias'
    | 'mobileApps'
    | 'name'
    | 'phones'
    | 'primaryCountry'
    | 'revenue'
    | 'rootUrl'
    | 'technologies'
    | 'technologyCategories'
    | 'webTraffic'
    | 'yearFounded'
  >
}

export const pausePlayCampaign = async (campaignId: number, isActive: boolean) => {
  const route = `/campaigns/change-status/${campaignId}`
  const response = await postRequest(route, { isActive })
  return response
}

export interface CreateCampaignPayload {
  campaign: {
    name: string
  }
  campaignDetails: CampaignDetails
  campaignSettings: CampaignSettings
  searchParameters: {}
  peopleFilters: peopleFilters
  companiesFilters: companiesFilters
  campaignMailboxes: any[]
  leadSource: 'CSV' | 'Lead Database'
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
  campaignMailboxes: any[]
  leadSource: 'CSV' | 'Lead Database'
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
    searchParameters: {}
    peopleFilters: peopleFilters
    companiesFilters: companiesFilters
    campaignMailboxes: any[]
    leadSource: 'CSV' | 'Lead Database'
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
  proofPoints: string[]
  allowSendingFrom: string
  allowSendingTo: string
  followups: Followup[]
  dayOfWeek: number[]
  leadsPerDay: number
  toneId: number
  personalityId: number
  languageId: number
  personas: PersonaEdit[]
  // peopleFilters
  seniorities: string[] | null
  jobTitles: string[] | null
  excludeJobTitles: string[] | null
  departments: string[] | null
  countries: string[] | null
  //   states: states[] | null
  keywordsPeople: string[] | null
  // companiesFilters
  lookalikeDomains?: string[] | null // maxItems: 10
  //   minScore: number
  includeDomains: string[] | null
  excludeDomains: string[] | null
  companySizes: ('1-10' | '11-50' | '51-200' | '201-500' | '501-1000' | '1001-5000' | '5001-10000' | '10001+')[] | null
  ecommerce: boolean | null
  socialMedias?: {
    mode: string
    medias: ('facebook' | 'twitter' | 'linkedin' | 'youtube' | 'instagram' | 'pinterest' | 'tiktok')[]
  } | null
  yearFounded: yearFounded | null

  revenues: ('0-1M' | '1-10M' | '10-50M' | '50-100M' | '100-500M' | '500-1000M' | '>1000M')[] | null
  employeeCountOcean: {
    to: number | null
    from: number | null
  }
  webTrafficVisits: webTrafficVisits | null

  // headquarterGeolocation: headquarterGeolocation | null
  //   geolocation: geolocation | null

  departmentSizes: departmentSizes[] | null
  keywordsCompanies?: {
    mode: string
    keywords: string[]
  } | null
  // states: states[] | null
  employeeCountLinkedin?: {
    to: number | null
    from: number | null
  }
  companyCountries: string[] | null
  primaryCountries: string[] | null
  industries: {
    mode: string
    industries: string[]
  }
  excludeIndustries: string[] | null
  industryCategories?: {
    mode: string
    industryCategories: string[]
  } | null
  excludeIndustryCategories: string[] | null
  technologies: {
    mode: string
    technologies: string[]
  } | null
  fieldsExist?: Array<
    | 'companySize'
    | 'countries'
    | 'departmentSizes'
    | 'description'
    | 'emails'
    | 'faxes'
    | 'impressum'
    | 'industries'
    | 'industryCategories'
    | 'keywords'
    | 'legalName'
    | 'locations'
    | 'logo'
    | 'medias'
    | 'mobileApps'
    | 'name'
    | 'phones'
    | 'primaryCountry'
    | 'revenue'
    | 'rootUrl'
    | 'technologies'
    | 'technologyCategories'
    | 'webTraffic'
    | 'yearFounded'
  > | null
  fieldsNotExist?: Array<
    | 'companySize'
    | 'countries'
    | 'departmentSizes'
    | 'description'
    | 'emails'
    | 'faxes'
    | 'impressum'
    | 'industries'
    | 'industryCategories'
    | 'keywords'
    | 'legalName'
    | 'locations'
    | 'logo'
    | 'medias'
    | 'mobileApps'
    | 'name'
    | 'phones'
    | 'primaryCountry'
    | 'revenue'
    | 'rootUrl'
    | 'technologies'
    | 'technologyCategories'
    | 'webTraffic'
    | 'yearFounded'
  > | null
  campaignMailboxes: any[]
  leadSource: 'CSV' | 'Lead Database'
}
