import { getRequest } from '../axiosWrapper'

// Interface definitions based on the API response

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
  organization_id: string
  organization_name: string
}

export interface LeadEmploymentHistory {
  id: number
  createdAt: string
  updatedAt: string
  createdBy: number | null
  updatedBy: number | null
  isDeleted: boolean
  history: LeadEmploymentHistoryItem[]
}

export interface Lead {
  recipientCompany: any
  lead: any
  id: number
  createdAt: string
  updatedAt: string
  createdBy: number | null
  updatedBy: number | null
  isDeleted: boolean
  referenceId: string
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
  state: string
  city: string
  country: string
  phoneNumbers: string[]
  leadEducationHistory: any | null // Update this type if you have more details
  leadEmploymentHistory: LeadEmploymentHistory
}

export interface RecipientCompany {
  id: number
  createdAt: string
  updatedAt: string
  createdBy: number | null
  updatedBy: number | null
  isDeleted: boolean
  referenceId: string
  companyName: string
  website: string
  linkedinURL: string
  facebookURL: string
  twitterURL: string
  phoneNumbers: string[]
  logoURL: string
  primaryDomain: string
}

export interface LeadResponse {
  id: number
  createdAt: string
  updatedAt: string
  createdBy: number | null
  updatedBy: number | null
  isDeleted: boolean
  lead: Lead
  recipientCompany: RecipientCompany
}

// Service function to get leads data
export const getLeads = async (): Promise<LeadResponse[]> => {
  try {
    const response = await getRequest('/leads')
    return response as LeadResponse[]
  } catch (error) {
    console.error('Error getting leads:', error)
    throw error // Rethrow error to be handled by the calling function
  }
}
