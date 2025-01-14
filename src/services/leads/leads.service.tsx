import { getRequest, postRequest } from '../axiosWrapper'

export interface LeadEmploymentHistoryItem {
  id: string
  _id: string
  key: string
  kind: string | null
  major: string | null
  title: string
  degree: string | null
  emails: string[] | null
  current: boolean
  end_date: string | null
  created_at: string | null
  start_date: string
  updated_at: string | null
  description: string | null
  grade_level: string | null
  raw_address: string | null
  organization_id: string | null
  organization_name: string
}

export interface Lead {
  first_name: string
  last_name: string
  linkedin_url: string
  title: string
  photo_url: string
  twitter_url: string | null
  github_url: string | null
  facebook_url: string | null
  headline: string
  email: string
  state: string | null
  city: string | null
  country: string
  phone_numbers: string[]
  leadEducationHistory_education: any | null
  leadEmploymentHistory_employment: LeadEmploymentHistoryItem[]
}

export interface RecipientCompany {
  name: string
  website: string
  linkedin_url: string
  facebook_url: string | null
  twitter_url: string | null
  phone_numbers: string[]
  logo_url: string
  primary_domain: string
}

export interface TalkingPointSource {
  url: string
  reason: string
  is_relevant: boolean
}

export interface TalkingPointItem {
  question: string
  answer: string
  sources: TalkingPointSource[]
}

export interface TalkingPointsOldFormat {
  basic_info: TalkingPointItem[]
  research_results: TalkingPointItem[]
}

export interface TalkingPointsNewFormat {
  research_report: string
  context: any
}

export type TalkingPoints = TalkingPointsOldFormat | TalkingPointsNewFormat

export interface LeadResponse {
  createdAt: string | number | Date
  id: number
  firstName: string
  lastName: string
  linkedinURL: string
  title: string
  photoURL: string
  twitterURL: string | null
  githubURL: string | null
  facebookURL: string | null
  headline: string
  email: string
  state: string | null
  city: string | null
  country: string
  phoneNumbers: string[]
  companyName: string
  website: string
  recipientCompanyLinkedinURL: string
  recipientCompanyFacebookURL: string | null
  recipientCompanyTwitterURL: string | null
  recipientCompanyPhoneNumbers: string[]
  logoURL: string
  primaryDomain: string
  educationHistory: any | null
  employmentHistory: LeadEmploymentHistoryItem[]
  talkingPoints: TalkingPoints
  campaignId: number | null
  communicationHistory: {
    createdAt: string
    organizationLeadId: number
    channel: string
    isIncoming: boolean
  }[]
  // oid: number
}

export interface LeadListItem {
  organizationLeadCreatedAt: string | null
  companyLogoURL: string | null
  isDiscarded: boolean
  leadId: number
  firstName: string
  lastName: string
  photoURL: string | null
  email: string
  companyName: string
  campaignName: string | null
  lastCommunication: string | null
  leadStatus: string
  leadTitle: string
}

export interface LeadsListApiResponse {
  data: LeadListItem[]
  meta: {
    itemsPerPage: number
    totalItems: number
    currentPage: number
    totalPages: number
    sortBy: [string, string][]
  }
  links: {
    current: string
    next: string | null
    last: string
  }
}

export interface LeadFilters {
  firstName?: string
  lastName?: string
  email?: string
  companyName?: string
  campaignName?: string
}

export const getLeadsList = async (
  page: number = 1,
  limit: number = 10,
  filterParams: string = '',
  search: string = ''
): Promise<LeadsListApiResponse> => {
  try {
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    })

    if (search) {
      queryParams.append('search', search)
    }

    let url = `/leads?${queryParams.toString()}`

    if (filterParams) {
      url += `&${filterParams}`
    }

    console.log('API call URL:', url)
    const response = await getRequest(url)
    return response as LeadsListApiResponse
  } catch (error) {
    console.error('Error getting leads list:', error)
    throw error
  }
}

export const getLeadById = async (id: number): Promise<LeadResponse> => {
  try {
    const response = await getRequest(`/leads/?leadId=${id}`)
    // Return the response directly without parsing
    return response.content as LeadResponse
  } catch (error) {
    console.error('Error getting lead by ID:', error)
    throw error
  }
}

export enum DiscardReason {
  INVALID_LEAD = 'Invalid Lead',
  INVALID_COMPANY = 'Invalid Company',
  INVALID_LEAD_AND_COMPANY = 'Invalid Lead and Company'
}

export const discardLead = async (leadId: number, reasonForDiscard: DiscardReason): Promise<void> => {
  try {
    await postRequest('/leads/discard', { leadId, reasonForDiscard })
  } catch (error) {
    console.error('Error discarding lead:', error)
    throw error
  }
}
