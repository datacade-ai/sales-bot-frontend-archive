import * as React from 'react'
import Box from '@mui/material/Box'
import Drawer from '@mui/material/Drawer'
import CssBaseline from '@mui/material/CssBaseline'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import List from '@mui/material/List'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import InboxIcon from '@mui/icons-material/MoveToInbox'
import MailIcon from '@mui/icons-material/Mail'
import Autocomplete from '@mui/material/Autocomplete'
import { useTheme } from '@mui/material/styles'
import { TextField, Button, CircularProgress } from '@mui/material'
import { Chip, InputLabel, ListSubheader, Select, MenuItem, SelectChangeEvent } from '@mui/material'
import FormControl from '@mui/material/FormControl'
import Input from '@mui/material/Input'
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import { useEffect, useState } from 'react'
import options from '../options.json'
import AddIcon from '@mui/icons-material/Add'
import { companiesFilters, peopleFilters } from 'src/services/campaignV2/campaignV2.service'
import { allCountries } from 'src/utils/countries'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import axios from 'axios'
import { useOceanLeads } from 'src/context/oceanLeads/OceanLeadsContext'
import Accordion from '@mui/material/Accordion'
import AccordionSummary from '@mui/material/AccordionSummary'
import AccordionDetails from '@mui/material/AccordionDetails'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import Tooltip from '@mui/material/Tooltip'
import { motion } from 'framer-motion'
import Badge from '@mui/material/Badge'
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord'
import { postRequest } from 'src/services/axiosWrapper'

interface range {
  from: number | null
  to: number | null
}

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
const companySizeOptions = [
  '0-1',
  '2-10',
  '11-50',
  '51-200',
  '201-500',
  '501-1000',
  '1001-5000',
  '5001-10000',
  '10001-50000',
  '50001-100000',
  '100001-500000',
  '500000+'
] as const

const revenuesOptions = ['0-1M', '1-10M', '10-50M', '50-100M', '100-500M', '500-1000M', '>1000M']

// Add these helper functions before the component
const hasSeniorityData = (seniority: string[] | null) => seniority && seniority.length > 0

const hasRangeData = (range: range | null) => range && range.from !== null && range.to !== null

const hasJobTitleData = (jobTitle: string[], excludeJobTitle: string[]) =>
  jobTitle.length > 0 || excludeJobTitle.length > 0

const hasDepartmentData = (department: string[]) => department && department.length > 0

const hasKeywordsData = (keywords: string[]) => keywords.length > 0

const hasPeopleCountriesData = (peopleCountries: string[]) => peopleCountries.length > 0

const hasCompanySizeData = (companySize: string[]) => companySize.length > 0

const hasDomainsData = (includeDomains: string[], excludeDomains: string[], ecommerce: boolean) =>
  includeDomains.length > 0 || excludeDomains.length > 0 || ecommerce

const hasRevenuesData = (revenues: string[]) => revenues.length > 0

const hasDepartmentSizeData = (departmentSize: string | null) => departmentSize && departmentSize.length > 0

const hasExcludeIndustryCategories = (excludeIndustryCategories: string[]) => excludeIndustryCategories.length > 0

export default function PermanentDrawerLeft({ campaignData, onUpdate, moveToNext }: OceanStep1Props) {
  const { setLeads, setTotalAvailable } = useOceanLeads()
  const theme = useTheme()
  const [peopleFilter, setPeopleFilter] = useState<peopleFilters>({
    seniorities: [],
    jobTitles: [],
    excludeJobTitles: [],
    departments: [],
    countries: [],
    keywords: []
  })

  const [activeTab, setActiveTab] = useState(0)

  // states for people filter

  const [seniority, setSeniority] = useState<string[]>([]) // Add this state
  const [department, setDepartment] = useState<string[]>([]) // Add this state
  const [jobTitle, setJobTitle] = useState<string[]>([])
  const [keywords, setkeywords] = useState<string[]>([])

  const [excludeJobTitle, setExcludeJobTitle] = useState<string[]>([])
  const [newJobTitle, setNewJobTitle] = useState('')
  const [newExcludeJobTitle, setNewExcludeJobTitle] = useState('')
  const [newKeywords, setNewKeywords] = useState('')
  const [peopleCountries, setPeopleCountries] = useState<string[]>([])

  const handleSeniorityChange = (event: any, newValue: string[]) => {
    setSeniority(newValue)
  }

  const handleDepartmentChange = (event: any, newValue: string[]) => {
    setDepartment(newValue)
  }

  const handlePeopleCountriesChange = (event: any, newValue: string[]) => {
    setPeopleCountries(newValue)
  }

  const handleAddJobTitle = () => {
    if (newJobTitle.trim() && !jobTitle.includes(newJobTitle.trim())) {
      setJobTitle([...jobTitle, newJobTitle.trim()])
      setNewJobTitle('')
    }
  }

  const handleDeleteJobTitle = (titleToDelete: string) => {
    setJobTitle(jobTitle.filter(title => title !== titleToDelete))
  }

  const handleExcludeJobTitle = () => {
    if (newExcludeJobTitle.trim() && !excludeJobTitle.includes(newExcludeJobTitle.trim())) {
      setExcludeJobTitle([...excludeJobTitle, newExcludeJobTitle.trim()])
      setNewExcludeJobTitle('')
    }
  }

  const handleDeleteExcludeJobTitle = (titleToDelete: string) => {
    setExcludeJobTitle(excludeJobTitle.filter(title => title !== titleToDelete))
  }

  const handleKeywords = () => {
    if (newKeywords.trim() && !keywords.includes(newKeywords.trim())) {
      setkeywords([...keywords, newKeywords.trim()])
      setNewKeywords('')
    }
  }

  const handleDeleteKeywords = (titleToDelete: string) => {
    setkeywords(keywords.filter(title => title !== titleToDelete))
  }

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
    console.log('People filter updated:', peopleFilter)
  }, [peopleFilter])

  // states for companyFilter
  interface technology {
    mode: string
    technologies: string[]
  }

  interface industries {
    mode: string
    industries: string[]
  }
  interface industryCategories {
    mode: string
    industryCategories: string[]
  }

  interface ranges {
    from: number | null
    to: number | null
  }

  interface departmentSize extends ranges {
    department?: string
  }

  // const [companySize, setCompanySize] = useState<string[]>([])
  const [companySize, setCompanySize] = useState<string[]>([])
  const [includeDomains, setIncludeDomains] = useState<string[]>([])
  const [excludeDomains, setExcludeDomains] = useState<string[]>([])
  const [newIncludeDomain, setNewIncludeDomain] = useState<string>('')
  const [newExcludeDomain, setNewExcludeDomain] = useState<string>('')
  const [companyCountries, setCompanyCountries] = useState<string[]>([])
  const [industriesCategories, setIndustriesCategories] = useState<industryCategories>({
    mode: 'anyOf',
    industryCategories: []
  })
  const [industries, setIndustries] = useState<industries>({ mode: 'anyOf', industries: [] })
  const [excludeIndustryCategories, setExcludeIndustryCategories] = useState<string[]>([])
  const [excludeIndustries, setExcludeIndustries] = useState<string[]>([])
  const [technologies, setTechnologies] = useState<technology>({ mode: 'anyOf', technologies: [] })
  const [newTechnology, setNewTechnology] = useState('')
  const [newExcludeIndustry, setNewExcludeIndustry] = useState('')
  const [newExcludeIndustryCategory, setNewExcludeIndustryCategory] = useState('')
  const [ecommerce, setEcommerce] = useState(false)
  // const [yearFounded, setYearFounded] = useState<ranges>({ to: null, from: null })
  const [yearFounded, setYearFounded] = useState<ranges>({ to: null, from: null })
  const [revenues, setRevenues] = useState<string[]>([])
  const [primaryCountries, setPrimaryCountries] = useState<string[]>([])
  const [departmentSize, setDepartmentSize] = useState<departmentSize[]>([])
  const [newDepartmentSize, setNewDepartmentSize] = useState('')
  const [employeeCountOcean, setEmployeeCountOcean] = useState<ranges>({ to: null, from: null })
  const [webTrafficVisits, setWebTrafficVisits] = useState<ranges>({ to: null, from: null })
  const [departmentSizes, setDepartmentSizes] = useState<departmentSize[]>([])
  const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null)
  const [departmentRange, setDepartmentRange] = useState<ranges>({ from: null, to: null })
  const [companyKeywords, setCompanyKeywords] = useState<string[]>([])
  const [newCompanyKeywords, setNewCompanyKeywords] = useState('')
  const [companyKeywordsMode, setCompanyKeywordsMode] = useState<'anyOf' | 'allOf'>('anyOf')
  // Extract industry categories and create a mapping
  const techCategories = options.technologies.map(item => item.categories)
  const techMap = options.technologies.reduce((acc, item) => {
    acc[item.name] = item.categories
    return acc
  }, {} as Record<string, string[]>)

  const categoryTechMap = options.technologies.reduce((acc, item) => {
    // For each category in the technology item
    item.categories.forEach(category => {
      // If category doesn't exist in accumulator, create empty array
      if (!acc[category]) {
        acc[category] = []
      }
      // Add the technology name to the category's array
      acc[category].push(item.name)
    })
    return acc
  }, {} as Record<string, string[]>)
  console.log('categoryTechMap', categoryTechMap)

  console.log('techCategories', techCategories)
  console.log('techMap', techMap)
  const industryCat = options.industries.map(item => item.industryCategory)
  const industryMap = options.industries.reduce((acc, item) => {
    acc[item.industryCategory] = item.industries
    return acc
  }, {} as Record<string, string[]>)

  const handleCompanySizeChange = (event: any, newValue: string[]) => {
    setCompanySize(
      newValue as ('1-10' | '11-50' | '51-200' | '201-500' | '501-1000' | '1001-5000' | '5001-10000' | '10001+')[]
    )
  }

  const handleCompanyKeywords = () => {
    if (newCompanyKeywords.trim() && !companyKeywords.includes(newCompanyKeywords.trim())) {
      setCompanyKeywords([...companyKeywords, newCompanyKeywords.trim()])
      setNewCompanyKeywords('')
    }
  }

  const handleAddIncludeDomain = () => {
    const domain = newIncludeDomain.trim().toLowerCase()

    // Basic REDACTED validation
    const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-_.]*\.[a-zA-Z]{2,}$/

    if (domain && !includeDomains.includes(domain)) {
      if (domainRegex.test(domain)) {
        setIncludeDomains([...includeDomains, domain])
        setNewIncludeDomain('')
      } else {
        // You might want to add proper error handling/display here
        alert('Please enter a valid domain (e.g., example.com)')
      }
    }
  }

  const handleDeleteIncludeDomain = (titleToDelete: string) => {
    setIncludeDomains(includeDomains.filter(title => title !== titleToDelete))
  }

  const handleAddExcludeDomain = () => {
    const domain = newExcludeDomain.trim().toLowerCase()

    // Domain and email validation regex
    const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-_.]*\.[a-zA-Z]{2,}$/
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

    if (domain && !excludeDomains.includes(domain)) {
      if (domainRegex.test(domain) || emailRegex.test(domain)) {
        setExcludeDomains([...excludeDomains, domain])
        setNewExcludeDomain('')
      } else {
        alert('Please enter a valid domain (e.g., example.com) or email address')
      }
    }
  }

  const handleDeleteExcludeDomain = (titleToDelete: string) => {
    setExcludeDomains(excludeDomains.filter(title => title !== titleToDelete))
  }

  const handleAddExcludeIndustry = () => {
    if (newExcludeIndustry.trim() && !excludeIndustries.includes(newExcludeIndustry.trim())) {
      setExcludeIndustries([...excludeIndustries, newExcludeIndustry.trim()])
      setNewExcludeIndustry('')
    }
  }

  const handleDeleteExcludeIndustry = (titleToDelete: string) => {
    setExcludeIndustries(excludeIndustries.filter(title => title !== titleToDelete))
  }

  const handleAddExcludeIndustryCategory = () => {
    if (newExcludeIndustryCategory.trim() && !excludeIndustryCategories.includes(newExcludeIndustryCategory.trim())) {
      setExcludeIndustryCategories([...excludeIndustryCategories, newExcludeIndustryCategory.trim()])
      setNewExcludeIndustryCategory('')
    }
  }

  const handleDeleteExcludeIndustryCategory = (titleToDelete: string) => {
    setExcludeIndustryCategories(excludeIndustryCategories.filter(title => title !== titleToDelete))
  }

  const handleAddTechnology = () => {
    if (newTechnology.trim() && !technologies.technologies.includes(newTechnology.trim())) {
      setTechnologies({ ...technologies, technologies: [...technologies.technologies, newTechnology.trim()] })
      setNewTechnology('')
    }
  }

  const handleDeleteTechnology = (titleToDelete: string) => {
    setTechnologies({
      ...technologies,
      technologies: technologies.technologies.filter(title => title !== titleToDelete)
    })
  }

  const handleRevenuesChange = (event: any, newValue: string[]) => {
    setRevenues(newValue)
  }

  const handleCompanyCountriesChange = (event: any, newValue: string[]) => {
    setCompanyCountries(newValue)
  }

  const handlePrimaryCountriesChange = (event: any, newValue: string[]) => {
    setPrimaryCountries(newValue)
  }

  // Add this near your other state declarations
  const [isApplying, setIsApplying] = useState(false)

  // Modify your handleApply function
  const handleApply = async () => {
    setIsApplying(true)
    // Dispatch custom event to show loading state
    window.dispatchEvent(new CustomEvent('leadsLoading', { detail: { isLoading: true } }))

    try {
      // Check if at least one field has data
      const hasData = Boolean(
        // People filters
        seniority.length > 0 ||
          jobTitle.length > 0 ||
          excludeJobTitle.length > 0 ||
          department.length > 0 ||
          peopleCountries.length > 0 ||
          keywords.length > 0 ||
          // Company filters
          companySize.length > 0 ||
          includeDomains.length > 0 ||
          excludeDomains.length > 0 ||
          ecommerce ||
          (yearFounded.from !== null && yearFounded.to !== null) ||
          revenues.length > 0 ||
          primaryCountries.length > 0 ||
          industries.industries.length > 0 ||
          industriesCategories.industryCategories.length > 0 ||
          departmentSizes.length > 0 ||
          (employeeCountOcean.from !== null && employeeCountOcean.to !== null) ||
          (webTrafficVisits.from !== null && webTrafficVisits.to !== null) ||
          companyCountries.length > 0 ||
          technologies.technologies.length > 0 ||
          excludeIndustries.length > 0 ||
          excludeIndustryCategories.length > 0 ||
          companyKeywords.length > 0
      )

      if (!hasData) {
        // You can show an error message here using your preferred notification system
        alert('Please fill in at least one field before applying filters')
        return
      }

      // Convert country names to codes first
      const peopleCountryCodes = peopleCountries.length !== 0 ? await handleCountriesCodes(peopleCountries) : []
      const companyCountryCodes = companyCountries.length !== 0 ? await handleCountriesCodes(companyCountries) : []
      const primaryCountryCodes = primaryCountries.length !== 0 ? await handleCountriesCodes(primaryCountries) : []

      const newFilter = {
        ...(seniority.length > 0 && { seniorities: seniority }),
        ...(jobTitle.length > 0 && { jobTitles: jobTitle }),
        ...(excludeJobTitle.length > 0 && { excludeJobTitles: excludeJobTitle }),
        ...(department.length > 0 && { departments: department }),
        ...(peopleCountryCodes.length > 0 && { countries: peopleCountryCodes }),
        ...(keywords.length > 0 && { keywords: keywords })
      }

      const companiesFilter: companiesFilters = {
        ...(excludeDomains.length > 0 && { excludeDomains: excludeDomains }),
        ...(companySize.length > 0 && { companySizes: companySize }),
        ...(companyKeywords.length > 0 && {
          keywords: {
            mode: companyKeywordsMode,
            keywords: companyKeywords
          }
        }),

        ...(ecommerce && { ecommerce: ecommerce }),
        ...(yearFounded.from !== null && yearFounded.to !== null && { yearFounded: yearFounded }),
        ...(revenues.length > 0 && {
          revenues: revenues as ('0-1M' | '1-10M' | '10-50M' | '50-100M' | '100-500M' | '500-1000M' | '>1000M')[]
        }),

        ...(primaryCountryCodes.length > 0 && { primaryCountries: primaryCountryCodes }),

        ...(industries.industries.length > 0 && { industries: industries }),
        ...(industriesCategories.industryCategories.length > 0 && {
          industryCategories: industriesCategories
        }),

        ...(departmentSizes.length > 0 && { departmentSizes: departmentSizes }),

        ...(employeeCountOcean.from !== null &&
          employeeCountOcean.to !== null && { employeeCountOcean: employeeCountOcean }),

        ...(webTrafficVisits.from !== null && webTrafficVisits.to !== null && { webTrafficVisits: webTrafficVisits }),

        ...(companyCountryCodes.length > 0 && { countries: companyCountryCodes }),

        ...(technologies.technologies.length > 0 && { technologies: technologies }),

        ...(excludeIndustries.length > 0 && { excludeIndustries: excludeIndustries }),

        ...(excludeIndustryCategories.length > 0 && { excludeIndustryCategories: excludeIndustryCategories })
      }

      const finalFilter = {
        context: {},
        peopleFilters: {
          ...(seniority.length > 0 && { seniorities: seniority }),
          ...(jobTitle.length > 0 && { jobTitles: jobTitle }),
          ...(excludeJobTitle.length > 0 && { excludeJobTitles: excludeJobTitle }),
          ...(department.length > 0 && { departments: department }),
          ...(peopleCountryCodes.length > 0 && { countries: peopleCountryCodes }),
          ...(keywords.length > 0 && { keywords: keywords })
          // Default values for optional fields
        },
        companiesFilters: {
          ...(excludeDomains.length > 0 && { excludeDomains: excludeDomains }),
          ...(companySize.length > 0 && { companySizes: companySize }),
          ...(companyKeywords.length > 0 && {
            keywords: {
              mode: companyKeywordsMode,
              keywords: companyKeywords
            }
          }),
          ...(includeDomains.length > 0 && { includeDomains: includeDomains }),
          ...(ecommerce && { ecommerce: ecommerce }),
          ...(yearFounded.from !== null && yearFounded.to !== null && { yearFounded: yearFounded }),
          ...(revenues.length > 0 && {
            revenues: revenues as ('0-1M' | '1-10M' | '10-50M' | '50-100M' | '100-500M' | '500-1000M' | '>1000M')[]
          }),
          ...(primaryCountryCodes.length > 0 && { primaryCountries: primaryCountryCodes }),
          ...(industries.industries.length > 0 && { industries: industries }),
          ...(industriesCategories.industryCategories.length > 0 && {
            industryCategories: industriesCategories
          }),

          ...(departmentSizes.length > 0 && { departmentSizes: departmentSizes }),

          ...(employeeCountOcean.from !== null &&
            employeeCountOcean.to !== null && { employeeCountOcean: employeeCountOcean }),

          ...(webTrafficVisits.from !== null && webTrafficVisits.to !== null && { webTrafficVisits: webTrafficVisits }),

          ...(companyCountryCodes.length > 0 && { countries: companyCountryCodes }),

          ...(technologies.technologies.length > 0 && { technologies: technologies }),

          ...(excludeIndustries.length > 0 && { excludeIndustries: excludeIndustries }),

          ...(excludeIndustryCategories.length > 0 && { excludeIndustryCategories: excludeIndustryCategories })
        },
        target: 0
      }
      console.log('finalFilter from post request', finalFilter)

      setPeopleFilter(newFilter)
      // Log the new filter values directly instead of the state
      console.log('New filter:', newFilter)
      console.log('Company Filter:', companiesFilter)
      console.log('People Filter after New filter:', peopleFilter)
      onUpdate({
        peopleFilters: newFilter,
        companiesFilters: companiesFilter
      })
      console.log('finalFilter before post request', finalFilter)
      const response = await postRequest('/content/search-sample-leads', finalFilter)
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

  // Add state for accordion control
  const [expanded, setExpanded] = useState<string | false>(false)

  const handleAccordionChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false)
  }

  // Add a new state for the nested accordion
  const [expandedNested, setExpandedNested] = useState<string | false>(false)

  // Add a new handler for the nested accordion
  const handleNestedAccordionChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpandedNested(isExpanded ? panel : false)
  }

  // Add a separate state for the nested accordion
  const [expandedIndustries, setExpandedIndustries] = useState<string | false>(false)

  // Add a separate handler for the nested accordion
  const handleIndustriesAccordionChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpandedIndustries(isExpanded ? panel : false)
  }

  const handleDeleteCompanyKeywords = (titleToDelete: string) => {
    setCompanyKeywords(companyKeywords.filter(title => title !== titleToDelete))
  }

  // Add this useEffect to handle clearing filters
  useEffect(() => {
    const handleClearFilters = () => {
      // Reset all people filters
      setSeniority([])
      setDepartment([])
      setJobTitle([])
      setkeywords([])
      setExcludeJobTitle([])
      setPeopleCountries([])

      // Reset all company filters
      setCompanySize([])
      setIncludeDomains([])
      setExcludeDomains([])
      setCompanyCountries([])
      setIndustriesCategories({ mode: 'anyOf', industryCategories: [] })
      setIndustries({ mode: 'anyOf', industries: [] })
      setExcludeIndustryCategories([])
      setExcludeIndustries([])
      setTechnologies({ mode: 'anyOf', technologies: [] })
      setEcommerce(false)
      setYearFounded({ to: null, from: null })
      setRevenues([])
      setPrimaryCountries([])
      setDepartmentSizes([])
      setEmployeeCountOcean({ to: null, from: null })
      setWebTrafficVisits({ to: null, from: null })

      // Reset accordion states if needed
      setExpanded(false)
      setExpandedNested(false)
      setExpandedIndustries(false)

      // Automatically trigger handleApply to update the results
      // handleApply()
      alert('all filters cleared')
    }

    window.addEventListener('clearFilters', handleClearFilters)
    return () => {
      window.removeEventListener('clearFilters', handleClearFilters)
    }
  }, []) // Empty dependency array since we're just setting up the listener

  // Add this with your other state declarations
  const [selectedTechCategories, setSelectedTechCategories] = useState<string[]>([])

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
          {activeTab === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              style={{ width: '100%', zIndex: 500 }}
            >
              <List
                sx={{
                  height: 'fit-content',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  overflow: 'visible',
                  boxShadow: '0px 0px 8px -1px rgba(50, 71, 92, 0.42)'
                }}
              >
                <div style={{ width: '95%' }}>
                  <Accordion
                    expanded={expanded === 'seniority'}
                    onChange={handleAccordionChange('seniority')}
                    sx={{ bgcolor: 'primary.white' }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        '& .MuiAccordionSummary-content': {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1
                        }
                      }}
                    >
                      <Typography sx={{ display: 'flex', alignItems: 'top', gap: 1 }}>
                        <span>
                          <svg xmlns='https://example.invalid' width={24} height={24} viewBox='0 0 24 24'>
                            <g
                              fill='none'
                              stroke='currentColor'
                              strokeLinecap='round'
                              strokeLinejoin='round'
                              strokeWidth={2}
                            >
                              <path d='M18 7v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7l6-4z'></path>
                              <path d='m10 13l2-1l2 1m-4 4l2-1l2 1m-4-8l2-1l2 1'></path>
                            </g>
                          </svg>
                        </span>
                        Seniority
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Badge
                          sx={{
                            '& .MuiBadge-badge': {
                              right: -3,
                              top: 0
                              // border: `2px solid ${theme.palette.background.paper}`,
                            },
                            ml: 5
                          }}
                          badgeContent={
                            hasSeniorityData(seniority) ? (
                              <FiberManualRecordIcon
                                sx={{
                                  color: theme.palette.success.main,
                                  fontSize: '14px'
                                }}
                              />
                            ) : null
                          }
                        />

                        <Tooltip title='Filter leads by their seniority level' placement='right'>
                          <InfoOutlinedIcon
                            sx={{
                              fontSize: '1.2rem',
                              color: 'text.secondary',
                              ml: 'auto',
                              mr: 1
                            }}
                          />
                        </Tooltip>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <ListItem>
                        <FormControl fullWidth>
                          <Autocomplete
                            multiple
                            options={options.seniorities}
                            value={seniority}
                            onChange={handleSeniorityChange}
                            renderTags={(value: string[], getTagProps) =>
                              value.length <= 3 ? (
                                // If 3 or fewer items, show all
                                value.map((option: string, index: number) => {
                                  const { key, ...tagProps } = getTagProps({ index })
                                  return (
                                    <Chip
                                      key={key}
                                      {...tagProps}
                                      variant='outlined'
                                      label={option}
                                      sx={{
                                        border: `1px solid ${theme.palette.primary.main}`,
                                        color: theme.palette.primary.main,
                                        '& .MuiChip-deleteIcon': {
                                          color: theme.palette.primary.main
                                        }
                                      }}
                                    />
                                  )
                                })
                              ) : (
                                // If more than 3 items, show first 3 plus count
                                <>
                                  {value.slice(0, 3).map((option: string, index: number) => {
                                    const { key, ...tagProps } = getTagProps({ index })
                                    return (
                                      <Chip
                                        key={key}
                                        {...tagProps}
                                        variant='outlined'
                                        label={option}
                                        sx={{
                                          border: `1px solid ${theme.palette.primary.main}`,
                                          color: theme.palette.primary.main,
                                          '& .MuiChip-deleteIcon': {
                                            color: theme.palette.primary.main
                                          }
                                        }}
                                      />
                                    )
                                  })}
                                  <Chip
                                    label={`+${value.length - 3}`}
                                    variant='outlined'
                                    sx={{
                                      border: `1px solid ${theme.palette.primary.main}`,
                                      color: theme.palette.primary.main
                                    }}
                                  />
                                </>
                              )
                            }
                            renderInput={params => <TextField {...params} placeholder='Select seniority levels' />}
                            componentsProps={{
                              popper: {
                                sx: {
                                  '& .MuiAutocomplete-listbox': {
                                    '&::-webkit-scrollbar': {
                                      width: '8px'
                                    },
                                    '&::-webkit-scrollbar-thumb': {
                                      backgroundColor: theme.palette.primary.main,
                                      borderRadius: '4px'
                                    },
                                    '&::-webkit-scrollbar-thumb:hover': {
                                      backgroundColor: theme.palette.primary.dark
                                    }
                                  },
                                  '& .MuiPaper-root': {
                                    backgroundColor: theme.palette.primary.white,
                                    color: theme.palette.primary.main,
                                    border: `1px solid ${theme.palette.primary.main}`,
                                    '& .MuiAutocomplete-option': {
                                      '&:hover, &.Mui-focused': {
                                        backgroundColor: theme.palette.primary.main,
                                        color: theme.palette.primary.white
                                      }
                                    }
                                  }
                                }
                              }
                            }}
                          />
                        </FormControl>
                      </ListItem>
                    </AccordionDetails>
                  </Accordion>
                  <Accordion
                    expanded={expanded === 'jobTitle'}
                    onChange={handleAccordionChange('jobTitle')}
                    sx={{ bgcolor: 'primary.white' }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        '& .MuiAccordionSummary-content': {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1
                        }
                      }}
                    >
                      <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                        <span>
                          <svg xmlns='https://example.invalid' width={24} height={24} viewBox='0 0 24 24'>
                            <g
                              fill='none'
                              stroke='currentColor'
                              strokeLinecap='round'
                              strokeLinejoin='round'
                              strokeWidth={1.5}
                              color='currentColor'
                            >
                              <path d='M11.007 21H9.605c-3.585 0-5.377 0-6.491-1.135S2 16.903 2 13.25s0-5.48 1.114-6.615S6.02 5.5 9.605 5.5h3.803c3.585 0 5.378 0 6.492 1.135c.857.873 1.054 2.156 1.1 4.365'></path>
                              <path d='M20.017 20.023L22 22m-.947-4.474a3.527 3.527 0 1 0-7.053 0a3.527 3.527 0 0 0 7.053 0M16 5.5l-.1-.31c-.495-1.54-.742-2.31-1.331-2.75C13.979 2 13.197 2 11.63 2h-.263c-1.565 0-2.348 0-2.937.44c-.59.44-.837 1.21-1.332 2.75L7 5.5'></path>
                            </g>
                          </svg>
                        </span>
                        Job Title
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Badge
                          badgeContent={
                            hasJobTitleData(jobTitle, excludeJobTitle) ? (
                              <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                            ) : null
                          }
                        />

                        <Tooltip title='Include/Exclude custom job titles' placement='right'>
                          <InfoOutlinedIcon
                            sx={{
                              fontSize: '1.2rem',
                              color: 'text.secondary',
                              ml: 'auto',
                              mr: 1
                            }}
                          />
                        </Tooltip>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {/* Include Job Titles Section */}
                        <Box sx={{ p: 2, bgcolor: 'primary.white', borderRadius: 1 }}>
                          <FormControl fullWidth>
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                              <TextField
                                fullWidth
                                label='Job Title'
                                value={newJobTitle}
                                onChange={e => setNewJobTitle(e.target.value)}
                                onKeyPress={e => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault()
                                    handleAddJobTitle()
                                  }
                                }}
                              />
                              <Button
                                variant='contained'
                                onClick={handleAddJobTitle}
                                sx={{
                                  backgroundImage: 'none',
                                  minWidth: '40px',
                                  height: '56px',
                                  backgroundColor: 'white !important',
                                  '&:hover': {
                                    backgroundImage: 'none !important',
                                    backgroundColor: 'white !important'
                                  }
                                }}
                              >
                                <AddIcon style={{ color: theme.palette.primary.main }} />
                              </Button>
                            </Box>

                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                              {jobTitle.length <= 4 ? (
                                // If 4 or fewer items, show all
                                jobTitle.map(title => (
                                  <Chip
                                    key={title}
                                    label={title}
                                    onDelete={() => handleDeleteJobTitle(title)}
                                    variant='outlined'
                                    sx={{
                                      '&.MuiChip-root': {
                                        bgcolor: 'white !important',

                                        color: theme.palette.primary.main,
                                        '& .MuiChip-deleteIcon': {
                                          color: theme.palette.primary.main,
                                          '&:hover': {
                                            color: theme.palette.grey[500]
                                          }
                                        }
                                      }
                                    }}
                                  />
                                ))
                              ) : (
                                // If more than 4 items, show first 4 plus count
                                <>
                                  {jobTitle.slice(0, 4).map(title => (
                                    <Chip
                                      key={title}
                                      label={title}
                                      onDelete={() => handleDeleteJobTitle(title)}
                                      variant='outlined'
                                      sx={{
                                        '&.MuiChip-root': {
                                          bgcolor: 'white !important',

                                          color: theme.palette.primary.main,
                                          '& .MuiChip-deleteIcon': {
                                            color: theme.palette.primary.main,
                                            '&:hover': {
                                              color: theme.palette.grey[500]
                                            }
                                          }
                                        }
                                      }}
                                    />
                                  ))}
                                  <Chip
                                    label={`+${jobTitle.length - 4}`}
                                    variant='outlined'
                                    sx={{
                                      '&.MuiChip-root': {
                                        bgcolor: 'white !important',

                                        color: theme.palette.primary.main,
                                        '& .MuiChip-deleteIcon': {
                                          color: theme.palette.primary.main,
                                          '&:hover': {
                                            color: theme.palette.grey[500]
                                          }
                                        }
                                      }
                                    }}
                                  />
                                </>
                              )}
                            </Box>
                          </FormControl>
                        </Box>

                        {/* Exclude Job Titles Section */}
                        <Box sx={{ p: 2, bgcolor: 'primary.white', borderRadius: 1 }}>
                          <Typography
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 2,
                              mb: 2,
                              fontWeight: 'medium'
                            }}
                          >
                            <span>
                              <svg xmlns='https://example.invalid' width={24} height={24} viewBox='0 0 24 24'>
                                <path
                                  fill='currentColor'
                                  d='M2 5.25A3.25 3.25 0 0 1 5.25 2h8q.15 0 .297.013a3.2 3.2 0 0 1 1.52.542a3.24 3.24 0 0 1 1.42 2.398v.006a3 3 0 0 1 .013.291V7.5h2.25a3.24 3.24 0 0 1 3.085 2.226c.107.322.165.666.165 1.024v8A3.25 3.25 0 0 1 18.75 22h-8a3.246 3.246 0 0 1-3.25-3.25V16.5H5.25q-.15 0-.297-.013a3.2 3.2 0 0 1-1.409-.47l-.01-.006a3.3 3.3 0 0 1-1.05-1.055a3.2 3.2 0 0 1-.47-1.409l-.001-.006A3 3 0 0 1 2 13.25zm1.5 2.81v1.88L9.94 3.5H8.06zM5.94 3.5h-.69A1.75 1.75 0 0 0 3.5 5.25v.69zm6.12 0L3.5 12.06v1.19q.002.31.101.588l4.04-4.04a3.26 3.26 0 0 1 2.157-2.156l4.04-4.04a1.8 1.8 0 0 0-.588-.102zm2.84 1.162L12.06 7.5h1.879L15 6.44V5.25q-.002-.31-.101-.588M7.5 12.061l-2.838 2.838q.277.1.588.101h1.19l1.06-1.06zm1.5 6.5v.189c0 .468.184.893.483 1.207L12.94 16.5h-1.88zm7.5-5.621l3.457-3.457A1.74 1.74 0 0 0 18.75 9h-.19l-2.06 2.06zm4-1.88l-9.44 9.44h1.88l7.56-7.56zm0 4l-5.44 5.44h1.88l3.56-3.56zm-.034 4.035a1.75 1.75 0 0 1-1.371 1.371zM9 10.75V15h4.25A1.75 1.75 0 0 0 15 13.25V9h-4.25A1.75 1.75 0 0 0 9 10.75'
                                ></path>
                              </svg>
                            </span>
                            Exclude Job Title
                          </Typography>
                          <FormControl fullWidth>
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                              <TextField
                                fullWidth
                                label='Exclude Job Title'
                                value={newExcludeJobTitle}
                                onChange={e => setNewExcludeJobTitle(e.target.value)}
                                onKeyPress={e => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault()
                                    handleExcludeJobTitle()
                                  }
                                }}
                              />
                              <Button
                                variant='contained'
                                onClick={handleExcludeJobTitle}
                                sx={{
                                  backgroundImage: 'none !important',
                                  backgroundColor: 'white !important',
                                  minWidth: '40px',
                                  height: '56px',
                                  '&:hover': {
                                    backgroundImage: 'none !important',
                                    backgroundColor: 'white !important'
                                  }
                                }}
                              >
                                <AddIcon style={{ color: theme.palette.primary.main }} />
                              </Button>
                            </Box>

                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                              {excludeJobTitle.length <= 4 ? (
                                // If 4 or fewer items, show all
                                excludeJobTitle.map(title => (
                                  <Chip
                                    key={title}
                                    label={title}
                                    onDelete={() => handleDeleteExcludeJobTitle(title)}
                                    variant='outlined'
                                    sx={{
                                      '&.MuiChip-root': {
                                        bgcolor: 'white !important',

                                        color: theme.palette.primary.main,
                                        '& .MuiChip-deleteIcon': {
                                          color: theme.palette.primary.main,
                                          '&:hover': {
                                            color: theme.palette.grey[500]
                                          }
                                        }
                                      }
                                    }}
                                  />
                                ))
                              ) : (
                                // If more than 4 items, show first 4 plus count
                                <>
                                  {excludeJobTitle.slice(0, 4).map(title => (
                                    <Chip
                                      key={title}
                                      label={title}
                                      onDelete={() => handleDeleteExcludeJobTitle(title)}
                                      variant='outlined'
                                      sx={{
                                        '&.MuiChip-root': {
                                          bgcolor: 'white !important',

                                          color: theme.palette.primary.main,
                                          '& .MuiChip-deleteIcon': {
                                            color: theme.palette.primary.main,
                                            '&:hover': {
                                              color: theme.palette.grey[500]
                                            }
                                          }
                                        }
                                      }}
                                    />
                                  ))}
                                  <Chip
                                    label={`+${excludeJobTitle.length - 4}`}
                                    variant='outlined'
                                    sx={{
                                      '&.MuiChip-root': {
                                        bgcolor: 'white !important',

                                        color: theme.palette.primary.main,
                                        '& .MuiChip-deleteIcon': {
                                          color: theme.palette.primary.main,
                                          '&:hover': {
                                            color: theme.palette.grey[500]
                                          }
                                        }
                                      }
                                    }}
                                  />
                                </>
                              )}
                            </Box>
                          </FormControl>
                        </Box>
                      </Box>
                    </AccordionDetails>
                  </Accordion>

                  <Accordion
                    expanded={expanded === 'department'}
                    onChange={handleAccordionChange('department')}
                    sx={{ bgcolor: 'primary.white' }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        '& .MuiAccordionSummary-content': {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1
                        }
                      }}
                    >
                      <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                        <span>
                          <svg xmlns='https://example.invalid' width={24} height={24} viewBox='0 0 24 24'>
                            <path
                              fill='none'
                              stroke='currentColor'
                              strokeLinecap='round'
                              strokeLinejoin='round'
                              strokeWidth={1.5}
                              d='M6.111 13.255c.185-.17.277-.255.389-.255s.204.085.389.255l.713.657c.086.079.129.119.182.138c.054.02.112.018.23.013l.962-.038c.248-.01.372-.014.457.057s.102.194.135.44l.132.986c.016.114.023.17.051.22c.028.048.073.083.163.154l.776.61c.192.152.288.227.307.335s-.046.212-.175.42l-.525.847c-.06.097-.09.146-.1.2s.002.111.026.223l.208.978c.052.24.077.36.022.456s-.172.134-.405.21l-.926.301c-.11.036-.165.054-.209.09c-.043.037-.07.089-.123.192l-.452.871c-.115.223-.173.334-.278.372s-.22-.01-.452-.106l-.888-.368c-.109-.045-.163-.068-.22-.068s-.111.023-.22.068l-.888.368c-.232.096-.347.144-.452.106s-.163-.15-.278-.372l-.452-.871c-.054-.103-.08-.155-.123-.191s-.099-.055-.209-.09l-.926-.302c-.233-.076-.35-.114-.405-.21s-.03-.215.022-.456l.208-.978c.024-.112.036-.168.026-.222a.6.6 0 0 0-.1-.2l-.526-.848c-.128-.208-.193-.312-.174-.42s.115-.183.307-.334l.776-.61c.09-.072.135-.107.163-.156s.035-.105.05-.22l.133-.985c.033-.245.05-.369.135-.44s.209-.067.457-.057l.963.038c.117.005.175.007.229-.013c.053-.02.096-.059.182-.138zM6.5 9h-1m5 0h-1m-3-3h-1m5 0h-1m9 9h-1m1-4h-1M14 8v14h4c1.886 0 2.828 0 3.414-.586S22 19.886 22 18v-6c0-1.886 0-2.828-.586-3.414S19.886 8 18 8zm0 0c0-2.828 0-4.243-.879-5.121C12.243 2 10.828 2 8 2s-4.243 0-5.121.879C2 3.757 2 5.172 2 8v3'
                              color='currentColor'
                            ></path>
                          </svg>
                        </span>
                        Department
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Badge
                          badgeContent={
                            hasDepartmentData(department) ? (
                              <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                            ) : null
                          }
                        />
                        <Tooltip title='Filter people by their department' placement='right'>
                          <InfoOutlinedIcon
                            sx={{
                              fontSize: '1.2rem',
                              color: 'text.secondary',
                              ml: 'auto',
                              mr: 1
                            }}
                          />
                        </Tooltip>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <ListItem>
                        <FormControl fullWidth>
                          <Autocomplete
                            multiple
                            options={options.departments}
                            value={department}
                            onChange={handleDepartmentChange}
                            renderTags={(value: string[], getTagProps) =>
                              value.length <= 3 ? (
                                // If 3 or fewer items, show all
                                value.map((option: string, index: number) => {
                                  const { key, ...tagProps } = getTagProps({ index })
                                  return (
                                    <Chip
                                      key={key}
                                      {...tagProps}
                                      variant='outlined'
                                      label={option}
                                      sx={{
                                        border: `1px solid ${theme.palette.primary.main}`,
                                        color: theme.palette.primary.main,
                                        '& .MuiChip-deleteIcon': {
                                          color: theme.palette.primary.main
                                        }
                                      }}
                                    />
                                  )
                                })
                              ) : (
                                // If more than 3 items, show first 3 plus count
                                <>
                                  {value.slice(0, 3).map((option: string, index: number) => {
                                    const { key, ...tagProps } = getTagProps({ index })
                                    return (
                                      <Chip
                                        key={key}
                                        {...tagProps}
                                        variant='outlined'
                                        label={option}
                                        sx={{
                                          border: `1px solid ${theme.palette.primary.main}`,
                                          color: theme.palette.primary.main,
                                          '& .MuiChip-deleteIcon': {
                                            color: theme.palette.primary.main
                                          }
                                        }}
                                      />
                                    )
                                  })}
                                  <Chip
                                    label={`+${value.length - 3}`}
                                    variant='outlined'
                                    sx={{
                                      border: `1px solid ${theme.palette.primary.main}`,
                                      color: theme.palette.primary.main
                                    }}
                                  />
                                </>
                              )
                            }
                            renderInput={params => <TextField {...params} placeholder='Select departments' />}
                            componentsProps={{
                              popper: {
                                sx: {
                                  '& .MuiAutocomplete-listbox': {
                                    '&::-webkit-scrollbar': {
                                      width: '8px'
                                    },
                                    '&::-webkit-scrollbar-thumb': {
                                      backgroundColor: theme.palette.primary.main,
                                      borderRadius: '4px'
                                    },
                                    '&::-webkit-scrollbar-thumb:hover': {
                                      backgroundColor: theme.palette.primary.dark
                                    }
                                  },
                                  '& .MuiPaper-root': {
                                    backgroundColor: theme.palette.primary.white,
                                    color: theme.palette.primary.main,
                                    border: `1px solid ${theme.palette.primary.main}`,
                                    '& .MuiAutocomplete-option': {
                                      '&:hover, &.Mui-focused': {
                                        backgroundColor: theme.palette.primary.main,
                                        color: theme.palette.primary.white
                                      }
                                    }
                                  }
                                }
                              }
                            }}
                          />
                        </FormControl>
                      </ListItem>
                    </AccordionDetails>
                  </Accordion>
                  <Accordion
                    expanded={expanded === 'keywords'}
                    onChange={handleAccordionChange('keywords')}
                    sx={{ bgcolor: 'primary.white' }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        '& .MuiAccordionSummary-content': {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1
                        }
                      }}
                    >
                      <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                        <span>
                          <svg xmlns='https://example.invalid' width={24} height={24} viewBox='0 0 24 24'>
                            <path
                              fill='none'
                              stroke='currentColor'
                              strokeLinecap='round'
                              strokeLinejoin='round'
                              strokeWidth={2}
                              d='M21 15V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10m6-6v.172a2 2 0 0 1-.586 1.414l-3.828 3.828a2 2 0 0 1-1.414.586H15m6-6h-4a2 2 0 0 0-2 2v4M7 7h10M7 11h10M7 15h4'
                            ></path>
                          </svg>
                        </span>
                        Keywords
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Badge
                          badgeContent={
                            hasKeywordsData(keywords) ? (
                              <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                            ) : null
                          }
                        />
                        <Tooltip title='Filter people by their keywords' placement='right'>
                          <InfoOutlinedIcon
                            sx={{
                              fontSize: '1.2rem',
                              color: 'text.secondary',
                              ml: 'auto',
                              mr: 1
                            }}
                          />
                        </Tooltip>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <ListItem>
                        <FormControl fullWidth>
                          <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                            <TextField
                              fullWidth
                              label='Keywords'
                              value={newKeywords}
                              onChange={e => setNewKeywords(e.target.value)}
                              onKeyPress={e => {
                                if (e.key === 'Enter') {
                                  e.preventDefault()
                                  handleKeywords()
                                }
                              }}
                            />
                            <Button
                              variant='contained'
                              onClick={handleKeywords}
                              sx={{
                                backgroundImage: 'none',
                                minWidth: '40px',
                                height: '56px',
                                backgroundColor: 'white !important',
                                '&:hover': {
                                  backgroundImage: 'none !important',
                                  backgroundColor: 'white !important'
                                }
                              }}
                            >
                              <AddIcon style={{ color: theme.palette.primary.main }} />
                            </Button>
                          </Box>

                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                            {keywords.length <= 4 ? (
                              // If 4 or fewer items, show all
                              keywords.map(title => (
                                <Chip
                                  key={title}
                                  label={title}
                                  onDelete={() => handleDeleteKeywords(title)}
                                  variant='outlined'
                                  sx={{
                                    '&.MuiChip-root': {
                                      bgcolor: 'white !important',

                                      color: theme.palette.primary.main,
                                      '& .MuiChip-deleteIcon': {
                                        color: theme.palette.primary.main,
                                        '&:hover': {
                                          color: theme.palette.grey[500]
                                        }
                                      }
                                    }
                                  }}
                                />
                              ))
                            ) : (
                              // If more than 4 items, show first 4 plus count
                              <>
                                {keywords.slice(0, 4).map(title => (
                                  <Chip
                                    key={title}
                                    label={title}
                                    onDelete={() => handleDeleteKeywords(title)}
                                    variant='outlined'
                                    sx={{
                                      '&.MuiChip-root': {
                                        bgcolor: 'white !important',

                                        color: theme.palette.primary.main,
                                        '& .MuiChip-deleteIcon': {
                                          color: theme.palette.primary.main,
                                          '&:hover': {
                                            color: theme.palette.grey[500]
                                          }
                                        }
                                      }
                                    }}
                                  />
                                ))}
                                <Chip
                                  label={`+${keywords.length - 4}`}
                                  variant='outlined'
                                  sx={{
                                    '&.MuiChip-root': {
                                      bgcolor: 'white !important',

                                      color: theme.palette.primary.main,
                                      '& .MuiChip-deleteIcon': {
                                        color: theme.palette.primary.main,
                                        '&:hover': {
                                          color: theme.palette.grey[500]
                                        }
                                      }
                                    }
                                  }}
                                />
                              </>
                            )}
                          </Box>
                        </FormControl>
                      </ListItem>
                    </AccordionDetails>
                  </Accordion>
                  <Accordion
                    expanded={expanded === 'peopleCountries'}
                    onChange={handleAccordionChange('peopleCountries')}
                    sx={{ bgcolor: 'primary.white' }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        '& .MuiAccordionSummary-content': {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1
                        }
                      }}
                    >
                      <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                        <span>
                          <svg xmlns='https://example.invalid' width='1.4em' height='1.4em' viewBox='0 0 2048 2048'>
                            <path
                              fill='currentColor'
                              d='M496 883q13 0 29 4t32 11t32 13t29 12l-16 2q-8 1-17 1q-17 REDACTED 0-18 4t-16 9q0-4-7-4q7-7 26-11t29-5m135 45q41 0 75 14q-14 5-28 8t-29 4q-20 0-36-4q5-8 10-10t8-12M1024 0q141 0 271 37t244 103t208 161t160 207t104 244t37 272q0 141-37 271t-103 244t-161 208t-207 160t-244 104t-272 37q-141 REDACTED REDACTED 37t272-37m762 555q-14-22-28-42t-29-41q-2 9-5 13t-4 18q0 9 7 17t18 16t22 12t19 7m-69-98q0 8-3 11h6q4 0 6 1zm-693 1463q114 0 REDACTED REDACTED REDACTED 3-26 8t-25 11t-26 8t-27 4l-16-2l3-7q-14 4-30 10t-31 6q-10 REDACTED 5 9 REDACTED 0 REDACTED 4-27 11t-32 18t-25 24t-11 27l6 19q-18 29-40 36t-45 8t-48 0t-48 REDACTED 0-172 17t-164 49t-153 80t-135 108q26 0 40 13t26 29t25 29t35 REDACTED 15-10t17-7q30 0 46 3t28 11t21 23t28 38l36-28q10 4 32 13t45 22t39 27t17 26q0 15-11 24t-29 15t-37 9t-38 8t-29 10t-12 17l58 19q-20 17-43 31t-48 26l4 17l-92 36v28l-7 3l5-35l-4-1q-7 0-8 3t-1 7t2 8t1 6l-13-7l2 4q0 3 3 9t8 11t8 10t4 5q0 3-4 6t-10 4t-8 3t0 1q14 0 6 2t-25 10t-31 23t-16 44q0 17 1 33t-1 REDACTED 4l21 14q-17-2-35-4t-37-1t-34 8t-30 21l-6 45q0 32 14 52t49 21q30 0 59-9t57-21q-9 22-20 42t-16 44l13 6q24-16 44-5t39 32t39 43t43 32l-34 18l-80-45q1 2 2 9t-1 REDACTED 107q0 122 33 238t93 218t147 186t193 REDACTED REDACTED 5q17-39 46-53t73-15q5 0 21 4t34 11t34 11t24 8q0 7 8 9t9 7l-2 8q3 1 14 7t24 15t23 16t14 11q18 0 49 12t68 30t73 43t68 50t49 50t20 44l-34 36q4 51-7 78t-34 45t-53 30t-65 34q0 20-10 43t-25 44t-36 35t-42 14l-42-32q2 2 0 7t-5 2q10 19 5 44t-17 51t-27 49t-27 39q54 14 108 21t109 7'
                            ></path>
                          </svg>
                        </span>
                        Target Countries
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Badge
                          badgeContent={
                            hasPeopleCountriesData(peopleCountries) ? (
                              <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                            ) : null
                          }
                        />
                        <Tooltip title='Filter people by their countries' placement='right'>
                          <InfoOutlinedIcon
                            sx={{
                              fontSize: '1.2rem',
                              color: 'text.secondary',
                              ml: 'auto',
                              mr: 1
                            }}
                          />
                        </Tooltip>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <ListItem>
                        <FormControl fullWidth>
                          <Autocomplete
                            multiple
                            options={allCountries}
                            value={peopleCountries}
                            onChange={handlePeopleCountriesChange}
                            renderOption={(props, option) => (
                              <li {...props}>
                                <img
                                  src={`/assets/flagsRectangle/${option.toLowerCase()}.svg`}
                                  alt={`${option.toLowerCase()} flag`}
                                  style={{ width: '32px', height: '32px', marginRight: '8px' }}
                                />
                                {option}
                              </li>
                            )}
                            renderTags={(value: string[], getTagProps) =>
                              value.length <= 3 ? (
                                // If 3 or fewer items, show all
                                value.map((option: string, index: number) => {
                                  const { key, ...tagProps } = getTagProps({ index })
                                  return (
                                    <Chip
                                      key={key}
                                      {...tagProps}
                                      variant='outlined'
                                      label={option}
                                      sx={{
                                        border: `1px solid ${theme.palette.primary.main}`,
                                        color: theme.palette.primary.main,
                                        '& .MuiChip-deleteIcon': {
                                          color: theme.palette.primary.main
                                        }
                                      }}
                                    />
                                  )
                                })
                              ) : (
                                // If more than 3 items, show first 3 plus count
                                <>
                                  {value.slice(0, 3).map((option: string, index: number) => {
                                    const { key, ...tagProps } = getTagProps({ index })
                                    return (
                                      <Chip
                                        key={key}
                                        {...tagProps}
                                        variant='outlined'
                                        label={option}
                                        sx={{
                                          border: `1px solid ${theme.palette.primary.main}`,
                                          color: theme.palette.primary.main,
                                          '& .MuiChip-deleteIcon': {
                                            color: theme.palette.primary.main
                                          }
                                        }}
                                      />
                                    )
                                  })}
                                  <Chip
                                    label={`+${value.length - 3}`}
                                    variant='outlined'
                                    sx={{
                                      border: `1px solid ${theme.palette.primary.main}`,
                                      color: theme.palette.primary.main
                                    }}
                                  />
                                </>
                              )
                            }
                            renderInput={params => <TextField {...params} placeholder='Select target countries' />}
                            componentsProps={{
                              popper: {
                                sx: {
                                  '& .MuiAutocomplete-listbox': {
                                    '&::-webkit-scrollbar': {
                                      mt: 10,
                                      width: '8px'
                                    },
                                    '&::-webkit-scrollbar-thumb': {
                                      backgroundColor: theme.palette.primary.main,
                                      borderRadius: '4px'
                                    },
                                    '&::-webkit-scrollbar-thumb:hover': {
                                      backgroundColor: theme.palette.primary.dark
                                    }
                                  },
                                  '& .MuiPaper-root': {
                                    backgroundColor: theme.palette.primary.white,
                                    color: theme.palette.primary.main,
                                    border: `1px solid ${theme.palette.primary.main}`,
                                    '& .MuiAutocomplete-option': {
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '8px',
                                      '&:hover, &.Mui-focused': {
                                        backgroundColor: theme.palette.primary.main,
                                        color: theme.palette.primary.white
                                      }
                                    }
                                  }
                                }
                              }
                            }}
                          />
                        </FormControl>
                      </ListItem>
                    </AccordionDetails>
                  </Accordion>
                </div>
              </List>
            </motion.div>
          )}

          {activeTab === 1 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              style={{ zIndex: 500 }}
            >
              <List
                sx={{
                  height: 'fit-content',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  overflow: 'visible'
                  // boxShadow: '0px 0px 8px -1px rgba(50, 71, 92, 0.42)'
                }}
              >
                <div style={{ width: '95%' }}>
                  <Accordion
                    expanded={expanded === 'companySize'}
                    onChange={handleAccordionChange('companySize')}
                    sx={{ bgcolor: 'primary.white' }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        '& .MuiAccordionSummary-content': {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1
                        }
                      }}
                    >
                      <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                        <span>
                          <svg xmlns='https://example.invalid' width='1.2em' height='1.2em' viewBox='0 0 512 512'>
                            <path
                              fill='currentColor'
                              d='m29 30l1 90h36V66h26V30zm99 0v36h72V30zm108 0v36h72V30zm108 0v36h72V30zm102 REDACTED 80v36h100.543l-118 REDACTED.REDACTED REDACTED REDACTED REDACTED 0v36h72v-36z'
                            ></path>
                          </svg>
                        </span>
                        Company Size
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Badge
                          badgeContent={
                            hasCompanySizeData(companySize) ? (
                              <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                            ) : null
                          }
                        />
                        <Tooltip title='Choose the company size you want to target' placement='right'>
                          <InfoOutlinedIcon
                            sx={{
                              fontSize: '1.2rem',
                              color: 'text.secondary',
                              ml: 'auto',
                              mr: 1
                            }}
                          />
                        </Tooltip>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {/* First section with Autocomplete */}
                        <FormControl fullWidth>
                          <Autocomplete
                            multiple
                            options={companySizeOptions}
                            value={companySize as (typeof companySizeOptions)[number][]}
                            onChange={handleCompanySizeChange}
                            renderTags={(value: string[], getTagProps) =>
                              value.length <= 3 ? (
                                // If 3 or fewer items, show all
                                value.map((option: string, index: number) => {
                                  const { key, ...tagProps } = getTagProps({ index })
                                  return (
                                    <Chip
                                      key={key}
                                      {...tagProps}
                                      variant='outlined'
                                      label={option}
                                      sx={{
                                        border: `1px solid ${theme.palette.primary.main}`,
                                        color: theme.palette.primary.main,
                                        '& .MuiChip-deleteIcon': {
                                          color: theme.palette.primary.main
                                        }
                                      }}
                                    />
                                  )
                                })
                              ) : (
                                // If more than 3 items, show first 3 plus count
                                <>
                                  {value.slice(0, 3).map((option: string, index: number) => {
                                    const { key, ...tagProps } = getTagProps({ index })
                                    return (
                                      <Chip
                                        key={key}
                                        {...tagProps}
                                        variant='outlined'
                                        label={option}
                                        sx={{
                                          border: `1px solid ${theme.palette.primary.main}`,
                                          color: theme.palette.primary.main,
                                          '& .MuiChip-deleteIcon': {
                                            color: theme.palette.primary.main
                                          }
                                        }}
                                      />
                                    )
                                  })}
                                  <Chip
                                    label={`+${value.length - 3}`}
                                    variant='outlined'
                                    sx={{
                                      border: `1px solid ${theme.palette.primary.main}`,
                                      color: theme.palette.primary.main
                                    }}
                                  />
                                </>
                              )
                            }
                            renderInput={params => <TextField {...params} placeholder='Select company size' />}
                            componentsProps={{
                              popper: {
                                sx: {
                                  '& .MuiAutocomplete-listbox': {
                                    '&::-webkit-scrollbar': {
                                      width: '8px'
                                    },
                                    '&::-webkit-scrollbar-thumb': {
                                      backgroundColor: theme.palette.primary.main,
                                      borderRadius: '4px'
                                    },
                                    '&::-webkit-scrollbar-thumb:hover': {
                                      backgroundColor: theme.palette.primary.dark
                                    }
                                  },
                                  '& .MuiPaper-root': {
                                    backgroundColor: theme.palette.primary.white,
                                    color: theme.palette.primary.main,
                                    border: `1px solid ${theme.palette.primary.main}`,
                                    '& .MuiAutocomplete-option': {
                                      '&:hover, &.Mui-focused': {
                                        backgroundColor: theme.palette.primary.main,
                                        color: theme.palette.primary.white
                                      }
                                    }
                                  }
                                }
                              }
                            }}
                          />
                        </FormControl>
                      </Box>
                    </AccordionDetails>
                  </Accordion>

                  <Accordion
                    expanded={expanded === 'domains'}
                    onChange={handleAccordionChange('domains')}
                    sx={{ bgcolor: 'primary.white' }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        '& .MuiAccordionSummary-content': {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1
                        }
                      }}
                    >
                      <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                        <span>
                          <svg xmlns='https://example.invalid' width='1.2em' height='1.2em' viewBox='0 0 24 24'>
                            <g fill='none' stroke='currentColor' strokeWidth={1.5}>
                              <path
                                strokeLinecap='round'
                                strokeLinejoin='round'
                                d='M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12s4.477 10 10 10'
                              ></path>
                              <path
                                strokeLinecap='round'
                                strokeLinejoin='round'
                                d='M13 2.05S16 6 16 12m-5 9.95S8 18 8 12s3-9.95 3-9.95M2.63 15.5H12m-9.37-7h18.74'
                              ></path>
                              <path
                                d='M21.879 17.917c.494.304.463 1.043-.045 1.101l-2.567.291l-1.151 2.312c-.228.459-.933.234-1.05-.334l-1.255-6.116c-.099-.48.333-.782.75-.525z'
                                clipRule='evenodd'
                              ></path>
                            </g>
                          </svg>
                        </span>
                        Domains
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Badge
                          badgeContent={
                            hasDomainsData(includeDomains, excludeDomains, ecommerce) ? (
                              <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                            ) : null
                          }
                        />
                        <Tooltip title='Choose the domains you want to target' placement='right'>
                          <InfoOutlinedIcon
                            sx={{
                              fontSize: '1.2rem',
                              color: 'text.secondary',
                              ml: 'auto',
                              mr: 1
                            }}
                          />
                        </Tooltip>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      {/* Include Domains Section */}
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Typography variant='subtitle1' sx={{ fontWeight: 'medium' }}>
                          Include Domains
                        </Typography>

                        <FormControl fullWidth>
                          <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                            <TextField
                              fullWidth
                              label='Include Domains'
                              value={newIncludeDomain}
                              onChange={e => setNewIncludeDomain(e.target.value)}
                              onKeyPress={e => {
                                if (e.key === 'Enter') {
                                  e.preventDefault()
                                  handleAddIncludeDomain()
                                }
                              }}
                              helperText='Enter a valid domain (e.g., example.com)'
                              error={
                                newIncludeDomain.length > 0 &&
                                !/^[a-zA-Z0-9][a-zA-Z0-9-_.]*\.[a-zA-Z]{2,}$/.test(newIncludeDomain.trim())
                              }
                            />
                            <Button
                              variant='contained'
                              onClick={handleAddIncludeDomain}
                              sx={{
                                backgroundImage: 'none',
                                minWidth: '40px',
                                height: '56px',
                                backgroundColor: 'white !important',
                                '&:hover': {
                                  backgroundImage: 'none !important',
                                  backgroundColor: 'white !important'
                                }
                              }}
                            >
                              <AddIcon style={{ color: theme.palette.primary.main }} />
                            </Button>
                          </Box>

                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                            {includeDomains.length <= 4 ? (
                              // If 4 or fewer items, show all
                              includeDomains.map(title => (
                                <Chip
                                  key={title}
                                  label={title}
                                  onDelete={() => handleDeleteIncludeDomain(title)}
                                  variant='outlined'
                                  sx={{
                                    '&.MuiChip-root': {
                                      bgcolor: 'white !important',

                                      color: theme.palette.primary.main,
                                      '& .MuiChip-deleteIcon': {
                                        color: theme.palette.primary.main,
                                        '&:hover': {
                                          color: theme.palette.grey[500]
                                        }
                                      }
                                    }
                                  }}
                                />
                              ))
                            ) : (
                              // If more than 4 items, show first 4 plus count
                              <>
                                {includeDomains.slice(0, 4).map(title => (
                                  <Chip
                                    key={title}
                                    label={title}
                                    onDelete={() => handleDeleteIncludeDomain(title)}
                                    variant='outlined'
                                    sx={{
                                      '&.MuiChip-root': {
                                        bgcolor: 'white !important',

                                        color: theme.palette.primary.main,
                                        '& .MuiChip-deleteIcon': {
                                          color: theme.palette.primary.main,
                                          '&:hover': {
                                            color: theme.palette.grey[500]
                                          }
                                        }
                                      }
                                    }}
                                  />
                                ))}
                                <Chip
                                  label={`+${includeDomains.length - 4}`}
                                  variant='outlined'
                                  sx={{
                                    '&.MuiChip-root': {
                                      bgcolor: 'white !important',

                                      color: theme.palette.primary.main,
                                      '& .MuiChip-deleteIcon': {
                                        color: theme.palette.primary.main,
                                        '&:hover': {
                                          color: theme.palette.grey[500]
                                        }
                                      }
                                    }
                                  }}
                                />
                              </>
                            )}
                          </Box>
                        </FormControl>

                        {/* Exclude Domains Section */}
                        <Divider sx={{ my: 2 }} />
                        <Box
                          sx={{
                            px: 2,
                            margin: 0,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1
                            // '& .MuiAccordionSummary-content': {
                            //   display: 'flex',
                            //   alignItems: 'center',
                            //   gap: 1
                            // }
                          }}
                        >
                          <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                            <span>
                              <svg xmlns='https://example.invalid' width='1.2em' height='1.2em' viewBox='0 0 24 24'>
                                <g
                                  fill='none'
                                  strokeLinecap='round'
                                  strokeLinejoin='round'
                                  strokeWidth={1.5}
                                  color='currentColor'
                                >
                                  <path
                                    stroke='currentColor'
                                    d='M5 5a9.85 9.85 0 0 0-3 7.083C2 17.56 6.477 22 12 22a10 10 0 0 0 7-2.835'
                                  ></path>
                                  <path
                                    stroke='currentColor'
                                    d='M15.5 16c-.617 3.532-1.86 6-3.5 6c-2.21 0-4-4.477-4-10c0-1.231.089-2.41.252-3.5M2 12h10'
                                  ></path>
                                  <path
                                    fill='currentColor'
                                    d='M7.162 2.398a.75.75 0 0 0 .676 1.339zm13.1 13.764a.75.75 0 0 0 1.34.676zM16 12h-.75c0 .414.336.75.75.75zM8.303 4.726a.75.75 0 0 0 1.396.548zM12 2.75A9.25 9.25 0 0 1 21.25 12h1.5c0-5.937-4.813-10.75-10.75-10.75zm-4.162.987A9.2 9.2 0 0 1 12 2.75v-1.5a10.7 10.7 0 0 0-4.838 1.148zM21.25 12a9.2 9.2 0 0 1-.987 4.162l1.339.676A10.7 10.7 0 0 0 22.75 12zM12 2.75c.28 0 .622.139 1.012.551c.392.414.78 1.054 1.12 1.906c.68 1.701 1.118 4.103 1.118 6.793h1.5c0-2.832-.458-5.431-1.225-7.35c-.383-.957-.858-1.782-1.423-2.38c-.567-.599-1.277-1.02-2.102-1.02zM9.7 5.274c.335-.855.755-1.51 1.183-1.938c.433-.432.822-.586 1.117-.586v-1.5c-.824 0-1.572.42-2.177 1.025c-.61.61-1.13 1.455-1.52 2.451zM16 12.75h6v-1.5h-6z'
                                  ></path>
                                  <path stroke='currentColor' d='m2 2l20 20'></path>
                                </g>
                              </svg>
                            </span>
                            Exlude Domains
                          </Typography>
                          <Tooltip title='Choose the domains you want to exclude' placement='right'>
                            <InfoOutlinedIcon
                              sx={{
                                fontSize: '1.2rem',
                                color: 'text.secondary',
                                ml: 'auto',
                                mr: 1
                              }}
                            />
                          </Tooltip>
                        </Box>
                        <FormControl fullWidth>
                          <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                            <TextField
                              fullWidth
                              label='Exclude Domains'
                              value={newExcludeDomain}
                              onChange={e => setNewExcludeDomain(e.target.value)}
                              onKeyPress={e => {
                                if (e.key === 'Enter') {
                                  e.preventDefault()
                                  handleAddExcludeDomain()
                                }
                              }}
                              helperText='Enter a valid domain (e.g., example.com) or email address'
                              error={
                                newExcludeDomain.length > 0 &&
                                !/^[a-zA-Z0-9][a-zA-Z0-9-_.]*\.[a-zA-Z]{2,}$/.test(newExcludeDomain.trim()) &&
                                !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(newExcludeDomain.trim())
                              }
                            />
                            <Button
                              variant='contained'
                              onClick={handleAddExcludeDomain}
                              sx={{
                                backgroundImage: 'none',
                                minWidth: '40px',
                                height: '56px',
                                backgroundColor: 'white !important',
                                '&:hover': {
                                  backgroundImage: 'none !important',
                                  backgroundColor: 'white !important'
                                }
                              }}
                            >
                              <AddIcon style={{ color: theme.palette.primary.main }} />
                            </Button>
                          </Box>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                            {excludeDomains.length <= 4 ? (
                              // If 4 or fewer items, show all
                              excludeDomains.map(title => (
                                <Chip
                                  key={title}
                                  label={title}
                                  onDelete={() => handleDeleteExcludeDomain(title)}
                                  variant='outlined'
                                  sx={{
                                    '&.MuiChip-root': {
                                      bgcolor: 'white !important',

                                      color: theme.palette.primary.main,
                                      '& .MuiChip-deleteIcon': {
                                        color: theme.palette.primary.main,
                                        '&:hover': {
                                          color: theme.palette.grey[500]
                                        }
                                      }
                                    }
                                  }}
                                />
                              ))
                            ) : (
                              // If more than 4 items, show first 4 plus count
                              <>
                                {excludeDomains.slice(0, 4).map(title => (
                                  <Chip
                                    key={title}
                                    label={title}
                                    onDelete={() => handleDeleteExcludeDomain(title)}
                                    variant='outlined'
                                    sx={{
                                      '&.MuiChip-root': {
                                        bgcolor: 'white !important',

                                        color: theme.palette.primary.main,
                                        '& .MuiChip-deleteIcon': {
                                          color: theme.palette.primary.main,
                                          '&:hover': {
                                            color: theme.palette.grey[500]
                                          }
                                        }
                                      }
                                    }}
                                  />
                                ))}
                                <Chip
                                  label={`+${excludeDomains.length - 4}`}
                                  variant='outlined'
                                  sx={{
                                    '&.MuiChip-root': {
                                      bgcolor: 'white !important',

                                      color: theme.palette.primary.main,
                                      '& .MuiChip-deleteIcon': {
                                        color: theme.palette.primary.main,
                                        '&:hover': {
                                          color: theme.palette.grey[500]
                                        }
                                      }
                                    }
                                  }}
                                />
                              </>
                            )}
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={ecommerce}
                                  onChange={e => setEcommerce(e.target.checked)}
                                  sx={{
                                    color: theme.palette.primary.main,
                                    '&.Mui-checked': {
                                      color: theme.palette.primary.main
                                    }
                                  }}
                                />
                              }
                              label='E-commerce'
                            />
                          </Box>
                        </FormControl>
                      </Box>
                    </AccordionDetails>
                  </Accordion>

                  <Accordion
                    expanded={expanded === 'revenues'}
                    onChange={handleAccordionChange('revenues')}
                    sx={{ bgcolor: 'primary.white' }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        '& .MuiAccordionSummary-content': {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1
                        }
                      }}
                    >
                      <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                        <span>
                          <svg xmlns='https://example.invalid' width='1.2em' height='1.2em' viewBox='0 0 512 512'>
                            <path
                              fill='currentColor'
                              d='M298.9 24.31c-14.9.3-25.6 3.2-32.7 8.4l-97.3 52.1l-54.1 73.59c-11.4 17.6-3.3 51.6 32.3 29.8l39-51.4c49.5-42.69 150.5-23.1 102.6 62.6c-23.5 49.6-12.5 73.8 17.8 84l13.8-46.4c23.9-53.8 68.5-63.5 66.7-106.9l107.2 7.7l-1-112.09zM244.8 127.7c-17.4-.3-34.5 6.9-46.9 17.3l-39.1 51.4c10.7 8.5 21.5 3.9 32.2-6.4c12.6 6.4 22.4-3.5 30.4-23.3c3.3-13.5 8.2-23 23.4-39m-79.6 96c-.4 0-.9 0-1.3.1c-3.3.7-7.2 4.2-9.8 12.2c-2.7 8-3.3 19.4-.9 31.6c2.4 12.1 7.4 22.4 13 28.8c5.4 6.3 10.4 8.1 13.7 7.4c3.4-.6 7.2-4.2 9.8-12.1c2.7-8 3.4-19.5 1-31.6c-2.5-12.2-7.5-22.5-13-28.8c-4.8-5.6-9.2-7.6-12.5-7.6m82.6 106.8c-7.9.1-17.8 2.6-27.5 7.3c-11.1 5.5-19.8 13.1-24.5 20.1c-4.7 6.9-5.1 12.1-3.6 15.2c1.5 3 5.9 5.9 14.3 6.3c8.4.5 19.7-1.8 30.8-7.3s19.8-13 24.5-20c4.7-6.9 5.1-12.2 3.6-15.2c-1.5-3.1-5.9-5.9-14.3-6.3c-1.1-.1-2.1-.1-3.3-.1m-97.6 95.6c-4.7.1-9 .8-12.8 1.9c-8.5 2.5-13.4 7-15 12.3c-1.7 5.4 0 11.8 5.7 18.7c5.8 6.8 15.5 13.3 27.5 16.9c11.9 3.6 23.5 3.5 32.1.9c8.6-2.5 13.5-7 15.1-12.3c1.6-5.4 0-11.8-5.8-18.7c-5.7-6.8-15.4-13.3-27.4-16.9c-6.8-2-13.4-2.9-19.4-2.8'
                            ></path>
                          </svg>
                        </span>
                        Revenues
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Badge
                          badgeContent={
                            hasRevenuesData(revenues) ? (
                              <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                            ) : null
                          }
                        />
                        <Tooltip title='Choose the revenues you want to target' placement='right'>
                          <InfoOutlinedIcon
                            sx={{
                              fontSize: '1.2rem',
                              color: 'text.secondary',
                              ml: 'auto',
                              mr: 1
                            }}
                          />
                        </Tooltip>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <ListItem>
                        <FormControl fullWidth>
                          <Autocomplete
                            multiple
                            options={revenuesOptions}
                            value={revenues}
                            onChange={handleRevenuesChange}
                            renderTags={(value: string[], getTagProps) =>
                              value.length <= 3 ? (
                                // If 3 or fewer items, show all
                                value.map((option: string, index: number) => {
                                  const { key, ...tagProps } = getTagProps({ index })
                                  return (
                                    <Chip
                                      key={key}
                                      {...tagProps}
                                      variant='outlined'
                                      label={option}
                                      sx={{
                                        border: `1px solid ${theme.palette.primary.main}`,
                                        color: theme.palette.primary.main,
                                        '& .MuiChip-deleteIcon': {
                                          color: theme.palette.primary.main
                                        }
                                      }}
                                    />
                                  )
                                })
                              ) : (
                                // If more than 3 items, show first 3 plus count
                                <>
                                  {value.slice(0, 3).map((option: string, index: number) => {
                                    const { key, ...tagProps } = getTagProps({ index })
                                    return (
                                      <Chip
                                        key={key}
                                        {...tagProps}
                                        variant='outlined'
                                        label={option}
                                        sx={{
                                          border: `1px solid ${theme.palette.primary.main}`,
                                          color: theme.palette.primary.main,
                                          '& .MuiChip-deleteIcon': {
                                            color: theme.palette.primary.main
                                          }
                                        }}
                                      />
                                    )
                                  })}
                                  <Chip
                                    label={`+${value.length - 3}`}
                                    variant='outlined'
                                    sx={{
                                      border: `1px solid ${theme.palette.primary.main}`,
                                      color: theme.palette.primary.main
                                    }}
                                  />
                                </>
                              )
                            }
                            renderInput={params => <TextField {...params} placeholder='Select revenues' />}
                            componentsProps={{
                              popper: {
                                sx: {
                                  '& .MuiAutocomplete-listbox': {
                                    '&::-webkit-scrollbar': {
                                      width: '8px'
                                    },
                                    '&::-webkit-scrollbar-thumb': {
                                      backgroundColor: theme.palette.primary.main,
                                      borderRadius: '4px'
                                    },
                                    '&::-webkit-scrollbar-thumb:hover': {
                                      backgroundColor: theme.palette.primary.dark
                                    }
                                  },
                                  '& .MuiPaper-root': {
                                    backgroundColor: theme.palette.primary.white,
                                    color: theme.palette.primary.main,
                                    border: `1px solid ${theme.palette.primary.main}`,
                                    '& .MuiAutocomplete-option': {
                                      '&:hover, &.Mui-focused': {
                                        backgroundColor: theme.palette.primary.main,
                                        color: theme.palette.primary.white
                                      }
                                    }
                                  }
                                }
                              }
                            }}
                          />
                        </FormControl>
                      </ListItem>
                    </AccordionDetails>
                  </Accordion>
                  <Accordion
                    expanded={expanded === 'keywords'}
                    onChange={handleAccordionChange('keywords')}
                    sx={{ bgcolor: 'primary.white' }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        '& .MuiAccordionSummary-content': {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1
                        }
                      }}
                    >
                      <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                        <span>
                          <svg xmlns='https://example.invalid' width={24} height={24} viewBox='0 0 24 24'>
                            <path
                              fill='none'
                              stroke='currentColor'
                              strokeLinecap='round'
                              strokeLinejoin='round'
                              strokeWidth={2}
                              d='M21 15V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10m6-6v.172a2 2 0 0 1-.586 1.414l-3.828 3.828a2 2 0 0 1-1.414.586H15m6-6h-4a2 2 0 0 0-2 2v4M7 7h10M7 11h10M7 15h4'
                            ></path>
                          </svg>
                        </span>
                        Company Keywords
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Badge
                          badgeContent={
                            hasKeywordsData(companyKeywords) ? (
                              <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                            ) : null
                          }
                        />
                        <Tooltip title='Filter companies by their keywords' placement='right'>
                          <InfoOutlinedIcon
                            sx={{
                              fontSize: '1.2rem',
                              color: 'text.secondary',
                              ml: 'auto',
                              mr: 1
                            }}
                          />
                        </Tooltip>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <ListItem>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography>Match:</Typography>
                            <Button
                              variant={companyKeywordsMode === 'anyOf' ? 'contained' : 'outlined'}
                              onClick={() => setCompanyKeywordsMode('anyOf')}
                              size='small'
                            >
                              Any
                            </Button>
                            <Button
                              variant={companyKeywordsMode === 'allOf' ? 'contained' : 'outlined'}
                              onClick={() => setCompanyKeywordsMode('allOf')}
                              size='small'
                            >
                              All
                            </Button>
                          </Box>
                          <FormControl fullWidth>
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                              <TextField
                                fullWidth
                                label='Keywords'
                                value={newCompanyKeywords}
                                onChange={e => setNewCompanyKeywords(e.target.value)}
                                onKeyPress={e => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault()
                                    handleCompanyKeywords()
                                  }
                                }}
                              />
                              <Button
                                variant='contained'
                                onClick={handleCompanyKeywords}
                                sx={{
                                  backgroundImage: 'none',
                                  minWidth: '40px',
                                  height: '56px',
                                  backgroundColor: 'white !important',
                                  '&:hover': {
                                    backgroundImage: 'none !important',
                                    backgroundColor: 'white !important'
                                  }
                                }}
                              >
                                <AddIcon style={{ color: theme.palette.primary.main }} />
                              </Button>
                            </Box>

                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                              {keywords.length <= 4 ? (
                                // If 4 or fewer items, show all
                                companyKeywords.map(title => (
                                  <Chip
                                    key={title}
                                    label={title}
                                    onDelete={() => handleDeleteCompanyKeywords(title)}
                                    variant='outlined'
                                    sx={{
                                      '&.MuiChip-root': {
                                        bgcolor: 'white !important',

                                        color: theme.palette.primary.main,
                                        '& .MuiChip-deleteIcon': {
                                          color: theme.palette.primary.main,
                                          '&:hover': {
                                            color: theme.palette.grey[500]
                                          }
                                        }
                                      }
                                    }}
                                  />
                                ))
                              ) : (
                                // If more than 4 items, show first 4 plus count
                                <>
                                  {companyKeywords.slice(0, 4).map(title => (
                                    <Chip
                                      key={title}
                                      label={title}
                                      onDelete={() => handleDeleteCompanyKeywords(title)}
                                      variant='outlined'
                                      sx={{
                                        '&.MuiChip-root': {
                                          bgcolor: 'white !important',

                                          color: theme.palette.primary.main,
                                          '& .MuiChip-deleteIcon': {
                                            color: theme.palette.primary.main,
                                            '&:hover': {
                                              color: theme.palette.grey[500]
                                            }
                                          }
                                        }
                                      }}
                                    />
                                  ))}
                                  <Chip
                                    label={`+${companyKeywords.length - 4}`}
                                    variant='outlined'
                                    sx={{
                                      '&.MuiChip-root': {
                                        bgcolor: 'white !important',

                                        color: theme.palette.primary.main,
                                        '& .MuiChip-deleteIcon': {
                                          color: theme.palette.primary.main,
                                          '&:hover': {
                                            color: theme.palette.grey[500]
                                          }
                                        }
                                      }
                                    }}
                                  />
                                </>
                              )}
                            </Box>
                          </FormControl>
                        </div>
                      </ListItem>
                    </AccordionDetails>
                  </Accordion>
                  <Accordion
                    expanded={expanded === 'companyCountries'}
                    onChange={handleAccordionChange('companyCountries')}
                    sx={{ bgcolor: 'primary.white' }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        '& .MuiAccordionSummary-content': {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1
                        }
                      }}
                    >
                      <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                        <span>
                          <svg xmlns='https://example.invalid' width='1.2em' height='1.2em' viewBox='0 0 100 100'>
                            <path
                              fill='currentColor'
                              d='M2 12a2.5 2.5 0 0 0-2.5 2.5v71A2.5 2.5 0 0 0 2 88h66.88q-1.309-1.726-2.624-3.45c-1.092-1.611-2.678-2.99-3.143-4.948c-6.43 2.654-13.818 2.9-20.416.697c-.145-.047-.287-.105-.431-.154c-.757.74-1.573 2.03-1.702 2.855h-9.507c.714-2.419-.802-6.196.632-8.658c.114-.03.252-.223.315-.422c-.162-.152-.326-.3-.484-.455c-1.406.428-1.968 1.487-2.75 2.416c.427 2.024-2.655 1.545-2.344 3.61c2.147 1.665-1.982.396-3.21.529c-1.303.014-5.115-1.35-3.792 1.44c-.207.766-.016 1.236.365 1.54h-.584c-.091-.876-1.741-1.006-2.377-1.436c-1.071-.26-2.35-.39-3.459-.884c-.285.792-2.857 1.698-3.42 2.32H4.5V46.469c.767.514 127.0.0.1-.8H4.5V34.155c.455-.23.78-.303.76.082c1.127-.38 1.618-3.123 3.568-2c1.216.179 3.228 2.064 2.217 2.3c.788 1.924 1.347.685 2.314 2.978c-.662 3.136 1.873 5.46 3.264 7.459c1.666.692 2.325 2.846 5.033 2.93c.368.322.84.614 1.332.894q.204-1.552.567-3.074c-.065-.015-.128-.024-.198-.047c-2.605 2.403-3.139-1.757-.595-1.92q.255-.016.55.025c.295-.035.54 0 .747.073a28.9 28.9 0 0 1 3.673-7.713a28 28 0 0 1 2.883-3.612c-.526-.88-1.064-1.371-1.699-.222c-.048-1.705-4.658-3.492-1.266-1.856c1.779 1.533 2.362-.266 2.643-1.494c1.525-1.59-1.563-2.133-1-3.172c-.936-1.403-2.322-2.84-3.746-3.709c-2.762.32-3.73-.263-.037-.265c.333-1.725.886-2.947 1.267-4.399c-.4-.115-.818-.097-1.23-.098c-1.767-.237-2.816.446-2.78 1.795c-1.327-.106-.135-2.368-2.181-1.677c-3.102-.049.648.999.36 1.15c-.355.796-2.59.3-2.327 1.107c-1.024-1.894-1.49.903-2.287-1.013c-.48-.46 2.01.454 1.443-1.223c-1.254-.48-1.703.36-2.68.703c-2.916 1.614.509 3.132 1.99 3.67c2.232-.595 2.23-1.347 3.782-.52c1.74.965-1.757.287-1.65 1.772c-.2-.923-.45-1.48-1.53-.297c-1.44.26-2.083-1.719-3.158-1.58c-2.45-.333-1.535 5.177.483 3.301c1.221 2.113-1.56.554-2.385.318c-1.863 2.081-3.87-.054-6.094-.14c-.712-.474-1.41-.48-2.033-.239V17h26.223c-1.87.051-3.54.298-2.86 1.643c-.11 2.594 3.246.534 3.729 2.88c1.394 1.639-.829 5.124 1.582 4.512c-.887 1.079-.776 2.798-.084 4.153a29.8 29.8 0 0 1 8.588-5.036c.055-.308.012-.662-.172-1.08c-.313-1.569 1.143-2.07.633-3.81c.686-1.31.154-2.696-1.022-3.262H95.5v7.078a4 4 0 0 0-.477-.168c-1.409 1.277-.27 1.398.477 1.111v1.116c-1.666-.937-3.496-1.04-5.273-.65c-.807-1.403-3.664-1.37-4.604-2.633c-1.656-1.984.505-1.392 1.95-1.545c-.41-1.24-2.87-1.828-3.909-1.623c-1.877 1.028.986 1.95.697 3.33c0 1.003-1.223 1.01-2.29.955c.431-1.062-2.043-2.368-3.024-1.504c-1.857-.562-2.565-.232-1.34-2.166c-.428-1.487-2.197-1.515-2.99-2.547c-1.013 2.148-2.702 1.497-4.512 2.805c-.725 1.06-2.235 2.012-2.31 2.712c-1.122.527-2.245-2.162-3.032.22c-.714 2.016.04 2.993-2.369 1.343c-2.493-2.657 5.008-4.933 2.22-6.064c-2.314.675-3.705 2.306-4.165 4.623c-.249.527-.136.894.127 1.191c8.784 2.62 16.053 9.684 19.008 18.35c.046-.522.133-1.024.308-1.391c.739-.564.153 2.165 1.68.613c-1.125 2.415 2.828.32 3.363-.677c-.784-1.968 2.82-2.895 2.736-3.266c-1.327-1.392-.573-.007-2.037.312c-.485-.646.93-4.188-.953-3.863c-2.812-.724 2.392-2.795 3.797-2.033c.64-2.368 1.56-.482-.021.607c-.602 2.101-.314 4.967 1.457 2.159c.796-.775.598-2.795 1.634-3.147c1.392-.656 3.876-1.169 3.811-3.197c.014-.004.027-.003.041-.006V83h-3.959c.858-1.188 1.993-3.22.791-3.957c-1.811-.313-3.164-2.497-5.353-2.406c-.988-1.138-3.263-1.714-3.875-1.936s-1.674 1.061-2.762.494a2.8 2.8 0 0 0-.987.018c3.274 4.25 6.517 8.523 9.772 12.787H98a2.5 2.5 0 0 0 2.5-2.5v-71A2.5 2.5 0 0 0 98 12Zm48.69 5.32c-1.61.793 1.245 3.95 1.324.936c.295.44 2.274.884 1.627-.535c-1.438-.847-1.22.127-2.952-.4m23.081.002c-1.737.846 1.52.862 0 0m-55.18.287c-1.3.966 1.908 127.0.0.1zm10.645.573c.325.312-.321.201 0 0M16.68 19.418c.153.177-.08.013 0 0m4.453.412c1.567.272-.12.64 0 0m2.195.18c1.49-.095.547.37 0 0m-4.375.066c.969.1-.124.449 0 0m3.102 1.408c.98.226-.482.305 0 0m.691 1.559c-.59 1.882 2.097 4.43.012 2.285c-.573-.858-.871-1.68-.012-2.285m-3.498.19c.859 1.435 2.167 1.818 1.072 2.312c-.727-.352-.895-1.449-1.072-2.313m13.479 1.447c.121.081-.326.02 0 0m-20.276.453c-.112.454-.155.007 0 0m7.744.734c-.07.946-.457-.017 0 0m5.748.006c-.374 1.85 1.11 1.732 1.01 1.918c-1.226.54-.933 2.764-1.871 1.067c-.592-.276.304-2.718.707-2.932zm-6.027.002c.131.03-.009.433 0 0m72.336.166c.04.068-.174.17 0 0m-72.264.242c.682.714-.914.65 0 0m31.778.983a25.16 25.16 0 0 0-15.082 5.154c-11.09 8.445-13.248 24.365-4.803 35.455c7.905 10.381 22.34 12.885 33.25 6.238l2.084 2.737c-.41.954-.372 1.866.105 2.494l15.12 19.855c.9 1.181 3.073 1.04 4.853-.316c1.78-1.355 2.493-3.412 1.594-4.594l-15.12-19.855c-.478-.628-1.347-.908-2.376-.766l-2.084-2.736c9.309-8.75 10.736-23.33 2.832-33.711c-4.223-5.545-10.315-8.855-16.737-9.725a25.5 25.5 0 0 0-3.636-.23m-28.389 2.508c.625 1.484 3.039.613 2.094 2.636c1.052.99-.167 4.48-.576 1.506c-2.618-.013-3.868-2.625-1.67-3.996zm2.281.246c.8.68-1.26.379 0 0m62.828 1.828c.07-.05.244.309 0 0m-35.713 1.021q.945.037 1.88.162a19.62 19.62 0 0 1 13.013 7.598a19.635 19.635 0 0 1-3.734 27.576a19.635 19.635 0 0 1-27.577-3.734a19.635 19.635 0 0 1 3.735-27.576a19.6 19.6 0 0 1 12.683-4.026m38.588 1.03c-1.57 1.299 1.885 1.061 0 0m1.87 1.082c-1.738.849 1.519.85 0 0m1.132.396c-1.55 1.29 1.58.612 0 0m-.062.28c.086-.001-.053.091 0 0m.148.161c.047.076-.125.016 0 0M52.11 36.86c-2.186-.039-4.344.45-6.334 1.328c.104.127.253.249.471.359c-2-.65-2.582 1.877-1.74 3.014l1.353.111l1.131-.498c.731-.76.913-.629 1.149-1.78l.441.057l.35-.146l.797.394c.956.374 1.001 1.18.681 1.416c-.453.279.081.32.125.493c.226-.065.358-.26.5-.364l.256-.092c.934-.613.282-.815-.367-1.642l.344.088c.503.57.799 1.215 1.097 1.9c.034.027.065.062.104.074c.226.075.545.05.818-.025c.27-.074.288-.589.242-1.082c.385 1.756 4.161 1.234 1.914 2.305c-1.295.029-3.353-.681-3.732.216c-.838-.38-1.266-.629-1.436-.824c-.516-.194-2.001-.756-2.054-.756c-.063 0-1.953.344-1.953.344l-1.56.592c-.507 1.634-1.307.76-1.579 2.027c-.213.81-2.046 2.56-1.086 3.938c.857 3.986 5.826 1.332 6.984 3.246c-.544 1.179 2.147 3.422.641 5.353c.71 2.805 2.618 7.494 5.688 3.502c.81-2.39 2.554-3.682 2.492-6.053c-.927-2.335 4.53-4.066 2.347-5.957c-.523.062-.583.175-.998.313c-.872-.033-1.097-.736-1.394-1.178a7.4 7.4 0 0 1-.6-1.017c.555.86 1.128 1.59 1.932 2.039c1.391-.312 2.986-1.341 3.635-2.096c-.016-2.943 3.94.11 3.86 2.322c.245.596.556 1.01.868 1.252a15 15 0 0 0-1.254-4.086c-1.109-2.434-2.885-4.524-5.043-6.088c-.04.062-.14.066-.12-.084q-.438-.31-.895-.591q.05.209.119.423c-.131-.195-.269-.393-.383-.584c-2.356-1.388-5.058-2.184-7.81-2.164zm32.537.132c.725 2.066-2.522 6.854-2.994 3.711c.333-1.554 2.998-1.319 2.994-3.71m-60.875.545c.146-.017-.023.075 0 0m1.541.727c.291.242-.352.182 0 0m30.028.066c.807.68 3.283 127.0.0.1c-1.364.623-1.786.224-.662-.862m-6.238 1.21c-.176.054-.027.419-.137.534c.75.367.33-.347.441-.464c-.152-.072-.246-.089-.304-.07m11.433.745c.232.603.386.988-.21.24a.4.4 0 0 0 .21-.24m-11.363.075c-.294-.032-.45.165-.451.44c.775.421.695-.274.79-.327a1 1 0 0 0-.34-.113m11.974 4.283c.442.018-.423.64-.275.035c.123-.027.212-.038.275-.035m30.461 3.912c-1.44 1.53 1.716 1.799 0 0m-.1.238c.148-.016-.027.102 0 0m.124.219c.014.103-.15-.025 0 0m1.047.2c-1.395 1.214 1.684.772 0 0m.15.345c.106-.018-.02.147 0 0m-.197.053c.092.124-.081.07 0 0m-11.397 1.572q.037.936.016 1.87c1.147.183 2.584.131 2.611 1.4c2.056.089-.212 3.092-.287.312a4.05 4.05 0 0 0-2.443.414a30 30 0 0 1-1.332 6.42c1.68-.533 3.394-.481 4.406 1.152c2.665-.01.398 1.807 2.287 2.178c.805-1.644-.424-1.437 1.086-2.777c1.465-1.873.506-4.292-.955-5.315c-.304-1.158-1.515-1.784-.945-2.574c1.11 1.505 2.683.378 1.37-.436c.969-.905 4.431 2.332 2.487-.158c-.96-.178-2.279-2.163-2.578-.885c-.086 1.06-2.731-1.609-3.707-.517c-.282-.984-1.662-.39-1.74.049c.424-.66.157-1.001-.276-1.133m5.088.855c-1.433.814 1.294.786 0 0m-37.435.07c.115.26-.033.043 0 0m-12.553.122a15.7 15.7 0 0 0 .459 4.123c1.15-1.742 1.105-3.378-.459-4.123m49.914.048c.086.062-.106.024 0 0m.969.12c.467.33-.468.33 0 0m0 .01c-.426.306.425.306 0 0m-.873.087c.016.101-.148-.018 0 0m-5.102 1.086c-.01.24-.031.48-.047.72c.323-.364.463-.74.047-.72M58.45 54.617c-1.156.635 1.237.925.237.18l-.043-.107zm1.352.178c-1.142.714-2.914 4.118-.457 4.225c.592-.704 2.093-3.843.457-4.225m30.976 2.168c-.915 1.805 2.657 1.083 0 0m-29.146.24c-1.486.997 1.441.871 0 0m31.531 4.116c.846 1.915-1.96 3.062-1.748 4.84c1.44.694 2.183-1.918 3.197-2.717c1.199-1.048-.944-1.358-1.449-2.123m-66.508 5.89c.164 1.054.658 2.074 1.54 2.385a29 29 0 0 1-1.54-2.385'
                              color='currentColor'
                            ></path>
                          </svg>
                        </span>
                        Countries
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Badge
                          badgeContent={
                            hasPeopleCountriesData(companyCountries) ? (
                              <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                            ) : null
                          }
                        />
                        <Tooltip
                          title='Choose the company countries you want to target, and the primary countries you want to target'
                          placement='right'
                        >
                          <InfoOutlinedIcon
                            sx={{
                              fontSize: '1.2rem',
                              color: 'text.secondary',
                              ml: 'auto',
                              mr: 1
                            }}
                          />
                        </Tooltip>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {/* Company Countries Autocomplete */}
                        <FormControl fullWidth>
                          <Autocomplete
                            multiple
                            options={allCountries}
                            value={companyCountries}
                            onChange={handleCompanyCountriesChange}
                            renderOption={(props, option) => (
                              <li {...props}>
                                <img
                                  src={`/assets/flagsRectangle/${option.toLowerCase()}.svg`}
                                  alt={`${option.toLowerCase()} flag`}
                                  style={{ width: '32px', height: '32px', marginRight: '8px' }}
                                />
                                {option}
                              </li>
                            )}
                            renderTags={(value: string[], getTagProps) =>
                              value.length <= 3 ? (
                                // If 3 or fewer items, show all
                                value.map((option: string, index: number) => {
                                  const { key, ...tagProps } = getTagProps({ index })
                                  return (
                                    <Chip
                                      key={key}
                                      {...tagProps}
                                      variant='outlined'
                                      label={option}
                                      sx={{
                                        border: `1px solid ${theme.palette.primary.main}`,
                                        color: theme.palette.primary.main,
                                        '& .MuiChip-deleteIcon': {
                                          color: theme.palette.primary.main
                                        }
                                      }}
                                    />
                                  )
                                })
                              ) : (
                                // If more than 3 items, show first 3 plus count
                                <>
                                  {value.slice(0, 3).map((option: string, index: number) => {
                                    const { key, ...tagProps } = getTagProps({ index })
                                    return (
                                      <Chip
                                        key={key}
                                        {...tagProps}
                                        variant='outlined'
                                        label={option}
                                        sx={{
                                          border: `1px solid ${theme.palette.primary.main}`,
                                          color: theme.palette.primary.main,
                                          '& .MuiChip-deleteIcon': {
                                            color: theme.palette.primary.main
                                          }
                                        }}
                                      />
                                    )
                                  })}
                                  <Chip
                                    label={`+${value.length - 3}`}
                                    variant='outlined'
                                    sx={{
                                      border: `1px solid ${theme.palette.primary.main}`,
                                      color: theme.palette.primary.main
                                    }}
                                  />
                                </>
                              )
                            }
                            renderInput={params => <TextField {...params} placeholder='Select company countries' />}
                            componentsProps={{
                              popper: {
                                sx: {
                                  '& .MuiAutocomplete-listbox': {
                                    '&::-webkit-scrollbar': {
                                      mt: 10,
                                      width: '8px'
                                    },
                                    '&::-webkit-scrollbar-thumb': {
                                      backgroundColor: theme.palette.primary.main,
                                      borderRadius: '4px'
                                    },
                                    '&::-webkit-scrollbar-thumb:hover': {
                                      backgroundColor: theme.palette.primary.dark
                                    }
                                  },
                                  '& .MuiPaper-root': {
                                    backgroundColor: theme.palette.primary.white,
                                    color: theme.palette.primary.main,
                                    border: `1px solid ${theme.palette.primary.main}`,
                                    '& .MuiAutocomplete-option': {
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '8px',
                                      '&:hover, &.Mui-focused': {
                                        backgroundColor: theme.palette.primary.main,
                                        color: theme.palette.primary.white
                                      }
                                    }
                                  }
                                }
                              }
                            }}
                          />
                        </FormControl>

                        {/* Primary Countries Section */}
                        <Box sx={{ mt: 2 }}>
                          <Typography variant='subtitle1' sx={{ mb: 2, fontWeight: 'medium' }}>
                            Primary Countries
                          </Typography>
                          <FormControl fullWidth>
                            <Autocomplete
                              multiple
                              options={allCountries}
                              value={primaryCountries}
                              onChange={handlePrimaryCountriesChange}
                              renderOption={(props, option) => (
                                <li {...props}>
                                  <img
                                    src={`/assets/flagsRectangle/${option.toLowerCase()}.svg`}
                                    alt={`${option.toLowerCase()} flag`}
                                    style={{ width: '32px', height: '32px', marginRight: '8px' }}
                                  />
                                  {option}
                                </li>
                              )}
                              renderTags={(value: string[], getTagProps) =>
                                value.length <= 3 ? (
                                  // If 3 or fewer items, show all
                                  value.map((option: string, index: number) => {
                                    const { key, ...tagProps } = getTagProps({ index })
                                    return (
                                      <Chip
                                        key={key}
                                        {...tagProps}
                                        variant='outlined'
                                        label={option}
                                        sx={{
                                          border: `1px solid ${theme.palette.primary.main}`,
                                          color: theme.palette.primary.main,
                                          '& .MuiChip-deleteIcon': {
                                            color: theme.palette.primary.main
                                          }
                                        }}
                                      />
                                    )
                                  })
                                ) : (
                                  // If more than 3 items, show first 3 plus count
                                  <>
                                    {value.slice(0, 3).map((option: string, index: number) => {
                                      const { key, ...tagProps } = getTagProps({ index })
                                      return (
                                        <Chip
                                          key={key}
                                          {...tagProps}
                                          variant='outlined'
                                          label={option}
                                          sx={{
                                            border: `1px solid ${theme.palette.primary.main}`,
                                            color: theme.palette.primary.main,
                                            '& .MuiChip-deleteIcon': {
                                              color: theme.palette.primary.main
                                            }
                                          }}
                                        />
                                      )
                                    })}
                                    <Chip
                                      label={`+${value.length - 3}`}
                                      variant='outlined'
                                      sx={{
                                        border: `1px solid ${theme.palette.primary.main}`,
                                        color: theme.palette.primary.main
                                      }}
                                    />
                                  </>
                                )
                              }
                              renderInput={params => <TextField {...params} placeholder='Select primary countries' />}
                              componentsProps={{
                                popper: {
                                  sx: {
                                    '& .MuiAutocomplete-listbox': {
                                      '&::-webkit-scrollbar': {
                                        mt: 10,
                                        width: '8px'
                                      },
                                      '&::-webkit-scrollbar-thumb': {
                                        backgroundColor: theme.palette.primary.main,
                                        borderRadius: '4px'
                                      },
                                      '&::-webkit-scrollbar-thumb:hover': {
                                        backgroundColor: theme.palette.primary.dark
                                      }
                                    },
                                    '& .MuiPaper-root': {
                                      backgroundColor: theme.palette.primary.white,
                                      color: theme.palette.primary.main,
                                      border: `1px solid ${theme.palette.primary.main}`,
                                      '& .MuiAutocomplete-option': {
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        '&:hover, &.Mui-focused': {
                                          backgroundColor: theme.palette.primary.main,
                                          color: theme.palette.primary.white
                                        }
                                      }
                                    }
                                  }
                                }
                              }}
                            />
                          </FormControl>
                        </Box>
                      </Box>
                    </AccordionDetails>
                  </Accordion>

                  <Accordion
                    expanded={expanded === 'technologies'}
                    onChange={handleAccordionChange('technologies')}
                    sx={{ bgcolor: 'primary.white' }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        '& .MuiAccordionSummary-content': {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1
                        }
                      }}
                    >
                      <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                        <span>
                          <svg xmlns='https://example.invalid' width='1.2em' height='1.2em' viewBox='0 0 512 512'>
                            <path
                              fill='currentColor'
                              d='M256.977 22.395c-16.8 0-32.49 7.65-45.864 20.177c-13.372 12.53-24.82 29.98-34.363 51.117c-2 4.428-3.91 9.03-5.736 13.777a265 265 0 0 0-14.83-1.926c-5.77-.575-11.4-.932-16.87-1.06c-16.42-.39-31.427 1.275-44.58 5.262c-17.536 5.317-32.006 15.083-40.406 29.63c-8.4 14.55-9.62 31.964-5.457 49.81c4.165 17.845 13.552 36.484 27.087 55.318c2.84 3.95 5.874 7.912 9.076 11.873a264 264 0 0 0-9.064 11.86c-13.536 18.833-22.923 37.472-27.087 55.318s-2.943 35.26 5.457 49.807c8.4 14.55 22.87 24.315 40.406 29.63c17.537 5.318 38.373 6.507 61.45 4.202c4.838-.484 9.78-1.13 14.808-1.922a264 264 0 0 0 5.746 13.802c9.543 21.14 20.99 38.587 34.363 51.116s29.065 20.18 45.864 20.18s32.49-7.652 45.863-20.18c13.372-12.53 24.82-29.977 34.363-51.116a264 264 0 0 0 5.746-13.8c5.022.79 9.96 1.437 14.794 1.92c23.078 2.304 43.915 1.115 61.45-4.202c17.538-5.316 32.008-15.082 40.408-29.63c8.4-14.55 9.62-31.962 5.457-49.807c-4.165-17.845-13.553-36.484-27.087-55.318a266 266 0 0 0-9.065-11.86a263 263 0 0 0 9.076-11.872c13.535-18.834 22.922-37.473 27.086-55.318c4.164-17.846 2.943-35.26-5.457-49.81c-8.4-14.547-22.87-24.313-40.406-29.63c-13.152-3.987-28.16-5.652-44.578-5.263c-5.474.128-11.105.485-16.874 1.06c-4.84.484-9.787 1.133-14.817 1.925a265 265 0 0 0-5.737-13.776c-9.543-21.14-20.99-38.59-34.363-51.118s-29.065-20.177-45.863-20.177zm0 18.687c11.205 0 22.192 4.923 33.086 15.13c10.893 10.205 21.297 25.653 30.107 45.167a237 237 0 0 1 4.086 9.643c-21.417 4.762-44.1 12.068-67.285 21.83c-23.18-9.76-45.86-17.064-67.273-21.826c1.322-3.31 2.68-6.536 4.086-9.648c8.81-19.515 19.214-34.963 30.108-45.17c10.894-10.205 21.88-15.128 33.087-15.128zm-123.59 82.057q2.706-.027 5.498.036c4.96.11 10.117.43 15.443.963c3.406.34 6.887.775 10.424 1.288c-6.586 20.927-11.6 44.222-14.742 69.18c-20.048 15.2-37.718 31.194-52.55 47.363a237 237 0 0 1-6.327-8.378c-12.495-17.386-20.67-34.12-24.063-48.658s-2.16-26.513 3.442-36.217s15.36-16.757 29.644-21.088c9.375-2.843 20.6-4.375 33.23-4.49zm247.168 0c12.63.115 23.855 1.647 33.23 4.49c14.286 4.33 24.04 11.383 29.643 21.087c5.602 9.704 6.835 21.68 3.443 36.217c-3.39 14.537-11.57 31.272-24.063 48.658a238 238 0 0 1-6.325 8.38c-14.83-16.167-32.495-32.157-52.537-47.355c-3.14-24.962-8.16-48.26-14.746-69.19c3.533-.513 7.01-.95 10.413-1.288a200 200 0 0 1 15.444-.964a172 172 0 0 1 5.498-.037zm-49.92 5.64c4.97 15.438 9.085 32.472 12.156 50.7a508 508 0 0 0-30.446-19.035a508 508 0 0 0-31.69-16.843c17.32-6.455 34.127-11.407 49.98-14.82zm-147.317.003c15.85 3.414 32.655 8.366 49.97 14.82a509 509 0 0 0-31.69 16.842a509 509 0 0 0-30.434 19.024c3.07-18.223 7.184-35.253 12.154-50.687zm73.653 24.46c15.207 6.708 30.643 14.504 46.03 23.388c15.393 8.888 29.87 18.36 43.285 28.18c1.796 16.527 2.762 33.798 2.762 51.57c0 17.762-.963 35.026-2.758 51.546c-13.415 9.818-27.89 19.288-43.278 28.174c-15.39 8.885-30.83 16.684-46.04 23.392c-15.212-6.708-30.652-14.507-46.042-23.392c-15.385-8.883-29.854-18.35-43.264-28.164c-1.795-16.523-2.76-33.79-2.76-51.557c0-17.775.965-35.048 2.762-51.577c13.413-9.817 27.885-19.288 43.273-28.172c15.388-8.883 30.824-16.68 46.03-23.386zm1.264 28.116l-53.502 33.017l53.502 33.02l53.502-33.02l-53.502-33.018zm-110.76 39.134a509 509 0 0 0-1.257 35.885c0 12.198.43 24.172 1.258 35.864c-14.25-11.77-26.943-23.85-37.827-35.873c10.884-12.022 23.577-24.104 37.827-35.876zm219.005.01c14.243 11.77 26.933 23.847 37.813 35.867c-10.88 12.02-23.57 24.097-37.813 35.864a509 509 0 0 0 1.256-35.855c0-12.204-.43-24.18-1.257-35.876zm-173.8 8.394v65.198l56.19 34.677v-65.195zm131.058.034l-56.177 34.67v65.164l56.178-34.67zm-226.28 41.84c14.834 16.17 32.502 32.16 52.548 47.36c3.14 24.955 8.156 48.248 14.74 69.175c-3.53.51-7.006.947-10.406 1.287c-21.304 2.127-39.887.84-54.172-3.49c-14.286-4.33-24.04-11.386-29.643-21.09c-5.602-9.705-6.835-21.68-3.443-36.217s11.568-31.272 24.063-48.658a236 236 0 0 1 6.314-8.367zm319.024.003c2.207 2.8 4.32 5.59 6.313 8.364c12.494 17.385 20.67 34.12 24.062 48.657s2.162 26.512-3.44 36.217c-5.604 9.704-15.36 16.76-29.646 21.09c-14.284 4.33-32.864 5.617-54.168 3.49a239 239 0 0 1-10.395-1.285c6.585-20.932 11.6-44.23 14.74-69.19c20.04-15.196 37.706-31.182 52.535-47.345zm-73.687 62.483c-3.07 18.226-7.184 35.26-12.154 50.697c-15.854-3.413-32.663-8.368-49.984-14.822a510 510 0 0 0 31.7-16.848a509 509 0 0 0 30.44-19.027zm-171.635.01a508 508 0 0 0 30.424 19.017a510 510 0 0 0 31.7 16.848c-17.316 6.453-34.12 11.407-49.973 14.82c-4.97-15.434-9.08-32.464-12.15-50.685zm86.37.85l.68.42l.677-.42h-1.356zm-.56 45.767c23.19 9.76 45.874 17.065 67.294 21.826a237 237 0 0 1-4.094 9.67c-8.81 19.513-19.214 34.96-30.108 45.167c-10.893 10.206-21.88 15.13-33.085 15.13s-22.193-4.924-33.086-15.13s-21.297-25.654-30.107-45.168a239 239 0 0 1-4.095-9.67c21.416-4.762 44.098-12.066 67.283-21.825z'
                            ></path>
                          </svg>
                        </span>
                        Technologies
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Badge
                          badgeContent={
                            hasPeopleCountriesData(technologies.technologies) ? (
                              <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                            ) : null
                          }
                        />
                        <Tooltip title='Select the technologies you want to target' placement='right'>
                          <InfoOutlinedIcon
                            sx={{
                              fontSize: '1.2rem',
                              color: 'text.secondary',
                              ml: 'auto',
                              mr: 1
                            }}
                          />
                        </Tooltip>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <ListItem>
                        <FormControl fullWidth>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography>Match:</Typography>
                              <Button
                                variant={technologies.mode === 'anyOf' ? 'contained' : 'outlined'}
                                onClick={() => setTechnologies({ ...technologies, mode: 'anyOf' })}
                                size='small'
                              >
                                Any
                              </Button>
                              <Button
                                variant={technologies.mode === 'allOf' ? 'contained' : 'outlined'}
                                onClick={() => setTechnologies({ ...technologies, mode: 'allOf' })}
                                size='small'
                              >
                                All
                              </Button>
                            </Box>

                            {/* Technology Categories Autocomplete */}
                            <Autocomplete
                              multiple
                              options={Object.keys(categoryTechMap)}
                              value={selectedTechCategories}
                              onChange={(event: React.SyntheticEvent, newValue: string[]) => {
                                setSelectedTechCategories(newValue)
                                if (newValue.length === 0) {
                                  setTechnologies({
                                    mode: 'allOf',
                                    technologies: []
                                  })
                                }
                              }}
                              renderInput={params => (
                                <TextField {...params} placeholder='Select technology categories' />
                              )}
                              renderTags={(value: string[], getTagProps) =>
                                value.length <= 3 ? (
                                  // If 3 or fewer items, show all
                                  value.map((option: string, index: number) => {
                                    const { key, ...tagProps } = getTagProps({ index })
                                    return (
                                      <Chip
                                        key={key}
                                        {...tagProps}
                                        variant='outlined'
                                        label={option}
                                        sx={{
                                          border: `1px solid ${theme.palette.primary.main}`,
                                          color: theme.palette.primary.main,
                                          '& .MuiChip-deleteIcon': {
                                            color: theme.palette.primary.main
                                          }
                                        }}
                                      />
                                    )
                                  })
                                ) : (
                                  // If more than 3 items, show first 3 plus count
                                  <>
                                    {value.slice(0, 3).map((option: string, index: number) => {
                                      const { key, ...tagProps } = getTagProps({ index })
                                      return (
                                        <Chip
                                          key={key}
                                          {...tagProps}
                                          variant='outlined'
                                          label={option}
                                          sx={{
                                            border: `1px solid ${theme.palette.primary.main}`,
                                            color: theme.palette.primary.main,
                                            '& .MuiChip-deleteIcon': {
                                              color: theme.palette.primary.main
                                            }
                                          }}
                                        />
                                      )
                                    })}
                                    <Chip
                                      label={`+${value.length - 3}`}
                                      variant='outlined'
                                      sx={{
                                        border: `1px solid ${theme.palette.primary.main}`,
                                        color: theme.palette.primary.main
                                      }}
                                    />
                                  </>
                                )
                              }
                              componentsProps={{
                                popper: {
                                  sx: {
                                    border: `1px solid ${theme.palette.primary.main}`,
                                    color: theme.palette.primary.main,
                                    '& .MuiChip-deleteIcon': {
                                      color: theme.palette.primary.main
                                    },
                                    '& .MuiAutocomplete-listbox': {
                                      '&::-webkit-scrollbar': {
                                        mt: 10,
                                        width: '8px'
                                      },
                                      '&::-webkit-scrollbar-thumb': {
                                        backgroundColor: theme.palette.primary.main,
                                        borderRadius: '4px'
                                      },
                                      '&::-webkit-scrollbar-thumb:hover': {
                                        backgroundColor: theme.palette.primary.dark
                                      }
                                    },
                                    '& .MuiPaper-root': {
                                      backgroundColor: theme.palette.primary.white,
                                      color: theme.palette.primary.main,
                                      border: `1px solid ${theme.palette.primary.main}`,
                                      '& .MuiAutocomplete-option': {
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        '&:hover, &.Mui-focused': {
                                          backgroundColor: theme.palette.primary.main,
                                          color: theme.palette.primary.white
                                        }
                                      }
                                    }
                                  }
                                }
                              }}
                            />

                            {/* Technologies Autocomplete */}
                            <Autocomplete
                              multiple
                              options={
                                selectedTechCategories.length > 0
                                  ? [
                                      'All',
                                      ...Array.from(
                                        new Set(
                                          selectedTechCategories.flatMap(
                                            (category: string) => categoryTechMap[category] || []
                                          )
                                        )
                                      )
                                    ]
                                  : []
                              }
                              value={technologies.technologies}
                              onChange={(event: React.SyntheticEvent, newValue: string[]) => {
                                if (newValue.includes('All')) {
                                  const allTechnologies = selectedTechCategories.flatMap(
                                    (category: string) => categoryTechMap[category] || []
                                  )
                                  setTechnologies({
                                    ...technologies,
                                    technologies: Array.from(new Set(allTechnologies))
                                  })
                                } else {
                                  setTechnologies({
                                    ...technologies,
                                    technologies: newValue.filter(v => v !== 'All')
                                  })
                                }
                                console.log(technologies.technologies.length)
                                console.log(selectedTechCategories.length)
                                if (selectedTechCategories.length === 0) {
                                  setTechnologies({
                                    mode: 'allOf',
                                    technologies: []
                                  })
                                }
                              }}
                              renderInput={params => (
                                <TextField
                                  {...params}
                                  placeholder={
                                    selectedTechCategories.length
                                      ? 'Select technologies'
                                      : 'Select technology categories first'
                                  }
                                />
                              )}
                              renderTags={(value: string[], getTagProps) =>
                                value.length <= 3 ? (
                                  // If 3 or fewer items, show all
                                  value.map((option: string, index: number) => {
                                    const { key, ...tagProps } = getTagProps({ index })
                                    return (
                                      <Chip
                                        key={key}
                                        {...tagProps}
                                        variant='outlined'
                                        label={option}
                                        sx={{
                                          border: `1px solid ${theme.palette.primary.main}`,
                                          color: theme.palette.primary.main,
                                          '& .MuiChip-deleteIcon': {
                                            color: theme.palette.primary.main
                                          }
                                        }}
                                      />
                                    )
                                  })
                                ) : (
                                  // If more than 3 items, show first 3 plus count
                                  <>
                                    {value.slice(0, 3).map((option: string, index: number) => {
                                      const { key, ...tagProps } = getTagProps({ index })
                                      return (
                                        <Chip
                                          key={key}
                                          {...tagProps}
                                          variant='outlined'
                                          label={option}
                                          sx={{
                                            border: `1px solid ${theme.palette.primary.main}`,
                                            color: theme.palette.primary.main,
                                            '& .MuiChip-deleteIcon': {
                                              color: theme.palette.primary.main
                                            }
                                          }}
                                        />
                                      )
                                    })}
                                    <Chip
                                      label={`+${value.length - 3}`}
                                      variant='outlined'
                                      sx={{
                                        border: `1px solid ${theme.palette.primary.main}`,
                                        color: theme.palette.primary.main
                                      }}
                                    />
                                  </>
                                )
                              }
                              disabled={selectedTechCategories.length === 0}
                              componentsProps={{
                                popper: {
                                  sx: {
                                    '& .MuiAutocomplete-listbox': {
                                      '&::-webkit-scrollbar': {
                                        mt: 10,
                                        width: '8px'
                                      },
                                      '&::-webkit-scrollbar-thumb': {
                                        backgroundColor: theme.palette.primary.main,
                                        borderRadius: '4px'
                                      },
                                      '&::-webkit-scrollbar-thumb:hover': {
                                        backgroundColor: theme.palette.primary.dark
                                      }
                                    },
                                    '& .MuiPaper-root': {
                                      backgroundColor: theme.palette.primary.white,
                                      color: theme.palette.primary.main,
                                      border: `1px solid ${theme.palette.primary.main}`,
                                      '& .MuiAutocomplete-option': {
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        '&:hover, &.Mui-focused': {
                                          backgroundColor: theme.palette.primary.main,
                                          color: theme.palette.primary.white
                                        }
                                      }
                                    }
                                  }
                                }
                              }}
                            />
                          </Box>
                        </FormControl>
                      </ListItem>
                    </AccordionDetails>
                  </Accordion>

                  <Accordion
                    expanded={expanded === 'yearFounded'}
                    onChange={handleAccordionChange('yearFounded')}
                    sx={{ bgcolor: 'primary.white' }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        '& .MuiAccordionSummary-content': {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1
                        }
                      }}
                    >
                      <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                        <span>
                          <svg xmlns='https://example.invalid' width='1.2em' height='1.2em' viewBox='0 0 48 48'>
                            <g fill='none'>
                              <path d='M27 8c-4.686 4.686-3.965 13.035-3.965 13.035S31.314 21.686 36 17s4.006-12.965 4.006-12.965S31.686 3.314 27 8'></path>
                              <path
                                stroke='currentColor'
                                strokeLinecap='round'
                                strokeLinejoin='round'
                                strokeWidth={4}
                                d='M23.035 21.035L31 13.07m-7.965 7.965S22.314 12.686 27 8s13.006-3.965 13.006-3.965S40.686 12.314 36 17s-12.965 4.035-12.965 4.035'
                              ></path>
                              <path d='M20 21c3.85 3.843 2.971 10.971 2.971 10.971s-7.122.872-10.97-2.971c-3.85-3.843-2.969-10.971-2.969-10.971S16.151 17.157 20 21'></path>
                              <path
                                stroke='currentColor'
                                strokeLinecap='round'
                                strokeLinejoin='round'
                                strokeWidth={4}
                                d='M22.971 31.971L16.001 25m6.97 6.971s.878-7.128-2.97-10.971c-3.85-3.843-10.969-2.971-10.969-2.971S8.151 25.157 12 29s10.971 2.971 10.971 2.971M23 4v40'
                              ></path>
                            </g>
                          </svg>
                        </span>
                        Year Founded
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Badge
                          badgeContent={
                            hasRangeData(yearFounded) ? (
                              <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                            ) : null
                          }
                        />
                        <Tooltip title='Select the year founded you want to target' placement='right'>
                          <InfoOutlinedIcon
                            sx={{
                              fontSize: '1.2rem',
                              color: 'text.secondary',
                              ml: 'auto',
                              mr: 1
                            }}
                          />
                        </Tooltip>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <ListItem>
                        <FormControl fullWidth>
                          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                            <TextField
                              type='number'
                              label='Year Founded From'
                              value={yearFounded.from || ''}
                              onChange={e => setYearFounded({ ...yearFounded, from: parseInt(e.target.value) || null })}
                              fullWidth
                              InputProps={{
                                inputProps: {
                                  min: 1800,
                                  max: new Date().getFullYear()
                                }
                              }}
                            />
                            <TextField
                              type='number'
                              label='Year Founded To'
                              value={yearFounded.to || ''}
                              onChange={e => setYearFounded({ ...yearFounded, to: parseInt(e.target.value) || null })}
                              fullWidth
                              InputProps={{
                                inputProps: {
                                  min: 1800,
                                  max: new Date().getFullYear()
                                }
                              }}
                            />
                          </Box>
                        </FormControl>
                      </ListItem>
                    </AccordionDetails>
                  </Accordion>

                  <Accordion
                    expanded={expanded === 'webTrafficVisits'}
                    onChange={handleAccordionChange('webTrafficVisits')}
                    sx={{ bgcolor: 'primary.white' }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        '& .MuiAccordionSummary-content': {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1
                        }
                      }}
                    >
                      <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                        <span>
                          <svg xmlns='https://example.invalid' width='1.2em' height='1.2em' viewBox='0 0 24 24'>
                            <path
                              fill='currentColor'
                              d='M3 10h1q.425 0 .713.288T5 11t-.288.713T4 12H3q-.425 0-.712-.288T2 11t.288-.712T3 10m1.7 5.4l.7-.7q.3-.3.7-.287t.7.287q.3.3.313.713t-.288.712l-.7.7q-.3.3-.712.288T4.7 16.8q-.275-.3-.288-.7t.288-.7m.7-8.1l-.7-.7q-.3-.3-.288-.7t.288-.7q.3-.3.713-.312t.712.287l.7.7q.3.3.288.713T6.8 7.3q-.3.275-.7.288T5.4 7.3m11.9 12l-4.05-4.05l-.75 2.25q-.05.175-.187.263t-.288.087t-.288-.1t-.187-.275l-2.15-7.15q-.05-.2.013-.4T9.6 9.6t.325-.187t.4-.013l7.2 2.15q.175.05.263.188t.087.287t-.075.288t-.25.187l-2.25.8l4 4q.3.3.3.7t-.3.7l-.6.6q-.3.3-.7.3t-.7-.3M10 5V4q0-.425.288-.712T11 3t.713.288T12 4v1q0 .425-.288.713T11 6t-.712-.288T10 5m5.175.875l.725-.725q.275-.275.688-.288t.712.288q.275.275.288.688t-.263.712l-.725.75q-.275.3-.688.288T15.2 7.3q-.3-.3-.312-.712t.287-.713'
                            ></path>
                          </svg>
                        </span>
                        Web Traffic Visits
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Badge
                          badgeContent={
                            hasRangeData(webTrafficVisits) ? (
                              <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                            ) : null
                          }
                        />
                        <Tooltip title='Select the web traffic visits of the company' placement='right'>
                          <InfoOutlinedIcon
                            sx={{
                              fontSize: '1.2rem',
                              color: 'text.secondary',
                              ml: 'auto',
                              mr: 1
                            }}
                          />
                        </Tooltip>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <ListItem>
                        <FormControl fullWidth>
                          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                            <TextField
                              type='number'
                              label='Web Traffic Visits From'
                              value={webTrafficVisits.from || ''}
                              onChange={e =>
                                setWebTrafficVisits({ ...webTrafficVisits, from: parseInt(e.target.value) || null })
                              }
                              fullWidth
                              InputProps={{
                                inputProps: {
                                  min: 0,
                                  max: 0000000000
                                }
                              }}
                            />
                            <TextField
                              type='number'
                              label='Web Traffic Visits To'
                              value={webTrafficVisits.to || ''}
                              onChange={e =>
                                setWebTrafficVisits({ ...webTrafficVisits, to: parseInt(e.target.value) || null })
                              }
                              fullWidth
                              InputProps={{
                                inputProps: {
                                  min: 0,
                                  max: 0000000000
                                }
                              }}
                            />
                          </Box>
                        </FormControl>
                      </ListItem>
                    </AccordionDetails>
                  </Accordion>

                  <Accordion
                    expanded={expanded === 'departmentSize'}
                    onChange={handleAccordionChange('departmentSize')}
                    sx={{ bgcolor: 'primary.white' }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        '& .MuiAccordionSummary-content': {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1
                        }
                      }}
                    >
                      <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                        <span>
                          <svg xmlns='https://example.invalid' width='1.2em' height='1.2em' viewBox='0 0 24 24'>
                            <path
                              fill='currentColor'
                              d='M16 13a.26.26 0 0 0-.26.21l-.19 1.32c-.3.13-.59.29-.85.47l-1.24-.5c-.11 0-.24 0-.31.13l-1 1.73c-.06.11-.04.24.06.32l1.06.82a4.2 4.2 0 0 0 0 1l-1.06.82a.26.26 0 0 0-.06.32l1 1.73c.06.13.19.13.31.13l1.24-.5c.26.18.54.35.85.47l.19 1.32c.02.12.12.21.26.21h2c.11 0 .22-.09.24-.21l.19-1.32c.3-.13.57-.29.84-.47l1.23.5c.13 0 .26 0 .33-.13l1-1.73a.26.26 0 0 0-.06-.32l-1.07-.82c.02-.17.04-.33.04-.5s-.01-.33-.04-.5l1.06-.82a.26.26 0 0 0 .06-.32l-1-1.73c-.06-.13-.19-.13-.32-.13l-1.23.5c-.27-.18-.54-.35-.85-.47l-.19-1.32A.236.236 0 0 0 18 13zm1 3.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5c-.84 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5m-1-5.42V3H2v18h6v-3.5h2.03c.23-3.3 2.74-5.96 5.97-6.42M6 REDACTED 4h2v2h-2zm-2 REDACTED 7V5h2v2z'
                            ></path>
                          </svg>
                        </span>
                        Department Size
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Badge
                          badgeContent={
                            departmentSizes.length > 0 ? (
                              <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                            ) : null
                          }
                        />
                        <Tooltip title='Choose the size of the department you want to target' placement='right'>
                          <InfoOutlinedIcon
                            sx={{
                              fontSize: '1.2rem',
                              color: 'text.secondary',
                              ml: 'auto',
                              mr: 1
                            }}
                          />
                        </Tooltip>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <ListItem>
                        <FormControl fullWidth>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Autocomplete
                              value={selectedDepartment}
                              onChange={(event, newValue) => setSelectedDepartment(newValue)}
                              options={options.departments}
                              renderInput={params => <TextField {...params} label='Select Department' />}
                              componentsProps={{
                                popper: {
                                  sx: {
                                    '& .MuiAutocomplete-listbox': {
                                      '&::-webkit-scrollbar': {
                                        mt: 10,
                                        width: '8px'
                                      },
                                      '&::-webkit-scrollbar-thumb': {
                                        backgroundColor: theme.palette.primary.main,
                                        borderRadius: '4px'
                                      },
                                      '&::-webkit-scrollbar-thumb:hover': {
                                        backgroundColor: theme.palette.primary.dark
                                      }
                                    },
                                    '& .MuiPaper-root': {
                                      backgroundColor: theme.palette.primary.white,
                                      color: theme.palette.primary.main,
                                      border: `1px solid ${theme.palette.primary.main}`,
                                      '& .MuiAutocomplete-option': {
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        '&:hover, &.Mui-focused': {
                                          backgroundColor: theme.palette.primary.main,
                                          color: theme.palette.primary.white
                                        }
                                      }
                                    }
                                  }
                                }
                              }}
                            />
                            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                              <TextField
                                type='number'
                                label='Size From'
                                value={departmentRange.from || ''}
                                onChange={e =>
                                  setDepartmentRange({ ...departmentRange, from: parseInt(e.target.value) || 0 })
                                }
                                fullWidth
                                InputProps={{
                                  inputProps: {
                                    min: 0,
                                    max: 1000000
                                  }
                                }}
                              />
                              <TextField
                                type='number'
                                label='Size To'
                                value={departmentRange.to || ''}
                                onChange={e =>
                                  setDepartmentRange({ ...departmentRange, to: parseInt(e.target.value) || 0 })
                                }
                                fullWidth
                                InputProps={{
                                  inputProps: {
                                    min: 0,
                                    max: 1000000
                                  }
                                }}
                              />
                              <Button
                                variant='contained'
                                onClick={() => {
                                  if (
                                    selectedDepartment &&
                                    departmentRange.from !== null &&
                                    departmentRange.to !== null &&
                                    departmentRange.from >= 0 &&
                                    departmentRange.to >= departmentRange.from
                                  ) {
                                    setDepartmentSizes([
                                      ...departmentSizes,
                                      {
                                        department: selectedDepartment,
                                        from: departmentRange.from,
                                        to: departmentRange.to
                                      }
                                    ])
                                    setSelectedDepartment(null)
                                    setDepartmentRange({ from: 0, to: 0 })
                                  }
                                }}
                                sx={{
                                  backgroundImage: 'none',
                                  minWidth: '50px',
                                  height: '56px',
                                  backgroundColor: 'white !important',
                                  '&:hover': {
                                    backgroundImage: 'none !important',
                                    backgroundColor: 'white !important'
                                  }
                                }}
                              >
                                <AddIcon style={{ color: theme.palette.primary.main }} />
                              </Button>
                            </Box>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                              {departmentSizes.map((dept, index) => (
                                <Chip
                                  key={index}
                                  label={`${dept.department}: ${dept.from}-${dept.to}`}
                                  onDelete={() => {
                                    const newDepts = [...departmentSizes]
                                    newDepts.splice(index, 1)
                                    setDepartmentSizes(newDepts)
                                  }}
                                  variant='outlined'
                                  sx={{
                                    '&.MuiChip-root': {
                                      bgcolor: 'white !important',

                                      color: theme.palette.primary.main,
                                      '& .MuiChip-deleteIcon': {
                                        color: theme.palette.primary.main,
                                        '&:hover': {
                                          color: theme.palette.grey[500]
                                        }
                                      }
                                    }
                                  }}
                                />
                              ))}
                            </Box>
                          </Box>
                        </FormControl>
                      </ListItem>
                    </AccordionDetails>
                  </Accordion>

                  <Accordion
                    expanded={expanded === 'industriesCategories'}
                    onChange={handleAccordionChange('industriesCategories')}
                    sx={{ bgcolor: 'primary.white' }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        '& .MuiAccordionSummary-content': {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1
                        }
                      }}
                    >
                      <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                        <span>
                          <svg xmlns='https://example.invalid' width='1.2em' height='1.2em' viewBox='0 0 24 24'>
                            <g
                              fill='none'
                              stroke='currentColor'
                              strokeLinecap='round'
                              strokeLinejoin='round'
                              strokeWidth={2}
                            >
                              <path d='M3 21h4L20 8a1.5 1.5 0 0 0-4-4L3 17zM14.5 5.5l4 4'></path>
                              <path d='M12 8L7 3L3 7l5 5M7 8L5.5 9.5M16 12l5 5l-4 4l-5-5m4 1l-1.5 1.5'></path>
                            </g>
                          </svg>
                        </span>
                        Industry Categories
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Badge
                          badgeContent={
                            hasKeywordsData(industriesCategories.industryCategories) ? (
                              <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                            ) : null
                          }
                        />
                        <Tooltip title='Choose the industry categories you want to target' placement='right'>
                          <InfoOutlinedIcon
                            sx={{
                              fontSize: '1.2rem',
                              color: 'text.secondary',
                              ml: 'auto',
                              mr: 1
                            }}
                          />
                        </Tooltip>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <ListItem>
                        <FormControl fullWidth>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography>Match:</Typography>
                              <Button
                                variant={industriesCategories.mode === 'anyOf' ? 'contained' : 'outlined'}
                                onClick={() => setIndustriesCategories({ ...industriesCategories, mode: 'anyOf' })}
                                size='small'
                              >
                                Any
                              </Button>
                              <Button
                                variant={industriesCategories.mode === 'allOf' ? 'contained' : 'outlined'}
                                onClick={() => setIndustriesCategories({ ...industriesCategories, mode: 'allOf' })}
                                size='small'
                              >
                                All
                              </Button>
                            </Box>
                            <Autocomplete
                              multiple
                              options={industryCat}
                              value={industriesCategories.industryCategories}
                              onChange={(event, newValue) => {
                                setIndustriesCategories({
                                  ...industriesCategories,
                                  industryCategories: newValue
                                })
                                if (newValue.length === 0) {
                                  setIndustries({
                                    mode: industries.mode, // Preserve existing mode
                                    industries: []
                                  })
                                }
                              }}
                              renderTags={(value: string[], getTagProps) =>
                                value.length <= 3 ? (
                                  // If 3 or fewer items, show all
                                  value.map((option: string, index: number) => {
                                    const { key, ...tagProps } = getTagProps({ index })
                                    return (
                                      <Chip
                                        key={key}
                                        {...tagProps}
                                        variant='outlined'
                                        label={option}
                                        sx={{
                                          border: `1px solid ${theme.palette.primary.main}`,
                                          color: theme.palette.primary.main,
                                          '& .MuiChip-deleteIcon': {
                                            color: theme.palette.primary.main
                                          }
                                        }}
                                      />
                                    )
                                  })
                                ) : (
                                  // If more than 3 items, show first 3 plus count
                                  <>
                                    {value.slice(0, 3).map((option: string, index: number) => {
                                      const { key, ...tagProps } = getTagProps({ index })
                                      return (
                                        <Chip
                                          key={key}
                                          {...tagProps}
                                          variant='outlined'
                                          label={option}
                                          sx={{
                                            border: `1px solid ${theme.palette.primary.main}`,
                                            color: theme.palette.primary.main,
                                            '& .MuiChip-deleteIcon': {
                                              color: theme.palette.primary.main
                                            }
                                          }}
                                        />
                                      )
                                    })}
                                    <Chip
                                      label={`+${value.length - 3}`}
                                      variant='outlined'
                                      sx={{
                                        border: `1px solid ${theme.palette.primary.main}`,
                                        color: theme.palette.primary.main
                                      }}
                                    />
                                  </>
                                )
                              }
                              componentsProps={{
                                popper: {
                                  sx: {
                                    '& .MuiAutocomplete-listbox': {
                                      '&::-webkit-scrollbar': {
                                        mt: 10,
                                        width: '8px'
                                      },
                                      '&::-webkit-scrollbar-thumb': {
                                        backgroundColor: theme.palette.primary.main,
                                        borderRadius: '4px'
                                      },
                                      '&::-webkit-scrollbar-thumb:hover': {
                                        backgroundColor: theme.palette.primary.dark
                                      }
                                    },
                                    '& .MuiPaper-root': {
                                      backgroundColor: theme.palette.primary.white,
                                      color: theme.palette.primary.main,
                                      border: `1px solid ${theme.palette.primary.main}`,
                                      '& .MuiAutocomplete-option': {
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        '&:hover, &.Mui-focused': {
                                          backgroundColor: theme.palette.primary.main,
                                          color: theme.palette.primary.white
                                        }
                                      }
                                    }
                                  }
                                }
                              }}
                              renderInput={params => <TextField {...params} placeholder='Select industry categories' />}
                            />
                          </Box>
                        </FormControl>
                      </ListItem>

                      <ListItem>
                        <FormControl fullWidth>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography>Match:</Typography>
                              <Button
                                variant={industries.mode === 'anyOf' ? 'contained' : 'outlined'}
                                onClick={() => setIndustries({ ...industries, mode: 'anyOf' })}
                                size='small'
                              >
                                Any
                              </Button>
                              <Button
                                variant={industries.mode === 'allOf' ? 'contained' : 'outlined'}
                                onClick={() => setIndustries({ ...industries, mode: 'allOf' })}
                                size='small'
                              >
                                All
                              </Button>
                            </Box>
                            <Autocomplete
                              multiple
                              options={[
                                'All',
                                ...Array.from(
                                  new Set(
                                    industriesCategories.industryCategories.flatMap(
                                      category => industryMap[category] || []
                                    )
                                  )
                                )
                              ]}
                              renderTags={(value: string[], getTagProps) =>
                                value.length <= 3 ? (
                                  // If 3 or fewer items, show all
                                  value.map((option: string, index: number) => {
                                    const { key, ...tagProps } = getTagProps({ index })
                                    return (
                                      <Chip
                                        key={key}
                                        {...tagProps}
                                        variant='outlined'
                                        label={option}
                                        sx={{
                                          border: `1px solid ${theme.palette.primary.main}`,
                                          color: theme.palette.primary.main,
                                          '& .MuiChip-deleteIcon': {
                                            color: theme.palette.primary.main
                                          }
                                        }}
                                      />
                                    )
                                  })
                                ) : (
                                  // If more than 3 items, show first 3 plus count
                                  <>
                                    {value.slice(0, 3).map((option: string, index: number) => {
                                      const { key, ...tagProps } = getTagProps({ index })
                                      return (
                                        <Chip
                                          key={key}
                                          {...tagProps}
                                          variant='outlined'
                                          label={option}
                                          sx={{
                                            border: `1px solid ${theme.palette.primary.main}`,
                                            color: theme.palette.primary.main,
                                            '& .MuiChip-deleteIcon': {
                                              color: theme.palette.primary.main
                                            }
                                          }}
                                        />
                                      )
                                    })}
                                    <Chip
                                      label={`+${value.length - 3}`}
                                      variant='outlined'
                                      sx={{
                                        border: `1px solid ${theme.palette.primary.main}`,
                                        color: theme.palette.primary.main
                                      }}
                                    />
                                  </>
                                )
                              }
                              componentsProps={{
                                popper: {
                                  sx: {
                                    '& .MuiChip-root': {
                                      bgcolor: 'white !important',
                                      color: theme.palette.primary.main,
                                      '& .MuiChip-deleteIcon': {
                                        color: theme.palette.primary.main,
                                        '&:hover': {
                                          color: theme.palette.grey[500]
                                        }
                                      }
                                    },
                                    '& .MuiAutocomplete-listbox': {
                                      '&::-webkit-scrollbar': {
                                        mt: 10,
                                        width: '8px'
                                      },
                                      '&::-webkit-scrollbar-thumb': {
                                        backgroundColor: theme.palette.primary.main,
                                        borderRadius: '4px'
                                      },
                                      '&::-webkit-scrollbar-thumb:hover': {
                                        backgroundColor: theme.palette.primary.dark
                                      }
                                    },
                                    '& .MuiPaper-root': {
                                      backgroundColor: theme.palette.primary.white,
                                      color: theme.palette.primary.main,
                                      border: `1px solid ${theme.palette.primary.main}`,
                                      '& .MuiAutocomplete-option': {
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        '&:hover, &.Mui-focused': {
                                          backgroundColor: theme.palette.primary.main,
                                          color: theme.palette.primary.white
                                        }
                                      }
                                    }
                                  }
                                }
                              }}
                              value={industries.industries}
                              onChange={(event, newValue) => {
                                if (industriesCategories.industryCategories.length < 1) {
                                  setIndustries({
                                    mode: 'allOf',
                                    industries: []
                                  })
                                }

                                if (newValue.includes('All')) {
                                  // If 'All' is selected, add all industries from selected categories
                                  const allIndustries = industriesCategories.industryCategories.flatMap(
                                    category => industryMap[category] || []
                                  )
                                  setIndustries({
                                    ...industries,
                                    industries: Array.from(new Set(allIndustries))
                                  })
                                } else {
                                  setIndustries({
                                    ...industries,
                                    industries: newValue.filter(v => v !== 'All')
                                  })
                                }
                              }}
                              renderInput={params => (
                                <TextField
                                  {...params}
                                  placeholder={
                                    industriesCategories.industryCategories.length
                                      ? 'Select industries'
                                      : 'Select industry categories first'
                                  }
                                />
                              )}
                              disabled={industriesCategories.industryCategories.length === 0}
                            />
                          </Box>
                        </FormControl>
                      </ListItem>
                      {/*</AccordionDetails>
                      </Accordion>*/}
                    </AccordionDetails>
                  </Accordion>

                  <Accordion
                    expanded={expanded === 'excludeIndustryCategories'}
                    onChange={handleAccordionChange('excludeIndustryCategories')}
                    sx={{ bgcolor: 'primary.white' }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        '& .MuiAccordionSummary-content': {
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1
                        }
                      }}
                    >
                      <Typography sx={{ display: 'flex', alignItems: 'top', gap: 2 }}>
                        <span>
                          <svg xmlns='https://example.invalid' width='1.2em' height='1.2em' viewBox='0 0 1024 1024'>
                            <path
                              fill='currentColor'
                              d='M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448s448-200.6 448-448S759.4 64 512 64m0 820c-205.4 0-372-166.6-372-372c0-89 31.3-170.8 83.5-234.8l523.3 523.3C682.8 852.7 601 884 512 884m288.5-137.2L277.2 223.5C341.2 171.3 423 140 512 140c205.4 0 372 166.6 372 372c0 89-31.3 170.8-83.5 234.8'
                            ></path>
                          </svg>
                        </span>
                        Exclude Industry Categories
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Badge
                          badgeContent={
                            hasExcludeIndustryCategories(excludeIndustryCategories) ? (
                              <FiberManualRecordIcon sx={{ color: theme.palette.success.main, fontSize: '14px' }} />
                            ) : null
                          }
                        />
                        <Tooltip title='Choose the industry categories you want to exclude' placement='right'>
                          <InfoOutlinedIcon
                            sx={{
                              fontSize: '1.2rem',
                              color: 'text.secondary',
                              ml: 'auto',
                              mr: 1
                            }}
                          />
                        </Tooltip>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {/* First section - Industry Categories */}
                        <FormControl fullWidth>
                          <Autocomplete
                            multiple
                            options={industryCat}
                            value={excludeIndustryCategories}
                            onChange={(event, newValue) => {
                              if (newValue.length === 0) {
                                setIndustries({
                                  mode: industries.mode, // Preserve existing mode
                                  industries: []
                                })
                              }
                              setExcludeIndustryCategories(newValue)
                              if (newValue.length === 0) {
                                setExcludeIndustries([])
                              }
                            }}
                            sx={{ bgcolor: 'primary.white' }}
                            renderInput={params => (
                              <TextField {...params} placeholder='Select exclude industry categories' />
                            )}
                            renderTags={(value: string[], getTagProps) =>
                              value.length <= 3 ? (
                                // If 3 or fewer items, show all
                                value.map((option: string, index: number) => {
                                  const { key, ...tagProps } = getTagProps({ index })
                                  return (
                                    <Chip
                                      key={key}
                                      {...tagProps}
                                      variant='outlined'
                                      label={option}
                                      sx={{
                                        border: `1px solid ${theme.palette.primary.main}`,
                                        color: theme.palette.primary.main,
                                        '& .MuiChip-deleteIcon': {
                                          color: theme.palette.primary.main
                                        }
                                      }}
                                    />
                                  )
                                })
                              ) : (
                                // If more than 3 items, show first 3 plus count
                                <>
                                  {value.slice(0, 3).map((option: string, index: number) => {
                                    const { key, ...tagProps } = getTagProps({ index })
                                    return (
                                      <Chip
                                        key={key}
                                        {...tagProps}
                                        variant='outlined'
                                        label={option}
                                        sx={{
                                          border: `1px solid ${theme.palette.primary.main}`,
                                          color: theme.palette.primary.main,
                                          '& .MuiChip-deleteIcon': {
                                            color: theme.palette.primary.main
                                          }
                                        }}
                                      />
                                    )
                                  })}
                                  <Chip
                                    label={`+${value.length - 3}`}
                                    variant='outlined'
                                    sx={{
                                      border: `1px solid ${theme.palette.primary.main}`,
                                      color: theme.palette.primary.main
                                    }}
                                  />
                                </>
                              )
                            }
                            componentsProps={{
                              popper: {
                                sx: {
                                  '& .MuiAutocomplete-listbox': {
                                    '&::-webkit-scrollbar': {
                                      mt: 10,
                                      width: '8px'
                                    },
                                    '&::-webkit-scrollbar-thumb': {
                                      backgroundColor: theme.palette.primary.main,
                                      borderRadius: '4px'
                                    },
                                    '&::-webkit-scrollbar-thumb:hover': {
                                      backgroundColor: theme.palette.primary.dark
                                    }
                                  },
                                  '& .MuiPaper-root': {
                                    backgroundColor: theme.palette.primary.white,
                                    color: theme.palette.primary.main,
                                    border: `1px solid ${theme.palette.primary.main}`,
                                    '& .MuiAutocomplete-option': {
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '8px',
                                      '&:hover, &.Mui-focused': {
                                        backgroundColor: theme.palette.primary.main,
                                        color: theme.palette.primary.white
                                      }
                                    }
                                  }
                                }
                              }
                            }}
                          />
                        </FormControl>

                        <FormControl fullWidth>
                          <Autocomplete
                            multiple
                            options={[
                              'All',
                              ...Array.from(
                                new Set(excludeIndustryCategories.flatMap(category => industryMap[category] || []))
                              )
                            ]}
                            renderTags={(value: string[], getTagProps) =>
                              value.length <= 3 ? (
                                // If 3 or fewer items, show all
                                value.map((option: string, index: number) => {
                                  const { key, ...tagProps } = getTagProps({ index })
                                  return (
                                    <Chip
                                      key={key}
                                      {...tagProps}
                                      variant='outlined'
                                      label={option}
                                      sx={{
                                        border: `1px solid ${theme.palette.primary.main}`,
                                        color: theme.palette.primary.main,
                                        '& .MuiChip-deleteIcon': {
                                          color: theme.palette.primary.main
                                        }
                                      }}
                                    />
                                  )
                                })
                              ) : (
                                // If more than 3 items, show first 3 plus count
                                <>
                                  {value.slice(0, 3).map((option: string, index: number) => {
                                    const { key, ...tagProps } = getTagProps({ index })
                                    return (
                                      <Chip
                                        key={key}
                                        {...tagProps}
                                        variant='outlined'
                                        label={option}
                                        sx={{
                                          border: `1px solid ${theme.palette.primary.main}`,
                                          color: theme.palette.primary.main,
                                          '& .MuiChip-deleteIcon': {
                                            color: theme.palette.primary.main
                                          }
                                        }}
                                      />
                                    )
                                  })}
                                  <Chip
                                    label={`+${value.length - 3}`}
                                    variant='outlined'
                                    sx={{
                                      border: `1px solid ${theme.palette.primary.main}`,
                                      color: theme.palette.primary.main
                                    }}
                                  />
                                </>
                              )
                            }
                            value={excludeIndustries}
                            onChange={(event, newValue) => {
                              if (newValue.includes('All')) {
                                const allIndustries = excludeIndustryCategories.flatMap(
                                  category => industryMap[category] || []
                                )
                                setExcludeIndustries(Array.from(new Set(allIndustries)))
                              } else {
                                setExcludeIndustries(newValue.filter(v => v !== 'All'))
                              }
                              if (excludeIndustryCategories.length === 0) {
                                setExcludeIndustries([])
                              }
                            }}
                            renderInput={params => (
                              <TextField
                                {...params}
                                placeholder={
                                  excludeIndustryCategories.length
                                    ? 'Select exclude industries'
                                    : 'Select exclude industry categories first'
                                }
                              />
                            )}
                            disabled={excludeIndustryCategories.length === 0}
                            componentsProps={{
                              popper: {
                                sx: {
                                  '& .MuiAutocomplete-listbox': {
                                    '&::-webkit-scrollbar': {
                                      mt: 10,
                                      width: '8px'
                                    },
                                    '&::-webkit-scrollbar-thumb': {
                                      backgroundColor: theme.palette.primary.main,
                                      borderRadius: '4px'
                                    },
                                    '&::-webkit-scrollbar-thumb:hover': {
                                      backgroundColor: theme.palette.primary.dark
                                    }
                                  },
                                  '& .MuiPaper-root': {
                                    backgroundColor: theme.palette.primary.white,
                                    color: theme.palette.primary.main,
                                    border: `1px solid ${theme.palette.primary.main}`,
                                    '& .MuiAutocomplete-option': {
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '8px',
                                      '&:hover, &.Mui-focused': {
                                        backgroundColor: theme.palette.primary.main,
                                        color: theme.palette.primary.white
                                      }
                                    }
                                  }
                                }
                              }
                            }}
                          />
                        </FormControl>
                      </Box>
                    </AccordionDetails>
                  </Accordion>
                </div>
              </List>
            </motion.div>
          )}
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
