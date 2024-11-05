import React, { useState, useEffect, useRef } from 'react'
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
  Tooltip
} from '@mui/material'
import { Layers, Package, CheckCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { TiDelete } from 'react-icons/ti'
import { IoAdd, IoSettingsOutline } from 'react-icons/io5'
import allCountries from 'src/utils/countries' // Ensure this import path is correct
import Slider from '@mui/material/Slider'

import { styled, keyframes } from '@mui/system'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import AddIcon from '@mui/icons-material/Add'
import { SelectChangeEvent } from '@mui/material/Select'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'

// Options
const customerOptions = ['B2B', 'Technology', 'Enterprise', 'Startups', 'E-commerce']
const jobFunctionOptions = ['Marketing', 'Sales', 'Engineering', 'Human Resources', 'Finance']
const seniorityOptions = ['Entry Level', 'Mid Level', 'Senior', 'Manager', 'Director', 'C-Suite']
// const employeeRangeOptions = ['1', '10', '20', '50', '100', '500', '1000', '5000', '10000', '50000', '100000+']
const employeeRangeOptions = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1001-5000', '5001-10000', '10001+']
const revenueRangeOptions = ['0', '1M', '10M', '50M', '100M', '500M', '1B', '5B', '10B', '50B', '100B+']
const fundingStageOptions = [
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

const Step1: React.FC<Step1Props> = ({ campaignData, onUpdate }) => {
  const theme = useTheme()

  const [campaignName, setCampaignName] = useState<string>(campaignData.campaign.name || '')
  const [productService, setProductService] = useState<'product' | 'service'>(
    campaignData.campaignDetails.productService || 'product'
  )
  const [customerDescriptions, setCustomerDescriptions] = useState<string[]>(
    campaignData.searchParameters.keywords || []
  )
  const [personas, setPersonas] = useState<Persona[]>(
    campaignData.campaignDetails.personas.length > 0
      ? campaignData.campaignDetails.personas
      : [{ title: '', jobFunction: [], seniority: [] }]
  )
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

  const [employeeRangeValues, setEmployeeRangeValues] = useState<[number, number]>([1, 1000])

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

  useEffect(() => {
    onUpdate({
      campaign: {
        name: campaignName
      },
      campaignDetails: {
        productService: productService,
        personas: personas,
        targetCompanyProductService: targetCompanyProductService
      },
      searchParameters: {
        industries: industries,
        keywords: [...industries, ...keywords], // Combine industries and keywords
        locations: targetCountries,
        employeeRange: employeeRange,
        revenueRange: revenueRange,
        fundingStages: fundingStages
      }
    })
  }, [
    campaignName,
    productService,
    personas,
    targetCompanyProductService,
    industries,
    keywords,
    targetCountries,
    employeeRange,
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

  const handlePersonaChange = (index: number, field: keyof Persona, value: string | string[]) => {
    const newPersonas = [...personas]
    newPersonas[index] = { ...newPersonas[index], [field]: value }
    setPersonas(newPersonas)
  }

  const toggleAdvancedSection = () => {
    setShowAdvanced(!showAdvanced)
  }

  const generateChipId = (section: string, value: string, index: number) =>
    `${section}-${value.replace(/\s+/g, '-').toLowerCase()}-${index}`

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    // <Typography variant='h6' gutterBottom sx={{ color: theme.palette.primary.main, fontWeight: 'bold', mt: 0, mb: 2 }}>
    <Typography variant='h6' gutterBottom sx={{ color: theme.palette.primary.main, fontWeight: 'bold', mt: 0, mb: 2 }}>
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

  const renderRangeDropdown = (label: string, value: string, setValue: (value: string) => void, options: string[]) => (
    <TextField
      select
      fullWidth
      // label={label}
      // label={label}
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
                  border: `1px solid ${theme.palette.primary.main}`,
                  backgroundColor: '#F4EFF9',
                  color: theme.palette.primary.black,
                  '& .MuiChip-deleteIcon': {
                    color: theme.palette.primary.main
                    // border: `1px solid ${theme.palette.primary.main}`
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
    const values = newValue as [number, number]
    setEmployeeRangeValues(values)

    // Convert the range values to the format expected by the API
    const rangeString = `${values[0]}-${values[1]}`
    setEmployeeRange(rangeString)
    onUpdate({
      searchParameters: {
        ...campaignData.searchParameters,
        employeeRange: rangeString,
        numEmployeesRange: {
          minimum: values[0],
          maximum: values[1]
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

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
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
                              // fontSize={16}
                              color={targetCompanyProductService === option.value ? 'primary.main' : 'primary.black'}
                              sx={{ fontWeight: '500' }}
                            >
                              {option.label}
                            </Typography>
                            <Typography
                              variant='body2'
                              // fontSize={14}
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
          </RadioGroup>
        </div>
        <div style={{ borderBottom: '1px solid #EEEEEE', paddingTop: 15, paddingBottom: 15, textAlign: 'left' }}>
          <Grid container spacing={3}>
            <Grid item xs={6}>
              <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mb: 4 }}>
                Specify the target company size
              </Typography>
              <Box sx={{ width: '100%', display: 'flex', alignItems: 'center' }}>
                <Box
                  sx={{
                    width: 60,
                    height: 40,
                    border: '1px solid',
                    borderColor: '#EEEEEE',
                    borderRadius: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mr: 2,
                    color: theme.palette.primary.black,
                    fontSize: 14,
                    fontWeight: 400
                  }}
                >
                  {employeeRangeValues[0]}
                </Box>
                <Slider
                  value={employeeRangeValues}
                  onChange={handleEmployeeRangeChange}
                  valueLabelDisplay='auto'
                  min={1}
                  max={10000}
                  sx={{
                    flex: 1,
                    mx: 2,
                    '& .MuiSlider-rail': { backgroundColor: theme.palette.primary.main, opacity: 0.3 },
                    '& .MuiSlider-track': { backgroundColor: theme.palette.primary.main },
                    '& .MuiSlider-thumb': {
                      backgroundColor: theme.palette.primary.main,
                      border: '2px solid white',
                      '&:hover, &.Mui-focusVisible': {
                        boxShadow: `0px 0px 0px 8px ${theme.palette.primary.main}33`
                      }
                    }
                  }}
                />
                <Box
                  sx={{
                    width: 60,
                    height: 40,
                    border: '1px solid',
                    borderColor: '#EEEEEE',
                    borderRadius: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    ml: 2,
                    color: theme.palette.primary.black,
                    fontSize: 14,
                    fontWeight: 400
                  }}
                >
                  {employeeRangeValues[1]}
                </Box>
              </Box>
            </Grid>
            <Grid item xs={6}>
              <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mb: 2 }}>
                Where is the customer based geographically?
              </Typography>
              <Autocomplete
                multiple
                options={allCountries}
                value={targetCountries}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    height: '56px', // Match height with other inputs
                    borderColor: theme.palette.primary.main,
                    borderWidth: '1px'
                  }
                }}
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
                          '&:hover, &.Mui-focused': {
                            backgroundColor: theme.palette.primary.main,
                            color: theme.palette.primary.white
                          }
                        }
                      }
                    }
                  }
                }}
                onChange={(_, newValue) => setTargetCountries(newValue as string[])}
                renderTags={(value: string[], getTagProps) =>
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
                }
                renderInput={params => (
                  <TextField
                    {...params}
                    variant='outlined'
                    // label='Target Countries'
                    // label='Target Countries'
                    placeholder={targetCountries.length ? '' : 'Select target countries'}
                    InputLabelProps={{ shrink: true }}
                  />
                )}
              />
            </Grid>
          </Grid>
        </div>

        <div
          style={{
            borderBottom: '1px solid #EEEEEE',

            // paddingTop: 15,
            textAlign: 'left'
          }}
        ></div>
        <div style={{ borderBottom: '1px solid #EEEEEE', padding: '15px 0', textAlign: 'left' }}>
          <Grid container spacing={3}>
            <Grid item xs={6}>
              <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mb: 2 }}>
                Which Industry does your customer fall into?
              </Typography>
              <Autocomplete
                multiple
                id='industries-autocomplete'
                sx={{
                  '& .MuiOutlinedInput-root': {
                    height: '56px', // Match height with other inputs
                    borderColor: theme.palette.primary.main,
                    borderWidth: '1px'
                  }
                }}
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
                          '&:hover, &.Mui-focused': {
                            backgroundColor: theme.palette.primary.main,
                            color: theme.palette.primary.white
                          }
                        }
                      }
                    }
                  }
                }}
                freeSolo
                options={[]}
                value={industries}
                onChange={handleIndustryChange}
                renderTags={(value: string[], getTagProps) =>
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
                }
                renderInput={params => (
                  <TextField {...params} variant='outlined' placeholder='Type and press enter to add industries' />
                )}
              />
            </Grid>
            <Grid item xs={6}>
              <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mb: 2 }}>
                Keywords that help define the Industry
              </Typography>
              <Autocomplete
                multiple
                id='keywords-autocomplete'
                sx={{
                  '& .MuiOutlinedInput-root': {
                    minHeight: '56px', // Changed from fixed height to minHeight
                    height: 'auto', // Allow height to grow
                    borderColor: theme.palette.primary.main,
                    borderWidth: '1px',
                    padding: '4px 8px' // Add some padding for chips
                  },
                  '& .MuiAutocomplete-tag': {
                    margin: '2px', // Add margin between chips
                    maxWidth: 'calc(100% - 4px)' // Prevent chips from overflowing
                  },
                  '& .MuiAutocomplete-input': {
                    padding: '4px !important' // Adjust input padding
                  }
                }}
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
                          '&:hover, &.Mui-focused': {
                            backgroundColor: theme.palette.primary.main,
                            color: theme.palette.primary.white
                          }
                        }
                      }
                    }
                  }
                }}
                freeSolo
                options={[]}
                value={keywords}
                onChange={handleKeywordChange}
                renderTags={(value: string[], getTagProps) =>
                  value.map((option: string, index: number) => {
                    const { key, ...tagProps } = getTagProps({ index })
                    return (
                      <Chip
                        key={key}
                        {...tagProps}
                        variant='outlined'
                        label={option}
                        sx={{
                          maxWidth: '100%', // Ensure chips don't overflow
                          border: `1px solid ${theme.palette.primary.main}`,
                          color: theme.palette.primary.main,
                          '& .MuiChip-label': {
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          },
                          '& .MuiChip-deleteIcon': {
                            color: theme.palette.primary.main
                          }
                        }}
                      />
                    )
                  })
                }
                renderInput={params => (
                  <TextField {...params} variant='outlined' placeholder='Type and press enter to add keywords' />
                )}
              />
            </Grid>
          </Grid>
        </div>

        <div style={{ borderBottom: '1px solid #EEEEEE', padding: '15px 0', textAlign: 'left' }}>
          <Grid container spacing={3}>
            <Grid item xs={6}>
              <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mb: 2 }}>
                Estimated Revenue of the Company? (USD)
              </Typography>
              <Box sx={{ width: '100%', display: 'flex', alignItems: 'center' }}>
                <Box
                  sx={{
                    width: 60,
                    height: 40,
                    border: '1px solid',
                    borderColor: '#EEEEEE',
                    borderRadius: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mr: 2,
                    color: theme.palette.primary.black,
                    fontSize: 14,
                    fontWeight: 400
                  }}
                >
                  {revenueRange[0]}M
                </Box>
                <Slider
                  value={revenueRange}
                  onChange={handleRevenueChange}
                  valueLabelDisplay='auto'
                  min={0}
                  max={100}
                  sx={{
                    flex: 1,
                    mx: 2,
                    '& .MuiSlider-rail': { backgroundColor: theme.palette.primary.main, opacity: 0.3 },
                    '& .MuiSlider-track': { backgroundColor: theme.palette.primary.main },
                    '& .MuiSlider-thumb': {
                      backgroundColor: theme.palette.primary.main,
                      border: '2px solid white',
                      '&:hover, &.Mui-focusVisible': {
                        boxShadow: `0px 0px 0px 8px ${theme.palette.primary.main}33`
                      }
                    }
                  }}
                />
                <Box
                  sx={{
                    width: 60,
                    height: 40,
                    border: '1px solid',
                    borderColor: '#EEEEEE',
                    borderRadius: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    ml: 2,
                    color: theme.palette.primary.black,
                    fontSize: 14,
                    fontWeight: 400
                  }}
                >
                  {revenueRange[1]}M
                </Box>
              </Box>
            </Grid>
            <Grid item xs={6}>
              <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mb: 2 }}>
                Funding Stage of the company?
              </Typography>
              <Autocomplete
                multiple
                options={fundingStageOptions}
                value={fundingStages}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderColor: theme.palette.primary.main,
                    borderWidth: '1px'
                  }
                }}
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
                          '&:hover, &.Mui-focused': {
                            backgroundColor: theme.palette.primary.main,
                            color: theme.palette.primary.white
                          }
                        }
                      }
                    }
                  }
                }}
                onChange={(_, newValue) => setFundingStages(newValue)}
                renderTags={(value: string[], getTagProps) =>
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
                }
                renderInput={params => (
                  <TextField
                    {...params}
                    variant='outlined'
                    placeholder={fundingStages.length ? '' : 'Select funding stages'}
                  />
                )}
              />
            </Grid>
          </Grid>
        </div>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <Typography fontSize={18} fontWeight={'500'} color={'primary.black'}>
          Customer Personas
        </Typography>
        <Tooltip
          title='Define the key decision-makers and influencers you want to target. Each persona represents a distinct role in the buying process with their specific job functions and seniority levels.'
          placement='right'
          arrow
        >
          <InfoOutlinedIcon
            sx={{
              color: theme.palette.primary.main,
              cursor: 'pointer',
              fontSize: 20
            }}
          />
        </Tooltip>
      </Box>

      <Box
        ref={personasRef}
        sx={{
          // mb: 5,
          py: 5,
          px: 5,
          borderRadius: 2,
          width: '100%',
          mx: 'auto',
          border: `1px solid #EAECF0`,
          bgcolor: theme.palette.primary.white
        }}
      >
        <AnimatePresence>
          {personas.map((persona, personaIndex) => (
            <motion.div
              key={`persona-${personaIndex}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Box
                sx={{
                  // mb: 3,

                  p: 3,
                  // border: '1px solid',
                  // borderColor: theme.palette.secondary.light,
                  borderRadius: 2,
                  bgcolor: theme.palette.primary.white
                }}
                width='100%'
              >
                {/* <Box display='flex' justifyContent='space-between' alignItems='center' mb={2}> */}
                <Grid container spacing={4}>
                  <Grid item xs={2} display={'none'}>
                    <Box width='100%'>
                      {/* <Typography variant='subtitle1' sx={{ fontWeight: 'bold' }}>
                    Persona {personaIndex + 1}
                    </Typography> */}

                      {/* <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mb: 2 }}>
                        Name the Persona
                      </Typography> */}
                      {personaIndex > 0 && (
                        <Box width='100%' display='flex' justifyContent='end' alignItems='center' position='relative'>
                          <IconButton
                            onClick={() => handleRemovePersona(personaIndex)}
                            size='medium'
                            color='primary'
                            sx={{
                              position: 'absolute',
                              bottom: 0,
                              right: -5
                            }}
                          >
                            {/* // <IconButton onClick={() => handleRemovePersona(personaIndex)} size='small'> */}
                            <TiDelete />
                          </IconButton>
                        </Box>
                      )}
                    </Box>

                    <TextField
                      fullWidth
                      placeholder='Enter a name'
                      // label='Title'
                      // label='Title'
                      // value={persona.title}
                      value={persona.title}
                      onChange={e => handlePersonaChange(personaIndex, 'title', e.target.value)}
                      sx={{ mb: 2 }}
                    />
                  </Grid>
                  <Grid item xs={2}>
                    <Tooltip title='click and add a persona name' placement='top'>
                      <div style={{ width: '100%' }}>
                        <TextField
                          value={persona.title}
                          onChange={e => handlePersonaChange(personaIndex, 'title', e.target.value)}
                          placeholder='Persona name'
                          variant='outlined'
                          sx={{
                            mb: 2,
                            '& .MuiOutlinedInput-root': {
                              border: 'none',
                              bgcolor: 'transparent',
                              // border: '2px solid #EEEEEE',
                              borderRadius: 1,
                              padding: '8.5px 14px',
                              textAlign: 'center',
                              '&:hover': {
                                // borderColor: theme.palette.primary.main
                              },
                              '&.Mui-focused': {
                                // borderColor: theme.palette.primary.main
                              }
                            },
                            '& .MuiOutlinedInput-input': {
                              border: 'none',
                              textAlign: 'center',
                              fontSize: 15,
                              // fontWeight: '600',
                              color: 'primary.black',
                              padding: '8px 14px',
                              '&::placeholder': {
                                opacity: 0.7,
                                color: 'primary.black'
                              }
                            }
                          }}
                        />
                      </div>
                    </Tooltip>
                  </Grid>
                  <Grid item xs={4}>
                    {/* <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mb: 2 }}>
                      Job Functions
                    </Typography> */}
                    <Autocomplete
                      multiple
                      sx={{
                        mb: 2,
                        '& .MuiOutlinedInput-root': {
                          borderColor: theme.palette.primary.main,
                          borderWidth: '1px'
                        }
                      }}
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
                                '&:hover, &.Mui-focused': {
                                  backgroundColor: theme.palette.primary.main,
                                  color: theme.palette.primary.white
                                }
                              }
                            }
                          }
                        }
                      }}
                      freeSolo
                      options={jobFunctionOptions}
                      value={persona.jobFunction}
                      onChange={(_, newValue) => handlePersonaChange(personaIndex, 'jobFunction', newValue as string[])}
                      renderTags={(value: string[], getTagProps) =>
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
                      }
                      renderInput={params => (
                        <TextField
                          {...params}
                          // label='Job Functions'
                          // label='Job Functions'
                          variant='outlined'
                          placeholder={persona.jobFunction.length ? '' : 'Select Job Functions'}
                        />
                      )}

                      // ListboxProps={{
                      //   sx: { backgroundColor: theme.palette.primary.main, color: theme.palette.primary.white }
                      // }}
                    />
                  </Grid>
                  <Grid item xs={4}>
                    {/* <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mb: 2 }}>
                      Seniority
                    </Typography> */}
                    <Autocomplete
                      multiple
                      freeSolo
                      options={seniorityOptions}
                      value={persona.seniority}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderColor: theme.palette.primary.main,
                          borderWidth: '1px'
                        }
                      }}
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
                                '&:hover, &.Mui-focused': {
                                  backgroundColor: theme.palette.primary.main,
                                  color: theme.palette.primary.white
                                }
                              }
                            }
                          }
                        }
                      }}
                      onChange={(_, newValue) => handlePersonaChange(personaIndex, 'seniority', newValue as string[])}
                      renderTags={(value: string[], getTagProps) =>
                        value.map((option: string, index: number) => {
                          const { key, ...tagProps } = getTagProps({ index })
                          return (
                            <Chip
                              key={key}
                              {...tagProps}
                              variant='outlined'
                              label={option}
                              sx={{
                                borderColor: theme.palette.primary.main,
                                color: theme.palette.primary.main,
                                '& .MuiChip-deleteIcon': {
                                  color: theme.palette.primary.main
                                  // color: theme.palette.primary.black
                                }
                              }}
                            />
                          )
                        })
                      }
                      renderInput={params => (
                        <TextField
                          {...params}
                          // label='Seniority'
                          // label='Seniority'
                          variant='outlined'
                          placeholder={persona.seniority.length ? '' : 'Select Seniority'}
                        />
                      )}
                      // ListboxProps={{
                      //   sx: { backgroundColor: theme.palette.primary.main, color: theme.palette.primary.white }
                      // }}
                    />
                  </Grid>
                  <Grid item xs={2} sx={{ display: 'flex', alignItems: 'center' }}>
                    {personaIndex > 0 && (
                      <IconButton onClick={() => handleRemovePersona(personaIndex)} size='medium' color='primary'>
                        <TiDelete />
                      </IconButton>
                    )}
                  </Grid>
                </Grid>
              </Box>
            </motion.div>
          ))}
        </AnimatePresence>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'end',
            position: 'relative',
            left: 50
            // top: -80
          }}
        >
          <Button
            variant='contained'
            // color='primary.main'
            // startIcon={<IoAdd />}
            onClick={handleAddPersona}
            // sx={{ mt: 0, bgcolor: `${theme.palette.primary.main} !important` }}
            sx={{
              WebkitFontSmoothing: 'antialiased',
              MozOsxFontSmoothing: 'grayscale',
              mr: 20,
              background: 'none',
              bgcolor: theme.palette.primary.main,
              borderRadius: 50,
              fontSize: 15,
              fontWeight: 400,
              color: theme.palette.primary.white,
              py: 2,
              px: 5
            }}
          >
            {/* Add Another Persona */}
            <AddIcon fontSize='medium' />
          </Button>
        </div>
      </Box>
    </motion.div>
  )
}

export default Step1
