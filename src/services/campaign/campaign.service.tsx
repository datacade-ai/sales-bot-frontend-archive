import { postRequest, getRequest, putRequest, deleteRequest } from '../axiosWrapper'

interface CampaignDetails {
  campaign_id: number // Update type to number to match API response
  product_service_description: string
  pain_points: string[]
  key_features: string[]
  proof_points: string[]
  purpose: string
  product_service_name: string
  product_service: string
  price_per_year_usd: number
  job_titles: string[]
  target_prev_leads: boolean
  search_parameters: {
    keywords: string[]
    locations: string[]
    num_employees_range: {
      minimum: number
      maximum: number
    }
    lead_per_company: number
  }
}

interface CampaignSettings {
  email_send_time: string
  timezone: string
}

interface CampaignPayload {
  name: string
  created_by: number
  organization_id: number
  campaign_details: CampaignDetails
  campaign_settings: CampaignSettings
}

interface CampaignResponse {
  success: boolean
  data: Campaign
}

interface Campaign {
  id: number
  name: string
  is_deleted: boolean
  is_active: boolean
  is_published: boolean
  original_campaign_id: number | null
  user_organization_id: number | null
  duplicate_campaign_id: number | null
  status: string | null
  version: number
  created_at: string
  updated_at: string
  campaign_details: CampaignDetails
  campaign_settings: CampaignSettings
}

interface GetCampaignsResponse {
  success: boolean
  data: Campaign[]
}

export const createCampaign = async (payload: CampaignPayload): Promise<CampaignResponse> => {
  return postRequest('/campaigns', payload)
    .then(response => response.data)
    .catch(error => {
      console.error('Error creating campaign:', error)
      throw error
    })
}

export const getCampaigns = async (): Promise<GetCampaignsResponse> => {
  return getRequest('/campaigns?page=1&limit=100')
    .then(response => {
      return { success: true, data: response.data }
    })
    .catch(error => {
      console.error('Error fetching campaigns:', error)
      throw error
    })
}

export const getCampaignById = async (id: number): Promise<CampaignResponse> => {
  return getRequest(`/campaigns/${id}`)
    .then(response => {
      return { success: true, data: response }
    })
    .catch(error => {
      console.error(`Error fetching campaign with id ${id}:`, error)
      throw error
    })
}

export const updateCampaign = async (id: number, payload: CampaignPayload): Promise<CampaignResponse> => {
  return putRequest(`/campaigns/${id}`, payload)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error updating campaign with id ${id}:`, error)
      throw error
    })
}

export const duplicateCampaign = async (id: number): Promise<CampaignResponse> => {
  return postRequest(`/campaigns/duplicate/${id}`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error duplicating campaign with id ${id}:`, error)
      throw error
    })
}

export const deleteCampaign = async (id: number): Promise<any> => {
  return deleteRequest(`/campaigns/${id}`)
    .then(response => response.data)
    .catch(error => {
      console.error(`Error deleting campaign with id ${id}:`, error)
      throw error
    })
}
