import * as React from 'react'
import Box from '@mui/material/Box'
import Drawer from '@mui/material/Drawer'
import CssBaseline from '@mui/material/CssBaseline'
import { Button, CircularProgress } from '@mui/material'
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import { useEffect, useState } from 'react'
import { companiesFilters, peopleFilters } from 'src/services/campaignV2/campaignV2.service'
import { useOceanLeads } from 'src/context/oceanLeads/OceanLeadsContext'
import { postRequest } from 'src/services/axiosWrapper'
import PeopleFilter from './DrawerComponents/PeopleFilter'
import { useOcean } from 'src/context/OceanCamp/OceanContext'
import CompaniesFilter from './DrawerComponents/CompaniesFilter'
import getSampleLeads from 'src/services/campaignV2/Ocean/ocean.service'

interface CampaignData {
  peopleFilters: peopleFilters
  companiesFilters: companiesFilters
}

interface OceanStep1Props {
  campaignData: CampaignData
  onUpdate: (data: Partial<CampaignData>) => void
  moveToNext?: (value: boolean) => void
}

const drawerWidth = 400

export default function PermanentDrawerLeft({ onUpdate, moveToNext }: OceanStep1Props) {
  const { campaignMall, addedCompanies, addedPeople, setClearAllFilters, clearAllFilters, remount, changeTab } =
    useOcean()
  const { setLeads, setTotalAvailable } = useOceanLeads()
  const [activeTab, setActiveTab] = useState(0)

  useEffect(() => {
    if (remount) {
      setActiveTab(1)
      console.log('remount in permanent drawer left')
    }
  }, [remount])

  useEffect(() => {
    if (activeTab === 1) {
      setActiveTab(0)
    } else {
      setActiveTab(1)
    }
  }, [changeTab])

  useEffect(() => {
    if (clearAllFilters) {
      // Only run the tab toggle when clearAllFilters is true
      console.log('clearAllFilters in permanent drawer left', clearAllFilters)
      if (activeTab === 1) {
        setActiveTab(0)
      } else {
        setActiveTab(1)
      }
      setClearAllFilters(false) // Reset after handling
    }
  }, [clearAllFilters])

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue)
  }

  const handleCountriesCodes: any = async (countries: string[]) => {
    const promises = countries.map(async country => {
      try {
        const response = await fetch(`https://example.invalid${encodeURIComponent(country)}`)
        const data = await response.json()
        return data[0]?.cca2.toLowerCase().replace(' ', '')
      } catch (error) {
        console.error(`Error fetching country code for ${country}:`, error)
        return undefined
      }
    })

    const results = await Promise.all(promises)
    return results.filter(Boolean) as string[]
  }

  useEffect(() => {
    console.log('People filter updated:')
  }, [])

  const [isApplying, setIsApplying] = useState(false)

  // Modify your handleApply function

  const checkCampaignData = () => {
    console.log('addedCompanies', addedCompanies)
    console.log('addedPeople', addedPeople)
    console.log('campaignData from context', campaignMall)
  }

  const handleApply = async () => {
    checkCampaignData()

    console.log('before apply is set true')
    setIsApplying(true)

    console.log('after apply is set true')
    checkCampaignData()

    window.dispatchEvent(new CustomEvent('leadsLoading', { detail: { isLoading: true } }))

    try {
      // Check if at least one field has data
      const hasData = addedCompanies || addedPeople

      if (!hasData) {
        // You can show an error message here using your preferred notification system
        alert('Please fill in at least one field before applying filters')
        return
      }

      // Convert country names to codes first
      const peopleCountryCodes =
        campaignMall.peopleFilters.countries && campaignMall.peopleFilters.countries.length !== 0
          ? await handleCountriesCodes(campaignMall.peopleFilters.countries)
          : []
      const companyCountryCodes =
        campaignMall.companiesFilters.countries && campaignMall.companiesFilters.countries.length !== 0
          ? await handleCountriesCodes(campaignMall.companiesFilters.countries)
          : []
      const primaryCountryCodes =
        campaignMall.companiesFilters.primaryCountries && campaignMall.companiesFilters.primaryCountries.length !== 0
          ? await handleCountriesCodes(campaignMall.companiesFilters.primaryCountries)
          : []

      const newFilter = {
        ...(campaignMall.peopleFilters.seniorities &&
          campaignMall.peopleFilters.seniorities.length > 0 && { seniorities: campaignMall.peopleFilters.seniorities }),
        ...(campaignMall.peopleFilters.jobTitles &&
          campaignMall.peopleFilters.jobTitles.length > 0 && { jobTitles: campaignMall.peopleFilters.jobTitles }),
        ...(campaignMall.peopleFilters.excludeJobTitles &&
          campaignMall.peopleFilters.excludeJobTitles.length > 0 && {
            excludeJobTitles: campaignMall.peopleFilters.excludeJobTitles
          }),
        ...(campaignMall.peopleFilters.departments &&
          campaignMall.peopleFilters.departments.length > 0 && { departments: campaignMall.peopleFilters.departments }),
        ...(peopleCountryCodes.length > 0 && { countries: peopleCountryCodes }),
        ...(campaignMall.peopleFilters.keywords &&
          campaignMall.peopleFilters.keywords.length > 0 && { keywords: campaignMall.peopleFilters.keywords })
      }

      const companiesFilter: companiesFilters = {
        ...(campaignMall.companiesFilters.excludeDomains &&
          campaignMall.companiesFilters.excludeDomains.length > 0 && {
            excludeDomains: campaignMall.companiesFilters.excludeDomains
          }),
        ...(campaignMall.companiesFilters.companySizes &&
          campaignMall.companiesFilters.companySizes.length > 0 && {
            companySizes: campaignMall.companiesFilters.companySizes
          }),
        ...(campaignMall.companiesFilters.keywords &&
          campaignMall.companiesFilters.keywords.keywords &&
          campaignMall.companiesFilters.keywords.keywords.length > 0 && {
            keywords: {
              mode: campaignMall.companiesFilters.keywords.mode,
              keywords: campaignMall.companiesFilters.keywords.keywords
            }
          }),

        ...(campaignMall.companiesFilters.ecommerce && { ecommerce: campaignMall.companiesFilters.ecommerce }),
        ...(campaignMall.companiesFilters.yearFounded &&
          campaignMall.companiesFilters.yearFounded.from !== null &&
          campaignMall.companiesFilters.yearFounded.to !== null && {
            yearFounded: campaignMall.companiesFilters.yearFounded
          }),
        ...(campaignMall.companiesFilters.revenues &&
          campaignMall.companiesFilters.revenues.length > 0 && {
            revenues: campaignMall.companiesFilters.revenues as (
              | '0-1M'
              | '1-10M'
              | '10-50M'
              | '50-100M'
              | '100-500M'
              | '500-1000M'
              | '>1000M'
            )[]
          }),

        ...(primaryCountryCodes.length > 0 && { primaryCountries: primaryCountryCodes }),

        ...(campaignMall.companiesFilters.industries?.industries &&
          campaignMall.companiesFilters.industries.industries.length > 0 && {
            industries: campaignMall.companiesFilters.industries
          }),
        ...(campaignMall.companiesFilters.industryCategories?.industryCategories &&
          campaignMall.companiesFilters.industryCategories.industryCategories.length > 0 && {
            industryCategories: campaignMall.companiesFilters.industryCategories
          }),

        ...(campaignMall.companiesFilters.departmentSizes &&
          campaignMall.companiesFilters.departmentSizes.length > 0 && {
            departmentSizes: campaignMall.companiesFilters.departmentSizes
          }),

        ...(campaignMall.companiesFilters.webTrafficVisits &&
          campaignMall.companiesFilters.webTrafficVisits.from !== null &&
          campaignMall.companiesFilters.webTrafficVisits.to !== null && {
            webTrafficVisits: campaignMall.companiesFilters.webTrafficVisits
          }),

        ...(companyCountryCodes.length > 0 && { countries: companyCountryCodes }),

        ...(campaignMall.companiesFilters.technologies &&
          campaignMall.companiesFilters.technologies.technologies &&
          campaignMall.companiesFilters.technologies.technologies.length > 0 && {
            technologies: campaignMall.companiesFilters.technologies
          }),

        ...(campaignMall.companiesFilters.excludeIndustries &&
          campaignMall.companiesFilters.excludeIndustries.length > 0 && {
            excludeIndustries: campaignMall.companiesFilters.excludeIndustries
          }),

        ...(campaignMall.companiesFilters.excludeIndustryCategories &&
          campaignMall.companiesFilters.excludeIndustryCategories.length > 0 && {
            excludeIndustryCategories: campaignMall.companiesFilters.excludeIndustryCategories
          })
      }

      const finalFilter = {
        context: {},
        peopleFilters: {
          ...(campaignMall.peopleFilters.seniorities &&
            campaignMall.peopleFilters.seniorities.length > 0 && {
              seniorities: campaignMall.peopleFilters.seniorities
            }),
          ...(campaignMall.peopleFilters.jobTitles &&
            campaignMall.peopleFilters.jobTitles.length > 0 && { jobTitles: campaignMall.peopleFilters.jobTitles }),
          ...(campaignMall.peopleFilters.excludeJobTitles &&
            campaignMall.peopleFilters.excludeJobTitles.length > 0 && {
              excludeJobTitles: campaignMall.peopleFilters.excludeJobTitles
            }),
          ...(campaignMall.peopleFilters.departments &&
            campaignMall.peopleFilters.departments.length > 0 && {
              departments: campaignMall.peopleFilters.departments
            }),
          ...(peopleCountryCodes.length > 0 && { countries: peopleCountryCodes }),
          ...(campaignMall.peopleFilters.keywords &&
            campaignMall.peopleFilters.keywords.length > 0 && { keywords: campaignMall.peopleFilters.keywords })
          // Default values for optional fields
        },
        companiesFilters: {
          ...(campaignMall.companiesFilters.excludeDomains &&
            campaignMall.companiesFilters.excludeDomains.length > 0 && {
              excludeDomains: campaignMall.companiesFilters.excludeDomains
            }),
          ...(campaignMall.companiesFilters.companySizes &&
            campaignMall.companiesFilters.companySizes.length > 0 && {
              companySizes: campaignMall.companiesFilters.companySizes
            }),
          ...(campaignMall.companiesFilters.keywords &&
            campaignMall.companiesFilters.keywords.keywords &&
            campaignMall.companiesFilters.keywords.keywords.length > 0 && {
              keywords: {
                mode: campaignMall.companiesFilters.keywords.mode,
                keywords: campaignMall.companiesFilters.keywords.keywords
              }
            }),
          ...(campaignMall.companiesFilters.includeDomains &&
            campaignMall.companiesFilters.includeDomains.length > 0 && {
              includeDomains: campaignMall.companiesFilters.includeDomains
            }),
          ...(campaignMall.companiesFilters.ecommerce && { ecommerce: campaignMall.companiesFilters.ecommerce }),
          ...(campaignMall.companiesFilters.yearFounded &&
            campaignMall.companiesFilters.yearFounded.from !== null &&
            campaignMall.companiesFilters.yearFounded.to !== null && {
              yearFounded: campaignMall.companiesFilters.yearFounded
            }),
          ...(campaignMall.companiesFilters.revenues &&
            campaignMall.companiesFilters.revenues.length > 0 && {
              revenues: campaignMall.companiesFilters.revenues as (
                | '0-1M'
                | '1-10M'
                | '10-50M'
                | '50-100M'
                | '100-500M'
                | '500-1000M'
                | '>1000M'
              )[]
            }),
          ...(primaryCountryCodes.length > 0 && { primaryCountries: primaryCountryCodes }),
          ...(campaignMall.companiesFilters.industries &&
            campaignMall.companiesFilters.industries.industries &&
            campaignMall.companiesFilters.industries.industries.length > 0 && {
              industries: campaignMall.companiesFilters.industries
            }),
          ...(campaignMall.companiesFilters.industryCategories &&
            campaignMall.companiesFilters.industryCategories.industryCategories &&
            campaignMall.companiesFilters.industryCategories.industryCategories.length > 0 && {
              industryCategories: campaignMall.companiesFilters.industryCategories
            }),

          ...(campaignMall.companiesFilters.departmentSizes &&
            campaignMall.companiesFilters.departmentSizes.length > 0 && {
              departmentSizes: campaignMall.companiesFilters.departmentSizes
            }),

          ...(campaignMall.companiesFilters.webTrafficVisits &&
            campaignMall.companiesFilters.webTrafficVisits.from !== null &&
            campaignMall.companiesFilters.webTrafficVisits.to !== null && {
              webTrafficVisits: campaignMall.companiesFilters.webTrafficVisits
            }),

          ...(companyCountryCodes.length > 0 && { countries: companyCountryCodes }),

          ...(campaignMall.companiesFilters.technologies &&
            campaignMall.companiesFilters.technologies.technologies &&
            campaignMall.companiesFilters.technologies.technologies.length > 0 && {
              technologies: campaignMall.companiesFilters.technologies
            }),

          ...(campaignMall.companiesFilters.excludeIndustries &&
            campaignMall.companiesFilters.excludeIndustries.length > 0 && {
              excludeIndustries: campaignMall.companiesFilters.excludeIndustries
            }),

          ...(campaignMall.companiesFilters.excludeIndustryCategories &&
            campaignMall.companiesFilters.excludeIndustryCategories.length > 0 && {
              excludeIndustryCategories: campaignMall.companiesFilters.excludeIndustryCategories
            })
        },
        target: 0
      }
      console.log('finalFilter from post request', finalFilter)

      onUpdate({
        peopleFilters: newFilter,
        companiesFilters: companiesFilter
      })
      console.log('finalFilter before post request', finalFilter)
      const response = await getSampleLeads(finalFilter)
      console.log('response from post request', response)
      setLeads(response)
      setTotalAvailable(response.totalAvailable)
      moveToNext && moveToNext(true)
    } finally {
      setIsApplying(false)
      // Dispatch custom event to hide loading state
      window.dispatchEvent(new CustomEvent('leadsLoading', { detail: { isLoading: false } }))
    }
  }

  return (
    <Box
      sx={{
        display: 'flex',
        position: 'relative',
        zIndex: 1000,
        scrollbarColor: 'primary.main',
        overflow: 'hidden'
      }}
    >
      <CssBaseline />
      <Drawer
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          backgroundColor: 'primary.white !important',
          position: 'relative',
          '& .MuiDrawer-paper': {
            // border: '1px solid #E0E0E0',

            backgroundColor: 'white !important',
            width: drawerWidth,
            boxSizing: 'border-box',
            position: 'relative',
            height: '100%',
            borderRadius: '20px'
          },
          overflow: 'hidden'
        }}
        variant='permanent'
        anchor='left'
      >
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant='fullWidth'
          sx={{ mb: 2, position: 'sticky', top: 0, backgroundColor: 'primary.white', zIndex: 1000 }}
        >
          <Tab label='People Filter' />
          <Tab label='Company Filter' />
        </Tabs>
        <Box>
          {activeTab === 0 && <PeopleFilter key='people-filter' />}
          {activeTab === 1 && <CompaniesFilter key='company-filter' />}
        </Box>
        {/* <Box sx={{ position: 'absolute', bottom: 0, width: '100%', mb: 2 }}> */}
        <Box
          sx={{
            position: 'sticky',
            bottom: 0,
            width: '100%',
            py: 2,
            bgcolor: 'primary.white',
            zIndex: 1200, // Add higher z-index
            borderTop: '1px solid rgba(0, 0, 0, 0.12)', // Optional: adds visual separation
            boxShadow: '0px -2px 4px rgba(0, 0, 0, 0.05)' // Optional: adds subtle shadow
          }}
        >
          <Button
            sx={{
              mb: 2,
              background: 'none',
              bgcolor: 'primary.main',
              color: 'primary.white'
            }}
            onClick={handleApply}
            // onClick={checkCampaignData}
            variant='contained'
            fullWidth
            disabled={isApplying}
          >
            {isApplying ? <CircularProgress size={24} sx={{ color: 'primary.white' }} /> : 'Apply'}
          </Button>
        </Box>
      </Drawer>
      <Box component='main' sx={{ flexGrow: 1, p: 3 }}>
        {/* Main content goes here */}
      </Box>
    </Box>
  )
}
