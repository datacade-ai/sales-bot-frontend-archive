import { getRequest } from '../axiosWrapper'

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
  talkingPoints: any | null
  campaignId: number | null
}

export interface LeadsApiResponse {
  totalRecords: number
  totalPages: number
  currentPage: number
  recordsOnPage: number
  content: LeadResponse[]
}

export const getLeads = async (page: number = 1, recordsPerPage: number = 10): Promise<LeadsApiResponse> => {
  try {
    const response = await getRequest(`/leads?page=${page}&recordsPerPage=${recordsPerPage}`)
    return response as LeadsApiResponse
  } catch (error) {
    console.error('Error getting leads:', error)
    throw error
  }
}
