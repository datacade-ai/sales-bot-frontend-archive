import { postRequest, getRequest, putRequest, deleteRequest } from '../axiosWrapper'

export interface CampaignDetails {
  productServiceDescription: string
  purpose: string
  productServiceName: string
  productService: string
  pricePerYearUSD: number
  jobTitles: string[]
  painPoints: string[]
  keyFeatures: string[]
  proofPoints: string[]
}

export interface CampaignSettings {
  emailSendTime: string
  timezone: string
}

export interface searchParameters {
  keywords: string[]
  locations: string[]
  leadPerCompany: number
  numEmployeesRange: {
    minimum: number
    maximum: number
  }
}

export interface Campaign {
  id: number
  createdAt: string
  updatedAt: string
  createdBy: number
  updatedBy: number | null
  isDeleted: boolean
  name: string
  status: string
  version: number
  isActive: boolean
  isPublished: boolean
  duplicateCampaignId: number | null
  originalCampaignId: number | null
  campaignDetails: CampaignDetails
  campaignSettings: CampaignSettings
  searchParameters: searchParameters
}

export interface CampaignResponse {
  success: boolean
  data: Campaign
}

export interface GetCampaignsResponse {
  success: boolean
  data: Campaign[]
}

export interface CreateCampaignPayload {
  campaign: {
    name: string
  }
  campaignDetails: CampaignDetails
  campaignSettings: CampaignSettings
  searchParameters: searchParameters
}

export const createCampaign = async (payload: CreateCampaignPayload): Promise<CampaignResponse> => {
  return postRequest('/campaigns', payload)
    .then(response => ({ success: true, data: response.data }))
    .catch(error => {
      console.error('Error creating campaign:', error)
      throw error
    })
}

export const getCampaigns = async (): Promise<GetCampaignsResponse> => {
  return getRequest('/campaigns')
    .then(response => ({ success: true, data: response }))
    .catch(error => {
      console.error('Error fetching campaigns:', error)
      throw error
    })
}

export const getCampaignById = async (id: number): Promise<CampaignResponse> => {
  return getRequest(`/campaigns/${id}`)
    .then(response => ({ success: true, data: response.data }))
    .catch(error => {
      console.error(`Error fetching campaign with id ${id}:`, error)
      throw error
    })
}

// export const updateCampaign = async (id: number, payload: CampaignPayload): Promise<CampaignResponse> => {
//   return putRequest(`/campaigns/${id}`, payload)
//     .then(response => ({ success: true, data: response.data })) // Align with CampaignResponse
//     .catch(error => {
//       console.error(`Error updating campaign with id ${id}:`, error)
//       throw error
//     })
// }

export const duplicateCampaign = async (id: number): Promise<CampaignResponse> => {
  return postRequest(`/campaigns/duplicate/${id}`)
    .then(response => ({ success: true, data: response.data })) // Return correct type
    .catch(error => {
      console.error(`Error duplicating campaign with id ${id}:`, error)
      throw error
    })
}

export const deleteCampaign = async (id: number): Promise<any> => {
  return deleteRequest(`/campaigns/${id}`)
    .then(response => response.data) // No need to wrap this in success
    .catch(error => {
      console.error(`Error deleting campaign with id ${id}:`, error)
      throw error
    })
}
