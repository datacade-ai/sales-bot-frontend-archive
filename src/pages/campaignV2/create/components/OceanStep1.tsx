import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react'
import {
  Typography,
  RadioGroup,
  FormControlLabel,
  Radio,
  Box,
  Autocomplete,
  TextField,
  Chip,
  Button,
  IconButton,
  useTheme,
  Grid,
  Collapse,
  MenuItem,
  FormControl,
  Select,
  Tooltip,
  Alert,
  FormHelperText
} from '@mui/material'
import { Layers, Package, CheckCircle } from 'lucide-react'
import { motion, AnimatePresence, color } from 'framer-motion'
import { TiDelete } from 'react-icons/ti'
import { IoAdd, IoSettingsOutline } from 'react-icons/io5'
import { allCountries } from 'src/utils/countries' // Ensure this import path is correct
import Slider from '@mui/material/Slider'

import { styled, keyframes } from '@mui/system'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import AddIcon from '@mui/icons-material/Add'
import { SelectChangeEvent } from '@mui/material/Select'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import { Step1Validation, validateStep1, ValidationError } from 'src/utils/formValidation'
import FullForm from './oceanStep1/components/FullForm'

// Options
const customerOptions = ['B2B', 'Technology', 'Enterprise', 'Startups', 'E-commerce']
const jobFunctionOptions = ['Marketing', 'Sales', 'Engineering', 'Human Resources', 'Finance']
const seniorityOptions = ['Entry Level', 'Mid Level', 'Senior', 'Manager', 'Director', 'C-Suite']
// const employeeRangeOptions = ['1', '10', '20', '50', '100', '500', '1000', '5000', '10000', '50000', '100000+']
const employeeRangeOptions = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1001-5000', '5001-10000', '10001+']
const revenueRangeOptions = ['0', '1M', '10M', '50M', '100M', '500M', '1B', '5B', '10B', '50B', '100B+']
export const fundingStageOptions = [
  'Pre-Seed',
  'Seed',
  'Series A',
  'Series B',
  'Series C',
  'Series D+',
  'IPO',
  'Public',
  'Bootstrapped',
  'Private Equity'
]

interface Persona {
  title: string
  jobFunction: string[]
  seniority: string[]
}

interface Step1Props {
  campaignData: any
  onUpdate: (data: Partial<any>) => void
  onNext?: () => void
  moveToNext?: (value: boolean) => void
}

// Define the props interface for StyledRadioCard
interface StyledRadioCardProps {
  selected: boolean
}

// Gradient animation
const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; }
 50% { background-position: 100% 50%; }
 100% { background-position: 0% 50%; }
`

const StyledRadioCard = styled(Box)<StyledRadioCardProps>(({ theme, selected }) => ({
  background: selected ? '#F4EFF9' : theme.palette.background.white,
  // width: '200%', // Ensure the card takes full width
  width: '100%', // Default width for mobile
  [theme.breakpoints.up('sm')]: {
    width: '100%' // Full width for small screens and up
  },
  [theme.breakpoints.up('md')]: {
    width: '170%' // Full width for medium screens and up
  },
  [theme.breakpoints.between('lg', 'xl')]: {
    width: '160%' // Adjusted width for large screens
  },
  [theme.breakpoints.up('lg')]: {
    width: '150%' // Double width for large screens and up
  },
  [theme.breakpoints.up('xl')]: {
    width: '220%' // Double width for large screens and up
  },
  border: '2px solid',
  borderColor: selected ? theme.palette.primary.main : theme.palette.grey[300],
  padding: '10px 16px', // Adjust padding to match the image
  cursor: 'pointer',
  transition: 'border-color 0.3s, background-color 0.3s',
  '&:hover': {
    borderColor: theme.palette.primary.main,
    backgroundColor: theme.palette.action.hover
  },
  borderRadius: '10px',
  color: theme.palette.text.primary,
  display: 'flex', // Use flexbox for layout
  alignItems: 'center', // Vertically center the content
  justifyContent: 'flex-start' // Align content to the left
}))

const OceanStep1 = forwardRef<{ validateForm: () => boolean; updateFields: (data: any) => void }, Step1Props>(
  ({ campaignData, onUpdate, moveToNext }, ref) => {
    const theme = useTheme()

    const [campaignName, setCampaignName] = useState<string>(campaignData.campaign.name || '')
    const [productService, setProductService] = useState<'product' | 'service'>(
      campaignData.campaignDetails.productService || 'product'
    )
    const [customerDescriptions, setCustomerDescriptions] = useState<string[]>(
      campaignData.searchParameters.keywords || []
    )
    // const [personas, setPersonas] = useState<Persona[]>(
    //   campaignData.campaignDetails.personas.length > 0
    //     ? campaignData.campaignDetails.personas
    //     : [{ title: '', jobFunction: [], seniority: [] }]
    // )
    const [employeeRange, setEmployeeRange] = useState<string>(campaignData.searchParameters.employeeRange || '1-10')
    const [revenueRange, setRevenueRange] = useState<[number, number]>(
      campaignData.searchParameters.revenueRange || [10, 50]
    )
    const [targetCountries, setTargetCountries] = useState<string[]>(campaignData.searchParameters.locations || [])
    const [showAdvanced, setShowAdvanced] = useState(false)
    const [currentSection, setCurrentSection] = useState<string>('Target Companies')
    const [targetCompanyProductService, setTargetCompanyProductService] = useState<'product' | 'service'>(
      campaignData.campaignDetails.targetCompanyProductService || 'product'
    )
    const [industries, setIndustries] = useState<string[]>(campaignData.searchParameters.industries || [])
    const [keywords, setKeywords] = useState<string[]>(campaignData.searchParameters.keywords || [])
    const [fundingStages, setFundingStages] = useState<string[]>(campaignData.searchParameters.fundingStages || [])

    const targetCompaniesRef = useRef<HTMLDivElement>(null)
    const personasRef = useRef<HTMLDivElement>(null)
    const advancedRef = useRef<HTMLDivElement>(null)

    const [employeeRangeValues, setEmployeeRangeValues] = useState<number[]>([
      campaignData.searchParameters?.numEmployeesRange?.minimum || 1,
      campaignData.searchParameters?.numEmployeesRange?.maximum || 5000
    ])

    const [errors, setErrors] = useState<ValidationError[]>([])
    const [showErrors, setShowErrors] = useState(false)

    // Add ref for the error message
    const errorRef = useRef<HTMLDivElement>(null)

    // Add new state for input values
    const [minInputValue, setMinInputValue] = useState<string>(employeeRangeValues[0].toString())
    const [maxInputValue, setMaxInputValue] = useState<string>(employeeRangeValues[1].toString())

    // Add new handlers
    const handleMinInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value
      setMinInputValue(value)
    }

    const handleMaxInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value
      setMaxInputValue(value)
    }

    const handleInputBlur = () => {
      const min = Math.max(1, Math.min(parseInt(minInputValue) || 1, 5000))
      const max = Math.max(min, Math.min(parseInt(maxInputValue) || 5000, 5000))

      setMinInputValue(min.toString())
      setMaxInputValue(max.toString())
      setEmployeeRangeValues([min, max])

      onUpdate({
        searchParameters: {
          ...campaignData.searchParameters,
          numEmployeesRange: {
            minimum: min,
            maximum: max
          }
        }
      })
    }

    useEffect(() => {
      const handleScroll = () => {
        const scrollPosition = window.scrollY
        if (advancedRef.current && scrollPosition >= advancedRef.current.offsetTop - 100) {
          setCurrentSection('Advanced')
        } else if (personasRef.current && scrollPosition >= personasRef.current.offsetTop - 100) {
          setCurrentSection('Personas')
        } else {
          setCurrentSection('Target Companies')
        }
      }

      window.addEventListener('scroll', handleScroll)
      return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    const validateForm = (): boolean => {
      const validationData: Step1Validation = {
        // personas: personas.map(p => ({
        //   title: p.title,
        //   jobFunction: p.jobFunction,
        //   seniority: p.seniority
        // })),
        targetCompanyProductService,
        employeeRange: {
          min: employeeRangeValues[0],
          max: employeeRangeValues[1]
        },
        targetCountries,
        industries,
        keywords,
        revenueRange: {
          min: revenueRange[0],
          max: revenueRange[1]
        },
        fundingStages,
        productService,
        customerDescriptions
      }

      const validationErrors = validateStep1(validationData)
      setErrors(validationErrors)
      setShowErrors(validationErrors.length > 0)

      console.log('Validation Data:', validationData)
      console.log('Validation Errors:', validationErrors)

      // If there are errors, scroll to top
      if (validationErrors.length > 0) {
        errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        // Alternative approach using window.scrollTo
        // window.scrollTo({ top: 0, behavior: 'smooth' })
      }

      return validationErrors.length === 0
    }

    useImperativeHandle(ref, () => ({
      validateForm: () => {
        // Create validation data object from current state
        const validationData: Step1Validation = {
          // personas: personas.map(p => ({
          //   title: p.title || '',
          //   jobFunction: p.jobFunction || [],
          //   seniority: p.seniority || []
          // })),
          targetCompanyProductService,
          employeeRange: {
            min: employeeRangeValues[0],
            max: employeeRangeValues[1]
          },
          targetCountries,
          industries,
          keywords,
          revenueRange: {
            min: revenueRange[0],
            max: revenueRange[1]
          },
          fundingStages,
          productService,
          customerDescriptions: []
        }

        const validationErrors = validateStep1(validationData)
        setErrors(validationErrors)
        setShowErrors(true) // Always show validation state

        // Debug logging
        console.log('Step1 Validation Data:', validationData)
        console.log('Step1 Validation Errors:', validationErrors)

        return validationErrors.length > 0 // Return true if there are errors
      },
      updateFields: (data: any) => {
        if (!data) return

        // Update all fields from draft
        if (data.campaignDetails) {
          if (data.campaignDetails.productService) {
            setProductService(data.campaignDetails.productService)
          }
          if (data.campaignDetails.targetCompanyProductService) {
            setTargetCompanyProductService(data.campaignDetails.targetCompanyProductService)
          }
          // if (Array.isArray(data.campaignDetails.personas)) {
          //   setPersonas(data.campaignDetails.personas)
          // }
        }

        if (data.searchParameters) {
          if (Array.isArray(data.searchParameters.industries)) {
            setIndustries(data.searchParameters.industries)
          }
          if (Array.isArray(data.searchParameters.keywords)) {
            setKeywords(data.searchParameters.keywords)
          }
          if (Array.isArray(data.searchParameters.locations)) {
            setTargetCountries(data.searchParameters.locations)
          }
          if (data.searchParameters.numEmployeesRange) {
            setEmployeeRangeValues([
              data.searchParameters.numEmployeesRange.minimum || 1,
              data.searchParameters.numEmployeesRange.maximum || 5000
            ])
          }
          if (data.searchParameters.revenueRange) {
            setRevenueRange([
              data.searchParameters.revenueRange.min || 0,
              data.searchParameters.revenueRange.max || 100
            ])
          }
          if (Array.isArray(data.searchParameters.fundingStages)) {
            setFundingStages(data.searchParameters.fundingStages)
          }
        }

        // Delay validation to ensure state updates are complete
        setTimeout(() => {
          validateForm()
        }, 100)
      }
    }))

    useEffect(() => {
      if (showErrors) {
        validateForm()
      }

      onUpdate({
        campaign: {
          name: campaignName
        },
        campaignDetails: {
          productService,
          targetCompanyProductService
        },
        searchParameters: {
          industries,
          keywords,
          locations: targetCountries,
          numEmployeesRange: {
            minimum: employeeRangeValues[0],
            maximum: employeeRangeValues[1]
          },
          revenueRange: {
            min: revenueRange[0],
            max: revenueRange[1]
          },
          fundingStages
        }
      })
    }, [
      campaignName,
      productService,
      targetCompanyProductService,
      // personas,
      industries,
      keywords,
      targetCountries,
      employeeRangeValues,
      revenueRange,
      fundingStages
    ])

    // const handleAddPersona = () => {
    //   setPersonas([...personas, { title: '', jobFunction: [], seniority: [] }])
    // }

    // const handleRemovePersona = (index: number) => {
    //   if (index > 0) {
    //     setPersonas(personas.filter((_, i) => i !== index))
    //   }
    // }

    // const handlePersonaChange = (index: number, field: string, value: any) => {
    //   const updatedPersonas = [...personas]
    //   updatedPersonas[index] = {
    //     ...updatedPersonas[index],
    //     [field]: value
    //   }
    //   setPersonas(updatedPersonas)

    //   if (showErrors) {
    //     validateForm()
    //   }
    // }

    const toggleAdvancedSection = () => {
      setShowAdvanced(!showAdvanced)
    }

    const generateChipId = (section: string, value: string, index: number) =>
      `${section}-${value.replace(/\s+/g, '-').toLowerCase()}-${index}`

    const SectionTitle = ({ children }: { children: React.ReactNode }) => (
      <Typography
        variant='h6'
        gutterBottom
        sx={{ color: theme.palette.primary.main, fontWeight: 'bold', mt: 0, mb: 2 }}
      >
        {children}
      </Typography>
    )

    const filterOptions = (options: string[], minValue: string) => {
      const minValueNum = parseInt(minValue.replace(/\D/g, ''), 10)
      return options.filter(option => {
        const optionNum = parseInt(option.replace(/\D/g, ''), 10)
        return optionNum >= minValueNum
      })
    }

    const renderRangeDropdown = (
      label: string,
      value: string,
      setValue: (value: string) => void,
      options: string[]
    ) => (
      <TextField
        select
        fullWidth
        value={value}
        onChange={e => setValue(e.target.value)}
        SelectProps={{
          renderValue: selected => (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, height: '100%' }}>
              {selected ? (
                <Chip
                  key={selected as string}
                  label={selected as string}
                  onDelete={() => setValue('')}
                  onMouseDown={event => {
                    event.stopPropagation()
                  }}
                  sx={{
                    border: `1px solid ${theme.palette.primary.main} !important`,
                    color: theme.palette.primary.main,
                    '& .MuiChip-deleteIcon': {
                      color: theme.palette.primary.main
                    }
                  }}
                />
              ) : (
                <em>Select {label}</em>
              )}
            </Box>
          )
        }}
      >
        {options.map(option => (
          <MenuItem key={option} value={option}>
            {option}
          </MenuItem>
        ))}
      </TextField>
    )

    const handleEmployeeRangeChange = (event: Event, newValue: number | number[]) => {
      const rangeValues = newValue as number[]
      setEmployeeRangeValues(rangeValues)
      setMinInputValue(rangeValues[0].toString())
      setMaxInputValue(rangeValues[1].toString())

      onUpdate({
        searchParameters: {
          ...campaignData.searchParameters,
          numEmployeesRange: {
            minimum: rangeValues[0],
            maximum: rangeValues[1]
          }
        }
      })
    }

    const handleRevenueChange = (event: Event, newValue: number | number[]) => {
      setRevenueRange(newValue as [number, number])
    }

    const handleIndustryChange = (event: React.SyntheticEvent, newValue: string[]) => {
      setIndustries(newValue)
    }

    const handleKeywordChange = (event: React.SyntheticEvent, newValue: string[]) => {
      setKeywords(newValue)
    }

    const getErrorMessage = (fieldName: string): string | undefined => {
      if (fieldName.includes('.')) {
        const [parent, index, child] = fieldName.split('.')
        return errors.find(error => error.field === `${parent}[${index}].${child}`)?.message
      }
      return errors.find(error => error.field === fieldName)?.message
    }

    const getErrorStyling = (fieldName: string) => ({
      '& .MuiOutlinedInput-root': {
        borderColor: getErrorMessage(fieldName) ? theme.palette.error.main : undefined
      },
      '& .MuiFormHelperText-root': {
        color: theme.palette.error.main
      }
    })

    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <FullForm campaignData={campaignData} onUpdate={onUpdate} moveToNext={moveToNext} />
      </motion.div>
    )
  }
)

OceanStep1.displayName = 'OceanStep1'

export default OceanStep1
