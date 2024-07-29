// src/context/campaign.tsx/CampaignContext.tsx

import React, { createContext, useState, ReactNode } from 'react'
import { useRouter } from 'next/router'
import { createCampaign, getCampaigns } from 'src/services/campaign/campaign.service'

interface CampaignDetails {
  campaign_id: number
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

interface CampaignPayload {
  name: string
  is_deleted: boolean
  is_active: boolean
  created_by: number
  organization_id: number
  campaign_details: CampaignDetails
  campaign_settings: CampaignSettings
}

interface CampaignResponse {
  success: boolean
  data: Campaign
}

interface GetCampaignsResponse {
  success: boolean
  data: Campaign[]
}

const defaultProvider = {
  campaign: null,
  loading: true,
  campaigns: [] as Campaign[],
  setCampaign: (campaign: Campaign | null) => {},
  setLoading: (loading: boolean) => {},
  createCampaign: async (payload: CampaignPayload) => {},
  getCampaigns: async () => {}
}

const CampaignContext = createContext<{
  campaign: Campaign | null
  campaigns: Campaign[]
  loading: boolean
  setCampaign: (campaign: Campaign | null) => void
  setLoading: (loading: boolean) => void
  createCampaign: (payload: CampaignPayload) => Promise<void>
  getCampaigns: () => Promise<void>
}>(defaultProvider)

type Props = {
  children: ReactNode
}

const CampaignProvider = ({ children }: Props) => {
  const [campaign, setCampaign] = useState<Campaign | null>(defaultProvider.campaign)
  const [campaigns, setCampaigns] = useState<Campaign[]>(defaultProvider.campaigns)
  const [loading, setLoading] = useState<boolean>(defaultProvider.loading)

  const router = useRouter()

  const handleCreateCampaign = async (payload: CampaignPayload) => {
    setLoading(true)
    try {
      const response: CampaignResponse = await createCampaign(payload)
      if (response.success) {
        setCampaign(response.data)
        router.push('/campaigns') // Redirect to campaigns page after creation
      } else {
        console.error('Failed to create campaign:', response)
      }
    } catch (error) {
      console.error('Failed to create campaign:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleGetCampaigns = async () => {
    setLoading(true)
    try {
      const response: GetCampaignsResponse = await getCampaigns()
      if (response.success) {
        setCampaigns(response.data)
      } else {
        console.error('Failed to fetch campaigns:', response)
      }
    } catch (error) {
      console.error('Failed to fetch campaigns:', error)
    } finally {
      setLoading(false)
    }
  }

  const values = {
    campaign,
    campaigns,
    loading,
    setCampaign,
    setLoading,
    createCampaign: handleCreateCampaign,
    getCampaigns: handleGetCampaigns
  }

  return <CampaignContext.Provider value={values}>{children}</CampaignContext.Provider>
}

export { CampaignContext, CampaignProvider, type CampaignDetails }
