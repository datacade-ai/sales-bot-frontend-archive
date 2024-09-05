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
  leads_id: number
  leads_first_name: string
  leads_last_name: string
  leads_linkedin_url: string
  leads_title: string
  leads_photo_url: string
  leads_twitter_url: string | null
  leads_github_url: string | null
  leads_facebook_url: string | null
  leads_headline: string
  leads_email: string
  leads_state: string | null
  leads_city: string | null
  leads_country: string
  leads_phone_numbers: string[]
  recipientCompany_name: string
  recipientCompany_website: string
  recipientCompany_linkedin_url: string
  recipientCompany_facebook_url: string | null
  recipientCompany_twitter_url: string | null
  recipientCompany_phone_numbers: string[]
  recipientCompany_logo_url: string
  recipientCompany_primary_domain: string
  leadEducationHistory_education: any | null
  leadEmploymentHistory_employment: LeadEmploymentHistoryItem[]
  campaign_id: number
  talkingPoints: any | null
}

export interface LeadsApiResponse {
  totalRecords: number
  totalPages: number
  currentPage: number
  recordsOnPage: number
  content: LeadResponse[]
}

export const getLeads = async (): Promise<LeadsApiResponse> => {
  try {
    const response = await getRequest('/leads')
    return response as LeadsApiResponse
  } catch (error) {
    console.error('Error getting leads:', error)
    throw error
  }
}
