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
  Collapse
} from '@mui/material'
import { motion, AnimatePresence } from 'framer-motion'
import { TiDelete } from 'react-icons/ti'
import { IoAdd, IoSettingsOutline } from 'react-icons/io5'
import allCountries from 'src/utils/countries' // Ensure this import path is correct

// Options
const customerOptions = ['B2B', 'Technology', 'Enterprise', 'Startups', 'E-commerce']
const jobFunctionOptions = ['Marketing', 'Sales', 'Engineering', 'Human Resources', 'Finance']
const seniorityOptions = ['Entry Level', 'Mid Level', 'Senior', 'Manager', 'Director', 'C-Suite']
const employeeRangeOptions = ['1-10', '11-20', '21-50', '51-100', '100-500', '500+']
const revenueRangeOptions = [
  'Less than $1M',
  '$1M - $10M',
  '$10M - $50M',
  '$50M - $100M',
  '$100M - $500M',
  '$500M - $1B',
  '$1B+'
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
  const [employeeRange, setEmployeeRange] = useState<string[]>(campaignData.searchParameters.employeeRange || [])
  const [revenueRange, setRevenueRange] = useState<string[]>([])
  const [targetCountries, setTargetCountries] = useState<string[]>(campaignData.searchParameters.locations || [])
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [currentSection, setCurrentSection] = useState<string>('Target Companies')

  const targetCompaniesRef = useRef<HTMLDivElement>(null)
  const personasRef = useRef<HTMLDivElement>(null)
  const advancedRef = useRef<HTMLDivElement>(null)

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
    let numEmployeesRange = { minimum: 0, maximum: 0 }
    if (employeeRange.length > 0) {
      const lastRange = employeeRange[employeeRange.length - 1]
      const [min, max] = lastRange.split('-').map(num => parseInt(num.replace(/\D/g, ''), 10))
      numEmployeesRange = { minimum: min, maximum: max === 0 ? Infinity : max }
    }

    onUpdate({
      campaign: {
        name: campaignName
      },
      campaignDetails: {
        productService: productService,
        personas: personas
      },
      searchParameters: {
        keywords: customerDescriptions,
        locations: targetCountries,
        employeeRange: employeeRange,
        numEmployeesRange: numEmployeesRange
      }
    })
  }, [campaignName, productService, customerDescriptions, personas, targetCountries, employeeRange])

  const handleAddPersona = () => {
    setPersonas([...personas, { title: '', jobFunction: [], seniority: [] }])
  }

  const handleRemovePersona = (index: number) => {
    setPersonas(personas.filter((_, i) => i !== index))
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
    <Typography variant='h6' gutterBottom sx={{ color: theme.palette.primary.main, fontWeight: 'bold', mt: 4, mb: 2 }}>
      {children}
    </Typography>
  )

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Box ref={targetCompaniesRef} sx={{ mb: 4 }}>
        <SectionTitle>Campaign Name</SectionTitle>
        <TextField
          fullWidth
          label='Campaign Name'
          value={campaignName}
          onChange={e => setCampaignName(e.target.value)}
          sx={{ mb: 4 }}
        />

        <SectionTitle>Target Companies</SectionTitle>

        <Typography gutterBottom sx={{ mb: 2 }}>
          Which of the following best describes your target companies for this campaign?
        </Typography>
        <RadioGroup value={productService} onChange={(e) => setProductService(e.target.value as 'product' | 'service')}>
          <Grid container spacing={2}>
            {[
              { label: 'Services', value: 'service' },
              { label: 'Product', value: 'product' }
            ].map((option) => (
              <Grid item xs={12} sm={6} key={option.label}>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                  <FormControlLabel
                    value={option.value}
                    control={<Radio sx={{ display: 'none' }} />}
                    sx={{
                      display: 'flex',
                      justifyContent: 'center'
                    }}
                    label={
                      <Box
                        sx={{
                          border: '2px solid',
                          borderColor:
                            productService === option.value
                              ? theme.palette.primary.main
                              : theme.palette.grey[300],
                          borderRadius: 2,
                          p: 3,
                          textAlign: 'center',
                          cursor: 'pointer',
                          bgcolor:
                            productService === option.value ? theme.palette.action.hover : 'background.paper',
                          transition: 'border-color 0.3s, background-color 0.3s',
                          '&:hover': {
                            borderColor: theme.palette.primary.main,
                            bgcolor: theme.palette.action.hover
                          }
                        }}
                      >
                        <Typography variant='h6' sx={{ fontWeight: 'bold' }}>
                          {option.label}
                        </Typography>
                        <Typography variant='body2' color='text.secondary'>
                          {option.label === 'Services' ? 'Web Development, Agencies' : 'Software Companies, FMCG'}
                        </Typography>
                      </Box>
                    }
                    labelPlacement='bottom'
                  />
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </RadioGroup>

        <Typography sx={{ mt: 4, mb: 2 }}>What fields best describe your customers?</Typography>
        <Autocomplete
          multiple
          freeSolo
          options={customerOptions}
          value={customerDescriptions}
          onChange={(_, newValue) => {
            setCustomerDescriptions(newValue)
          }}
          renderTags={(value: string[], getTagProps) =>
            value.map((option: string, index: number) => {
              const tagProps = getTagProps({ index })
              return (
                <Chip
                  key={generateChipId('customer', option, index)}
                  variant='outlined'
                  label={option}
                  onDelete={tagProps.onDelete}
                  sx={{
                    borderColor: theme.palette.primary.main,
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
              placeholder={
                customerDescriptions.length ? '' : 'Enter customer descriptions (e.g., B2B, Technology, Enterprise)'
              }
            />
          )}
        />

        <Typography sx={{ mt: 4, mb: 2 }}>Specify the employee range for target companies.</Typography>
        <Autocomplete
          multiple
          options={employeeRangeOptions}
          value={employeeRange}
          onChange={(_, newValue) => setEmployeeRange(newValue)}
          renderTags={(value: string[], getTagProps) =>
            value.map((option: string, index: number) => {
              const tagProps = getTagProps({ index })
              return (
                <Chip
                  key={generateChipId('employee-range', option, index)}
                  variant='outlined'
                  label={option}
                  onDelete={tagProps.onDelete}
                  sx={{
                    borderColor: theme.palette.primary.main,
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
              placeholder={employeeRange.length ? '' : 'Select Employee Range'}
            />
          )}
          sx={{ mb: 4 }}
        />

        <Typography sx={{ mb: 2 }}>Specify the revenue range for target companies.</Typography>
        <Autocomplete
          multiple
          options={revenueRangeOptions}
          value={revenueRange}
          onChange={(_, newValue) => setRevenueRange(newValue)}
          renderTags={(value: string[], getTagProps) =>
            value.map((option: string, index: number) => {
              const tagProps = getTagProps({ index })
              return (
                <Chip
                  key={generateChipId('revenue-range', option, index)}
                  variant='outlined'
                  label={option}
                  onDelete={tagProps.onDelete}
                  sx={{
                    borderColor: theme.palette.primary.main,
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
            <TextField {...params} variant='outlined' placeholder={revenueRange.length ? '' : 'Select Revenue Range'} />
          )}
          sx={{ mb: 4 }}
        />

        <Typography sx={{ mb: 2 }}>Which geographical locations do you want to target in this campaign?</Typography>
        <Autocomplete
          multiple
          options={allCountries}
          value={targetCountries}
          onChange={(_, newValue) => setTargetCountries(newValue)}
          renderTags={(value: string[], getTagProps) =>
            value.map((option: string, index: number) => {
              const tagProps = getTagProps({ index })
              return (
                <Chip
                  key={generateChipId('target-country', option, index)}
                  variant='outlined'
                  label={option}
                  onDelete={tagProps.onDelete}
                  sx={{
                    borderColor: theme.palette.primary.main,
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
              label='Target Countries'
              placeholder={targetCountries.length ? '' : 'Select target countries'}
              InputLabelProps={{ shrink: true }} // Ensure label stays on top
            />
          )}
        />
      </Box>

      <Box ref={personasRef} sx={{ mb: 4 }}>
        <SectionTitle>Personas</SectionTitle>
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
                  mb: 3,
                  p: 3,
                  border: '1px solid',
                  borderColor: theme.palette.primary.light,
                  borderRadius: 2,
                  bgcolor: theme.palette.background.paper
                }}
              >
                <Box display='flex' justifyContent='space-between' alignItems='center' mb={2}>
                  <Typography variant='subtitle1' sx={{ fontWeight: 'bold' }}>
                    Persona {personaIndex + 1}
                  </Typography>
                  {personaIndex > 0 && (
                    <IconButton onClick={() => handleRemovePersona(personaIndex)} size='medium'>
                      <TiDelete />
                    </IconButton>
                  )}
                </Box>
                <TextField
                  fullWidth
                  label='Title'
                  value={persona.title}
                  onChange={e => handlePersonaChange(personaIndex, 'title', e.target.value)}
                  sx={{ mb: 2 }}
                />
                <Autocomplete
                  multiple
                  freeSolo
                  options={jobFunctionOptions}
                  value={persona.jobFunction}
                  onChange={(_, newValue) => handlePersonaChange(personaIndex, 'jobFunction', newValue)}
                  renderTags={(value: string[], getTagProps) =>
                    value.map((option: string, index: number) => {
                      const tagProps = getTagProps({ index })
                      return (
                        <Chip
                          key={generateChipId(`persona-${personaIndex}-job-function`, option, index)}
                          variant='outlined'
                          label={option}
                          onDelete={tagProps.onDelete}
                          sx={{
                            borderColor: theme.palette.primary.main,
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
                      label='Job Functions'
                      variant='outlined'
                      placeholder={persona.jobFunction.length ? '' : 'Select Job Functions'}
                    />
                  )}
                  sx={{ mb: 2 }}
                />
                <Autocomplete
                  multiple
                  freeSolo
                  options={seniorityOptions}
                  value={persona.seniority}
                  onChange={(_, newValue) => handlePersonaChange(personaIndex, 'seniority', newValue)}
                  renderTags={(value: string[], getTagProps) =>
                    value.map((option: string, index: number) => {
                      const tagProps = getTagProps({ index })
                      return (
                        <Chip
                          key={generateChipId(`persona-${personaIndex}-seniority`, option, index)}
                          variant='outlined'
                          label={option}
                          onDelete={tagProps.onDelete}
                          sx={{
                            borderColor: theme.palette.primary.main,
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
                      label='Seniority'
                      variant='outlined'
                      placeholder={persona.seniority.length ? '' : 'Select Seniority'}
                    />
                  )}
                />
              </Box>
            </motion.div>
          ))}
        </AnimatePresence>
        <Button variant='contained' startIcon={<IoAdd />} onClick={handleAddPersona} sx={{ mt: 2 }}>
          Add Persona
        </Button>
      </Box>

      <Box ref={advancedRef} sx={{ mb: 4 }}>
        <Button variant='outlined' startIcon={<IoSettingsOutline />} onClick={toggleAdvancedSection} disabled>
          Advanced ICP
        </Button>
        <Chip label='soon' sx={{ marginLeft: '10px' }} />
        <Collapse in={showAdvanced}>
          <Box
            sx={{
              mt: 2,
              p: 3,
              border: '1px solid',
              borderColor: theme.palette.primary.light,
              borderRadius: 2
            }}
          >
            <Typography variant='body1' sx={{ mb: 2, fontWeight: 'bold' }}>
              Advanced Sorcery
            </Typography>
            <Typography variant='body2' sx={{ mb: 2 }}>
              Coming Soon
            </Typography>
            <TextField fullWidth label='Magic Control 1' value='Abra Kadabra' disabled sx={{ mb: 2 }} />
          </Box>
        </Collapse>
      </Box>
    </motion.div>
  )
}

export default Step1
