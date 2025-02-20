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
  productServiceDescription: string
  purpose: string
  productServiceName?: string
  productService?: 'product' | 'service'
  targetCompanyProductService: 'product' | 'service'
  pricePerYearUSD: number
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
  workflow?: any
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
  // keywords?: string[] // maxItems: 10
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

export interface CreateCampaignPayload {
  campaign: {
    name: string
  }
  campaignDetails: CampaignDetails
  campaignSettings: CampaignSettings & {
    workflowId?: number
  }
  searchParameters: {}
  peopleFilters: peopleFilters
  companiesFilters: companiesFilters
  campaignMailboxes: any[]
  leadSource: 'CSV' | 'Lead Database'
  workflowId: number
  campaignLinkedinAccounts: number[]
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

export const pausePlayCampaign = async (campaignId: number, isActive: boolean) => {
  const route = `/campaigns/change-status/${campaignId}`
  const response = await postRequest(route, { isActive })
  return response
}

// New interfaces for the getCampaigns response
interface CompanyKeywords {
  mode: 'anyOf' | 'allOf'
  keywords: string[]
}

interface Industries {
  mode: 'anyOf' | 'allOf'
  industries: string[]
}

interface IndustryCategories {
  mode: 'anyOf' | 'allOf'
  industryCategories: string[]
}

interface Technologies {
  mode: 'anyOf' | 'allOf'
  technologies: string[]
}

interface DepartmentSize {
  to: number
  from: number
  department: string
}

interface CompanyParams {
  keywords?: CompanyKeywords
  revenues?: string[]
  countries?: string[]
  ecommerce?: boolean
  industries?: Industries
  yearFounded?: {
    to: number
    from: number
  }
  companySizes?: string[]
  technologies?: Technologies
  excludeDomains?: string[]
  departmentSizes?: DepartmentSize[]
  primaryCountries?: string[]
  webTrafficVisits?: {
    to: number
    from: number
  }
  excludeIndustries?: string[]
  industryCategories?: IndustryCategories
  excludeIndustryCategories?: string[]
}

interface PersonParams {
  keywords?: string[]
  countries?: string[]
  jobTitles?: string[]
  departments?: string[]
  seniorities?: string[]
  excludeJobTitles?: string[]
}

export interface CampaignV2 {
  id: number
  createdAt: string
  updatedAt: string
  createdBy: number | null
  updatedBy: number | null
  isDeleted: boolean
  name: string
  status: string
  painPoints: string[]
  proofPoints: string[]
  keyFeatures: string[]
  isActive: boolean
  approchId: number | null
  approachInstructions: ApproachInstruction[]
  productServiceDescription: string
  purpose: string
  productServiceName: string
  productService: 'product' | 'service'
  targetCompanyProductService: 'product' | 'service'
  pricePerYearUSD: number
  jobTitles: string[] | null
  targetPreviousLeads: boolean
  allowSendingFrom: string
  allowSendingTo: string
  followups: FollowUp[]
  dayOfWeek: number[]
  keywords: string[] | null
  locations: string[] | null
  leadPerCompany: number
  numEmployeesRange: NumEmployeesRange | null
  leadsPerDay: number
  lastProcessedAt: string
  toneId: number
  personalityId: number
  languageId: number
  parentId: number
  isCurrent: boolean
  leadSource: 'CSV' | 'Lead Database'
  personParams: PersonParams
  companyParams: CompanyParams
  totalEstimatedLeads: number
  totalGeneratedLeads: number
  totalEmailReply: number
  totalLinkedinReply: number
  totalConnectionAccepted: number
  campaignPlatforms: ('EMAIL' | 'LINKEDIN')[]
  baseColumn: {
    userOrganizationId: number | null
  }
  tone?: {
    id: number
    type: string
    createdAt: string
    updatedAt: string
    createdBy: number | null
    updatedBy: number | null
    isDeleted: boolean
  }
  personality?: {
    id: number
    type: string
    createdAt: string
    updatedAt: string
    createdBy: number | null
    updatedBy: number | null
    isDeleted: boolean
  }
  campaignMailboxes: Array<{
    id: number
    createdAt: string
    updatedAt: string
    createdBy: number | null
    updatedBy: number | null
    isDeleted: boolean
    campaignId: number
    mailboxId: number
  }>
  linkedinAccounts: Array<{
    id: number
    createdAt: string
    updatedAt: string
    createdBy: number | null
    updatedBy: number | null
    isDeleted: boolean
    campaignId: number
    linkedinAccountId: number
  }>
  workflows: any[]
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
  type: MessageType
  order: number
  instruction: string
  // isCustom: boolean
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
  // LinkedIn specific fields
  linkedin_headline?: string
  linkedin_summary?: string
  linkedin_current_position?: string
  linkedin_company?: string
  linkedin_industry?: string
  linkedin_mutual_connections?: number
  linkedin_profile_url?: string
}

// Export the interfaces
export interface GeneratedContent {
  type: MessageType
  order: number
  body: string
  subject: string | null
}

export interface GenerationContext {
  instructions: GenerateEmailInstruction[]
  lead: any | null
  campaignId: number | null
  userOrganizationId: number | null
  leadId: number | null
}

export interface GenerateEmailResponse {
  contents: GeneratedContent[]
  context: GenerationContext
}

// Update the generateEmail function
export const generateEmail = async (payload: GenerateEmailPayload): Promise<GenerateEmailResponse> => {
  try {
    const route = '/content/generate-sample'
    const response = await postRequest(route, payload, { timeout: 180000 })
    return response // Return the raw response as it matches our interface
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
    const route = '/content/tones'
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
    const route = '/content/personalities'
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
    const route = '/content/languages'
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
  companyParams: any
  personParams: any
  campaignLinkedinAccounts: any[]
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
  campaignSettings?: {
    workflow: any
    allowSendingFrom: string
    allowSendingTo: string
    followups: Followup[]
    dayOfWeek: number[]
  }
  painPoints: string[] | null
  keyFeatures: string[] | null

  seniorities: string[] | null
  jobTitles: string[] | null
  excludeJobTitles: string[] | null
  departments: string[] | null
  countries: string[] | null
  keywordsPeople: string[] | null
  lookalikeDomains?: string[] | null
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
  departmentSizes: departmentSizes[] | null
  keywordsCompanies?: {
    mode: string
    keywords: string[]
  } | null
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
  workflowId: number
}

export type MessageType =
  | 'subject'
  | 'email'
  | 'followup'
  | 'linkedin_message'
  | 'linkedin_followup'
  | 'linkedin_connection_message'
