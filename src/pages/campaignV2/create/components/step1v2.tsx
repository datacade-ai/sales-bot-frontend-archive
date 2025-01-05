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

import { styled, keyframes } from '@mui/system'
import { Step1Validation, validateStep1, ValidationError } from 'src/utils/formValidation'
import UploadCSV from 'src/sharedComponents/UploadCSV'
import { useCsvContext } from 'src/context/csvContext/CsvContext'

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

const Step1 = forwardRef<{ validateForm: () => boolean; updateFields: (data: any) => void }, Step1Props>(
  ({ campaignData, onUpdate, onNext }, ref) => {
    const theme = useTheme()
    const { setCsvData } = useCsvContext()

    const [campaignName, setCampaignName] = useState<string>(campaignData.campaign.name || '')
    const [productService, setProductService] = useState<'product' | 'service'>(
      campaignData.campaignDetails.productService || 'product'
    )
    const [customerDescriptions, setCustomerDescriptions] = useState<string[]>(['N/A'])
    const [personas, setPersonas] = useState<Persona[]>([{ title: 'N/A', jobFunction: ['N/A'], seniority: ['N/A'] }])
    const [employeeRange, setEmployeeRange] = useState<string>('N/A')
    const [revenueRange, setRevenueRange] = useState<[number, number]>([0, 100])
    const [targetCountries, setTargetCountries] = useState<string[]>(['N/A'])
    const [showAdvanced, setShowAdvanced] = useState(false)
    const [currentSection, setCurrentSection] = useState<string>('Target Companies')
    const [targetCompanyProductService, setTargetCompanyProductService] = useState<'product' | 'service'>(
      campaignData.campaignDetails.targetCompanyProductService || 'product'
    )
    const [industries, setIndustries] = useState<string[]>(['N/A'])
    const [keywords, setKeywords] = useState<string[]>(['N/A'])
    const [fundingStages, setFundingStages] = useState<string[]>(['N/A'])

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
    const [minInputValue, setMinInputValue] = useState<string>('N/A')
    const [maxInputValue, setMaxInputValue] = useState<string>('N/A')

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
          if (Array.isArray(data.campaignDetails.personas)) {
            setPersonas(data.campaignDetails.personas)
          }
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
          targetCompanyProductService,
          personas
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
      personas,
      industries,
      keywords,
      targetCountries,
      employeeRangeValues,
      revenueRange,
      fundingStages
    ])

    const handleAddPersona = () => {
      setPersonas([...personas, { title: '', jobFunction: [], seniority: [] }])
    }

    const handleRemovePersona = (index: number) => {
      if (index > 0) {
        setPersonas(personas.filter((_, i) => i !== index))
      }
    }

    const handlePersonaChange = (index: number, field: string, value: any) => {
      const updatedPersonas = [...personas]
      updatedPersonas[index] = {
        ...updatedPersonas[index],
        [field]: value
      }
      setPersonas(updatedPersonas)

      if (showErrors) {
        validateForm()
      }
    }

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

    // Add handler for CSV upload
    const handleCsvUpload = (data: any[]) => {
      setCsvData(data)
    }
    const isEditMode = window.location.pathname.includes('edit')

    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        {/* Add ref to the error message container */}
        <div ref={errorRef}>
          {showErrors && errors.length > 0 && (
            <Alert severity='error' sx={{ mb: 2 }}>
              Please fix the following errors before proceeding:
              <Box component='ul' sx={{ m: 0, pl: 2 }}>
                {errors.map((error, index) => (
                  <li key={index}>- {error.message}</li>
                ))}
              </Box>
            </Alert>
          )}
        </div>

        <Box ref={targetCompaniesRef} sx={{ mb: 5, textAlign: 'center' }}>
          <div
            style={{
              borderBottom: '1px solid #EEEEEE',

              paddingBottom: 20,
              paddingTop: 20,
              textAlign: 'left'
            }}
          >
            <Typography fontSize={18} fontWeight={'500'} color={'primary.black'}>
              Ideal Customer Profile (ICP) Definition
            </Typography>
            <Typography color={'primary.black'}>Define the target customer profile</Typography>
          </div>
          <div
            style={{
              borderBottom: '1px solid #EEEEEE',
              paddingBottom: 15,
              paddingTop: 15,
              textAlign: 'left'
            }}
          >
            <Typography fontSize={18} sx={{ pb: 4 }} fontWeight={'500'} color={'primary.black'}>
              What does the customer do?
            </Typography>
            <RadioGroup
              value={targetCompanyProductService}
              onChange={e => setTargetCompanyProductService(e.target.value as 'product' | 'service')}
            >
              <Grid container spacing={3}>
                {[
                  {
                    label: 'Services',
                    value: 'service',
                    icon: <Layers color={theme.palette.primary.main} />,
                    description: 'Web Development, Agencies'
                  },
                  {
                    label: 'Product',
                    value: 'product',
                    icon: <Layers color={theme.palette.primary.main} />,
                    description: 'Software Companies, FMCGs'
                  }
                ].map(option => (
                  <Grid item xs={6} key={option.value}>
                    <FormControlLabel
                      value={option.value}
                      control={<Radio sx={{ display: 'none' }} />}
                      label={
                        <StyledRadioCard selected={targetCompanyProductService === option.value}>
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'start', width: '100%' }}>
                            <Box
                              sx={{
                                backgroundColor: '#EFE9F5',
                                borderRadius: '50%',
                                width: 40,
                                height: 40,
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                marginRight: 2
                              }}
                            >
                              {option.icon}
                            </Box>
                            <Box sx={{ textAlign: 'left', flexGrow: 1 }}>
                              <Typography
                                variant='subtitle1'
                                color={targetCompanyProductService === option.value ? 'primary.main' : 'primary.black'}
                                sx={{ fontWeight: '500' }}
                              >
                                {option.label}
                              </Typography>
                              <Typography
                                variant='body2'
                                color={targetCompanyProductService === option.value ? 'primary.main' : 'text.secondary'}
                              >
                                {option.description}
                              </Typography>
                            </Box>

                            <Box
                              sx={{
                                position: 'relative',
                                top: -10,
                                right: 0,
                                opacity: targetCompanyProductService === option.value ? 1 : 0,
                                transition: 'opacity 0.3s ease-in-out'
                              }}
                            >
                              <CheckCircle color={theme.palette.primary.main} />
                            </Box>
                          </Box>
                        </StyledRadioCard>
                      }
                      sx={{ margin: 0, width: '100%' }}
                    />
                  </Grid>
                ))}
              </Grid>
              {showErrors && getErrorMessage('targetCompanyProductService') && (
                <FormHelperText error sx={{ mt: 1, ml: 2 }}>
                  {getErrorMessage('targetCompanyProductService')}
                </FormHelperText>
              )}
            </RadioGroup>
          </div>
        </Box>
        <Typography fontSize={18} sx={{ pb: 4 }} fontWeight={'500'} color={'primary.black'}>
          {isEditMode ? `Can't edit CSV in edit mode` : 'Upload CSV'}
        </Typography>
        <UploadCSV onDataUpload={handleCsvUpload} />
      </motion.div>
    )
  }
)

Step1.displayName = 'Step1'

export default Step1
