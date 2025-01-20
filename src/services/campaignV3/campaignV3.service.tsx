import { postRequest, getRequest } from '../axiosWrapper'
import { GenerateEmailInstruction } from '../campaignV2/campaignV2.service'

// interface for campaignV3

// interface for campaign to be used in campaignV3
export interface Campaign {
  name: string
}

// interface for campaignDetails to be used in campaignV3

export interface campaignDetails {
  productServiceDescription: string
  purpose: string
  productServiceName: string
  productService: string
  painPoints: string[]
  keyFeatures: string[]
  proofPoints: string[]
  targetCompanyProductService: string
  pricePerYearUSD: number
  toneId: number
  personalityId: number
  languageId: number
  instructions: GenerateEmailInstruction[]
  leadsPerDay: number
}

// interface for campaignSettings to be used in campaignV3

// first the interface for followup to be used in campaignSettings
export interface followup {
  order: number
  daysAfter: number
}

export interface campaignSettings {
  allowSendingFrom: string
  allowSendingTo: string
  followups: followup[]
  dayOfWeek: number[]
}

// interface for peopleFilter to be used in campaignV3

// export interface states {
//   country: string
//   abbreviation: string
// }

export interface peopleFilters {
  seniorities: string[] | null
  jobTitles: string[] | null
  excludeJobTitles: string[] | null
  departments: string[] | null
  countries: string[] | null
  //   states: states[] | null
  keywords: string[] | null
}

// interface for companyFilters to be used in campaignV3

export interface yearFounded {
  to: number
  from: number
}

export interface employeeCountOcean {
  to: number
  from: number
}

export interface webTrafficVisits {
  to: number
  from: number
}

export interface departmentSizes {
  to: number
  from: number
  department: string
}

export interface headquarterGeolocation {
  radius: number
  latitude: number
  longitude: number
}

export interface geolocation {
  radius: number
  latitude: number
  longitude: number
}

export interface states {
  country: string
  abbreviation: string
}

export interface primaryStates {
  country: string
  abbreviation: string
}

export interface industries {
  mode: 'anyOf' | 'allOf'
  industries: string[]
}

export interface technologies {
  mode: 'anyOf' | 'allOf'
  technologies: string[]
}

// export interface companiesFilters {
//   minScore: number
//   includeDomains: string[] | null
//   excludeDomains: string[] | null
//   companySizes: string[] | null
//   ecommerce: boolean | null
//   yearFounded: yearFounded | null
//   revenues: string[] | null
//   //   employeeCountOcean: employeeCountOcean | null
//   employeeCountOcean: {
//     to: number
//     from: number
//   } | null
//   webTrafficVisits: webTrafficVisits | null
//   departmentSizes: departmentSizes[] | null
//   headquarterGeolocation: headquarterGeolocation | null
//   geolocation: geolocation | null
//   states: states[] | null
//   //   primaryStates: primaryStates[] | null
//   countries: string[] | null
//   primaryCountries: string[] | null
//   industries: industries[] | null
//   excludeIndustries: string[] | null
//   excludeIndustryCategories: string[] | null
//   //   technologies: technologies | null
//   technologies: {
//     mode: 'anyOf' | 'allOf'
//     technologies: string[]
//   } | null
// }
export interface companiesFilters {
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
  countriesCount?: {
    to: number
    from: number
  } | null
  revenues: ('0-1M' | '1-10M' | '10-50M' | '50-100M' | '100-500M' | '500-1000M' | '>1000M')[] | null
  employeeCountOcean: {
    to: number
    from: number
  } | null
  webTrafficVisits: webTrafficVisits | null
  mobileApps?: {
    to: number
    from: number
  } | null
  headquarterGeolocation: headquarterGeolocation | null
  //   geolocation: geolocation | null
  locationsCount?: {
    to: number
    from: number
  } | null
  departmentSizes: departmentSizes[] | null
  keywords?: {
    mode: string
    keywords: string[]
  } | null
  states: states[] | null
  employeeCountLinkedin?: {
    to: number
    from: number
  } | null
  countries: string[] | null
  primaryCountries: string[] | null
  industries: {
    mode: string
    industries: string[]
  } | null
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
}

// interface for campaignMailboxes to be used in campaignV3

export interface campaignMailboxes {
  mailboxIds: number[]
}

// finally the interface for campaignV3

export interface campaignV3 {
  campaign: Campaign
  campaignDetails: campaignDetails
  campaignSettings: campaignSettings
  searchParameters: {}
  peopleFilters: peopleFilters
  companiesFilters: companiesFilters
  campaignMailboxes: number[]
  leadSource: 'Lead Database' | 'CSV'
}

export const createCampaignV3 = async (campaignV3: campaignV3): Promise<campaignV3> => {
  try {
    const route = '/campaigns'
    const response = await postRequest(route, campaignV3)
    return response
  } catch (error) {
    console.error('Error in createCampaignV3:', error)
    throw error
  }
}
