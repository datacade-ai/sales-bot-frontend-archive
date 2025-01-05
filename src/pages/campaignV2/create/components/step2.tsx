import React, { useState, forwardRef, useImperativeHandle, useEffect, useRef } from 'react'
import {
  TextField,
  Grid,
  Button,
  IconButton,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Typography,
  Chip,
  useTheme,
  Divider,
  Box,
  TextareaAutosize,
  Tooltip,
  Alert,
  FormHelperText
} from '@mui/material'

import { FaPlus as AddIcon, FaTrash as DeleteIcon } from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import { TiDelete } from 'react-icons/ti'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'

// Define the types for the data structures used in the component
interface Feature {
  feature: string
  painPoint: string
  personas: string[]
}

interface ProofPoint {
  proof: string
  personas: string[]
}

interface Persona {
  title: string
  jobFunction: string[]
  seniority: string[]
}

interface CampaignDetails {
  productServiceName: string
  productServiceDescription: string
  keyFeatures: Feature[]
  proofPoints: ProofPoint[]
  // personas: any[]
  purpose?: string
  productService?: 'product' | 'service'
  approach?: string
  targetCompanyProductService?: 'product' | 'service'
  pricePerYearUSD?: number
  jobTitles?: string[]
  toneId?: number
  personalityId?: number
  languageId?: number
  instructions?: any[]
  leadsPerDay?: number
}

interface CampaignData {
  campaignDetails: CampaignDetails
}

interface Step2Props {
  campaignData: CampaignData
  onUpdate: (data: Partial<CampaignData>) => void
}

// Add forwardRef and necessary imports at the top
import { Step2Validation, validateStep2, ValidationError } from 'src/utils/formValidation'

// Update component definition to use forwardRef
const Step2 = forwardRef<{ validateForm: () => boolean; updateFields: (data: any) => void }, Step2Props>(
  ({ campaignData, onUpdate }, ref) => {
    const theme = useTheme()

    // Add ref for the error message
    const errorRef = useRef<HTMLDivElement>(null)

    // Add validation states
    const [errors, setErrors] = useState<ValidationError[]>([])
    const [showErrors, setShowErrors] = useState(false)

    // Move personaOptions declaration before its usage
    // const personaOptions = campaignData.campaignDetails.personas.map(persona => persona.title)

    // Initialize featurePainPointPairs with all personas selected by default
    const [featurePainPointPairs, setFeaturePainPointPairs] = useState<Feature[]>(
      campaignData.campaignDetails.keyFeatures.length > 0
        ? campaignData.campaignDetails.keyFeatures.map((feature, index) => ({
            feature: feature.feature,
            painPoint: feature.painPoint,
            personas: feature.personas.length > 0 ? feature.personas : []
          }))
        : [{ feature: '', painPoint: '', personas: [] }]
    )

    // State hooks for managing form fields
    const [proofPoints, setProofPoints] = useState<ProofPoint[]>(
      campaignData.campaignDetails.proofPoints || [{ proof: '', personas: [] }]
    )

    // Effect hook to update parent component whenever the local state changes
    useEffect(() => {
      onUpdate({
        campaignDetails: {
          ...campaignData.campaignDetails,
          productServiceName: campaignData.campaignDetails.productServiceName,
          productServiceDescription: campaignData.campaignDetails.productServiceDescription,
          keyFeatures: featurePainPointPairs,
          proofPoints: proofPoints
        }
      })
    }, [
      campaignData.campaignDetails.productServiceName,
      campaignData.campaignDetails.productServiceDescription,
      featurePainPointPairs,
      proofPoints
    ])

    // Handler to add a new field
    const handleAddField = <T,>(setter: React.Dispatch<React.SetStateAction<T[]>>, state: T[]) => {
      setter([...state, { feature: '', personas: [] } as unknown as T])
    }

    // Handler to remove a specific field by index
    const handleRemoveField = <T,>(setter: React.Dispatch<React.SetStateAction<T[]>>, state: T[], index: number) => {
      const newState = [...state]
      newState.splice(index, 1)
      setter(newState)
    }

    // Handler to update a specific field value
    const handleFieldChange = <T,>(
      setter: React.Dispatch<React.SetStateAction<T[]>>,
      state: T[],
      index: number,
      field: keyof T,
      value: any
    ) => {
      const newState = [...state]
      newState[index] = { ...newState[index], [field]: value } as T
      setter(newState)
    }

    // Handler to delete a persona chip from the selected list
    const handleDelete = (
      section: 'keyFeatures' | 'painPoints' | 'proofPoints',
      index: number,
      optionToDelete: string
    ) => {
      if (section === 'keyFeatures') {
        const updatedState = [...featurePainPointPairs]
        const updatedPersonas = updatedState[index].personas.filter(option => option !== optionToDelete)
        updatedState[index].personas = updatedPersonas
        setFeaturePainPointPairs(updatedState)
      } else if (section === 'painPoints') {
        const updatedState = [...featurePainPointPairs]
        const updatedPersonas = updatedState[index].personas.filter(option => option !== optionToDelete)
        updatedState[index].personas = updatedPersonas
        setFeaturePainPointPairs(updatedState)
      } else if (section === 'proofPoints') {
        const updatedState = [...proofPoints]
        const updatedPersonas = updatedState[index].personas.filter(option => option !== optionToDelete)
        updatedState[index].personas = updatedPersonas
        setProofPoints(updatedState)
      }
    }

    // Function to generate a unique ID for each Chip component
    const generateChipId = (section: string, value: string, index: number) =>
      `${section}-${value.replace(/\s+/g, '-').toLowerCase()}-${index}`

    // Inline styles for section titles and icons
    const sectionTitleStyle = {
      color: '#825AC9',
      fontWeight: 600,
      marginBottom: '1rem',
      fontSize: '1.2rem'
    }

    const iconStyle = {
      fontSize: '1.2rem'
    }

    // Update handlers for the combined feature-pain point pairs
    const handleAddFeaturePainPointPair = () => {
      setFeaturePainPointPairs([...featurePainPointPairs, { feature: '', painPoint: '', personas: [] }])
    }

    const handleRemoveFeaturePainPointPair = (index: number) => {
      const newPairs = [...featurePainPointPairs]
      newPairs.splice(index, 1)
      setFeaturePainPointPairs(newPairs)
    }

    const handleFeaturePainPointChange = (index: number, field: 'feature' | 'painPoint', value: string) => {
      const newPairs = [...featurePainPointPairs]
      newPairs[index] = { ...newPairs[index], [field]: value }
      setFeaturePainPointPairs(newPairs)
    }

    // Define a common style object for inputs
    const commonInputStyle = {
      '& .MuiInputBase-root.MuiOutlinedInput-root': {
        borderRadius: '12px',
        color: theme.palette.primary.black,
        fontWeight: 500
      },
      '& .MuiInputBase-input::placeholder': {
        color: 'rgba(0, 0, 0, 0.5)',
        opacity: 1
      }
    }

    // Add this effect to handle auto-selection of persona when there's only one option
    // useEffect(() => {
    //   if (personaOptions.length === 1) {
    //     featurePainPointPairs.forEach((item, index) => {
    //       if (item.personas.length === 0) {
    //         handleFieldChange(setFeaturePainPointPairs, featurePainPointPairs, index, 'personas', [personaOptions[0]])
    //       }
    //     })
    //   }
    // }, [personaOptions, featurePainPointPairs])

    // Modify the validateForm function
    const validateForm = (): boolean => {
      const validationData: Step2Validation = {
        productServiceName: campaignData.campaignDetails.productServiceName || '',
        productServiceDescription: campaignData.campaignDetails.productServiceDescription || '',
        keyFeatures:
          campaignData.campaignDetails.keyFeatures?.map(feature => ({
            feature: feature.feature || '',
            painPoint: feature.painPoint || '',
            personas: feature.personas || []
          })) || [],
        proofPoints:
          campaignData.campaignDetails.proofPoints?.map(point => ({
            proof: point.proof || '',
            personas: point.personas || []
          })) || []
      }

      const validationErrors = validateStep2(validationData)
      setErrors(validationErrors)
      setShowErrors(true) // Always show validation state

      // Debug logging
      console.log('Step2 Validation Data:', validationData)
      console.log('Step2 Validation Errors:', validationErrors)

      // If there are errors, scroll to top
      if (validationErrors.length > 0) {
        errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }

      return validationErrors.length > 0 // Return true if there are errors
    }

    // Expose validateForm to parent
    useImperativeHandle(ref, () => ({
      validateForm: () => {
        // Create validation data object from current state
        const validationData: Step2Validation = {
          productServiceName: campaignData.campaignDetails.productServiceName || '',
          productServiceDescription: campaignData.campaignDetails.productServiceDescription || '',
          keyFeatures:
            campaignData.campaignDetails.keyFeatures?.map(feature => ({
              feature: feature.feature || '',
              painPoint: feature.painPoint || '',
              personas: feature.personas || []
            })) || [],
          proofPoints:
            campaignData.campaignDetails.proofPoints?.map(point => ({
              proof: point.proof || '',
              personas: point.personas || []
            })) || []
        }

        const validationErrors = validateStep2(validationData)
        setErrors(validationErrors)
        setShowErrors(true) // Always show validation state

        // Debug logging
        console.log('Step2 Validation Data:', validationData)
        console.log('Step2 Validation Errors:', validationErrors)

        return validationErrors.length > 0 // Return true if there are errors
      },
      updateFields: (data: any) => {
        if (!data?.campaignDetails) return

        // Update all fields from draft
        onUpdate({
          campaignDetails: {
            ...campaignData.campaignDetails,
            productServiceName: data.campaignDetails.productServiceName || '',
            productServiceDescription: data.campaignDetails.productServiceDescription || '',
            keyFeatures: Array.isArray(data.campaignDetails.keyFeatures)
              ? data.campaignDetails.keyFeatures.map((feature: any) => ({
                  feature: feature.feature || '',
                  painPoint: feature.painPoint || '',
                  personas: Array.isArray(feature.personas) ? feature.personas : []
                }))
              : [],
            proofPoints: Array.isArray(data.campaignDetails.proofPoints)
              ? data.campaignDetails.proofPoints.map((point: any) => ({
                  proof: point.proof || '',
                  personas: Array.isArray(point.personas) ? point.personas : []
                }))
              : []
          }
        })

        // Delay validation to ensure state updates are complete
        setTimeout(() => {
          validateForm()
        }, 100)
      }
    }))

    // Add error message helper
    const getErrorMessage = (fieldName: string): string | undefined => {
      return errors.find(error => error.field === fieldName)?.message
    }

    return (
      <>
        {/* Add ref to the error message container */}
        <div ref={errorRef}>
          {showErrors && errors.length > 0 && (
            <Box sx={{ mb: 3 }}>
              <Alert severity='error'>
                Please fix the following errors:
                <Box component='ul' sx={{ m: 0, pl: 2 }}>
                  {errors.map((error, index) => (
                    <li key={index}>- {error.message}</li>
                  ))}
                </Box>
              </Alert>
            </Box>
          )}
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <Grid container spacing={3} width={'95%'} mx={'auto'}>
            {/* Product Details Section */}
            <Grid item xs={12}>
              <div
                style={{
                  borderBottom: '1px solid #EEEEEE',
                  paddingBottom: 20,
                  paddingTop: 20,
                  textAlign: 'left'
                }}
              >
                <Typography fontSize={18} fontWeight={'500'} color={'primary.black'}>
                  Set Offer for your Campaign
                </Typography>
                <Typography color={'primary.black'}>Define the target customer profile</Typography>
              </div>
            </Grid>
            <Grid item xs={12} textAlign={'left'} mt={0}>
              <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mb: 2 }}>
                Name of the product
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    placeholder='E.g. marketing analytics tools'
                    sx={commonInputStyle}
                    variant='outlined'
                    value={campaignData.campaignDetails.productServiceName || ''}
                    onChange={e =>
                      onUpdate({
                        campaignDetails: { ...campaignData.campaignDetails, productServiceName: e.target.value }
                      })
                    }
                    error={showErrors && !!getErrorMessage('productServiceName')}
                    helperText={showErrors && getErrorMessage('productServiceName')}
                  />
                </Grid>
              </Grid>
              <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mb: 2, mt: 3 }}>
                Description of the product
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    variant='outlined'
                    multiline
                    placeholder='A little about the product that you will be communicating about.'
                    sx={{
                      ...commonInputStyle,
                      mb: 5
                    }}
                    rows={4}
                    value={campaignData.campaignDetails.productServiceDescription || ''}
                    onChange={e =>
                      onUpdate({
                        campaignDetails: { ...campaignData.campaignDetails, productServiceDescription: e.target.value }
                      })
                    }
                    error={showErrors && !!getErrorMessage('productServiceDescription')}
                    helperText={showErrors && getErrorMessage('productServiceDescription')}
                  />
                </Grid>
              </Grid>
            </Grid>

            {/* Combined Key Features and Pain Points Section */}
            <Grid item xs={12}>
              <Typography
                fontSize={18}
                sx={{ pb: 4, borderTop: '1px solid #EEEEEE' }}
                fontWeight={'500'}
                color={'primary.black'}
              >
                Define Key Features and Pain Points of your product and Users
              </Typography>
              <Box
                sx={{
                  mb: 5,
                  py: 5,
                  px: 5,
                  borderRadius: 2,
                  width: '100%',
                  mx: 'auto',
                  bgcolor: theme.palette.primary.white,
                  border: `1px solid #EAECF0`
                }}
              >
                {/* <Box sx={{ mb: 5, py: 5, px: 5, borderRadius: 2, width: '100%', mx: 'auto', bgcolor: 'red' }}> */}
                {/* <Box
              sx={{
                mb: 5,
                py: 5,
                px: 5,
                borderRadius: 2,
                width: '100%',
                mx: 'auto',
                bgcolor: theme.palette.primary.
              }}
            > */}
                {featurePainPointPairs.map((item, index) => (
                  <Box
                    key={`feature-painpoint-${index}`}
                    sx={{
                      mb: 3,
                      p: 3,
                      borderRadius: 2,
                      bgcolor: theme.palette.primary.white
                      // border: `1px solid ${theme.palette.primary.main}`
                    }}
                    width='100%'
                  >
                    <Box width='100%' display='flex' justifyContent='end' alignItems='center' position='relative'>
                      {index > 0 && (
                        <IconButton
                          onClick={() => handleRemoveFeaturePainPointPair(index)}
                          size='medium'
                          color='primary'
                          sx={{
                            position: 'absolute',
                            bottom: -30,
                            right: -5
                          }}
                        >
                          <TiDelete />
                        </IconButton>
                      )}
                    </Box>
                    {/* {personaOptions.length > 1 ? (
                    <>
                      <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mb: 2 }}>
                        Select the target Persona
                      </Typography>
                      <Grid container spacing={1} sx={{ mb: 3 }}>
                        {personaOptions.map(option => (
                          <Grid item key={option}>
                            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                              <Chip
                                label={option}
                                clickable
                                onClick={() => {
                                  const newPersonas = item.personas.includes(option)
                                    ? item.personas.filter(p => p !== option)
                                    : [...item.personas, option]
                                  handleFieldChange(
                                    setFeaturePainPointPairs,
                                    featurePainPointPairs,
                                    index,
                                    'personas',
                                    newPersonas
                                  )
                                }}
                                sx={{
                                  ml: 1,
                                  borderRadius: '50px',
                                  padding: '5px 20px',
                                  height: 'auto',
                                  fontSize: '16px',
                                  fontWeight: 500,
                                  border: '2px solid',
                                  borderColor: theme.palette.primary.main,
                                  color: item.personas.includes(option) 
                                    ? theme.palette.primary.white 
                                    : theme.palette.primary.main,
                                  backgroundColor: item.personas.includes(option)
                                    ? theme.palette.primary.main
                                    : theme.palette.primary.white,
                                  '&:hover': {  
                                    backgroundColor: item.personas.includes(option)
                                      ? theme.palette.primary.main
                                      : theme.palette.primary.white,
                                    color: item.personas.includes(option)
                                      ? theme.palette.primary.white
                                      : theme.palette.primary.main,
                                    border: `2px solid ${theme.palette.primary.main}`
                                  },
                                  '& .MuiChip-label': {
                                    padding: 0
                                  },
                                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                }}
                              />
                            </motion.div>
                          </Grid>
                        ))}
                      </Grid>
                    </>
                  ) : null} */}
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mt: 3, mb: 2 }}>
                        Define the Pain Point of the customer
                      </Typography>
                      <Tooltip
                        title='What are the "pain point" or the "problem" faced by the customer?'
                        placement='right'
                        arrow
                      >
                        <InfoOutlinedIcon
                          sx={{
                            color: theme.palette.primary.main,
                            cursor: 'pointer',
                            fontSize: 20,
                            mt: 3,
                            mb: 2,
                            ml: 1
                          }}
                        />
                      </Tooltip>
                    </div>
                    <TextareaAutosize
                      minRows={1.25}
                      placeholder={`short staffed, over worked. Weak at calculations.`}
                      value={item.painPoint}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                        handleFeaturePainPointChange(index, 'painPoint', e.target.value)
                      }
                      style={{
                        ...commonInputStyle['& .MuiInputBase-input::placeholder'],
                        borderRadius: '12px',
                        width: '100%',
                        padding: '16.5px 14px',
                        backgroundColor: theme.palette.primary.white,
                        marginTop: '8px',
                        borderColor:
                          showErrors && getErrorMessage(`keyFeatures[${index}].painPoint`)
                            ? theme.palette.error.main
                            : theme.palette.grey[300],
                        fontFamily: 'inherit',
                        fontSize: 'inherit',
                        resize: 'none',
                        // color: '#4D5F71'
                        color: theme.palette.primary.black,
                        fontWeight: 500
                      }}
                    />
                    {showErrors && getErrorMessage(`keyFeatures[${index}].painPoint`) && (
                      <FormHelperText error>{getErrorMessage(`keyFeatures[${index}].painPoint`)}</FormHelperText>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mt: 3, mb: 2 }}>
                        Define the Key Feature of the product
                      </Typography>
                      <Tooltip
                        title='What are the "key feature" or "solutions" provided by your product for the above pain point.'
                        placement='right'
                        arrow
                      >
                        <InfoOutlinedIcon
                          sx={{
                            color: theme.palette.primary.main,
                            cursor: 'pointer',
                            fontSize: 20,
                            mt: 3,
                            mb: 2,
                            ml: 1
                          }}
                        />
                      </Tooltip>
                    </div>
                    <TextField
                      placeholder='Seamless and fast. Saves time'
                      fullWidth
                      variant='outlined'
                      value={item.feature}
                      onChange={e => handleFeaturePainPointChange(index, 'feature', e.target.value)}
                      error={showErrors && !!getErrorMessage(`keyFeatures[${index}].feature`)}
                      helperText={showErrors && getErrorMessage(`keyFeatures[${index}].feature`)}
                      sx={{ ...commonInputStyle, bgcolor: theme.palette.primary.white, mt: 1, borderRadius: '12px' }}
                    />
                  </Box>
                ))}
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    variant='contained'
                    onClick={handleAddFeaturePainPointPair}
                    sx={{
                      mr: 5,
                      background: 'none',
                      bgcolor: theme.palette.primary.main,
                      borderRadius: 50,
                      fontSize: 15,
                      fontWeight: 400,
                      color: theme.palette.primary.white
                      // py: 2
                      // px: 5
                    }}
                  >
                    {/* Add Another */}
                    <AddIcon fontSize='medium' />
                  </Button>
                </div>
              </Box>
            </Grid>

            {/* Proof Points Section */}
            <Divider variant='middle' />
            <Grid item xs={12}>
              <Typography
                fontSize={18}
                sx={{ pb: 4, borderTop: '1px solid #EEEEEE' }}
                fontWeight={'500'}
                color={'primary.black'}
              >
                Proof Points
              </Typography>
              <Box
                sx={{
                  mb: 5,
                  py: 5,
                  px: 5,
                  borderRadius: 2,
                  width: '100%',
                  mx: 'auto',
                  bgcolor: theme.palette.primary.white,
                  border: `1px solid #EAECF0`
                }}
              >
                <AnimatePresence>
                  {proofPoints.map((item, index) => (
                    <motion.div
                      key={`proof-point-${index}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Box
                        sx={{
                          mb: 3,
                          // p: 3,
                          borderRadius: 2,
                          bgcolor: theme.palette.primary.white
                          // border: `1px solid ${theme.palette.primary.main}`
                        }}
                        width='100%'
                      >
                        <Box width='100%' display='flex' justifyContent='end' alignItems='center' position='relative'>
                          {index > 0 && (
                            <IconButton
                              onClick={() => handleRemoveField(setProofPoints, proofPoints, index)}
                              size='medium'
                              color='primary'
                              sx={{
                                position: 'absolute',
                                bottom: -30,
                                right: -5
                              }}
                            >
                              <TiDelete />
                            </IconButton>
                          )}
                        </Box>
                        {/* <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mb: 2, pb: 0 }}>
                        Select the target Persona
                      </Typography>
                      <FormControl fullWidth sx={{ bgcolor: theme.palette.primary.white, mt: 1, borderRadius: '12px' }}>
                        <Select
                          multiple
                          value={item.personas}
                          onChange={e =>
                            handleFieldChange(setProofPoints, proofPoints, index, 'personas', e.target.value)
                          }
                          MenuProps={{
                            PaperProps: {
                              sx: {
                                bgcolor: theme.palette.primary.white,
                                color: theme.palette.primary.main,
                                border: `1px solid ${theme.palette.primary.main}`,
                                '& .MuiMenuItem-root': {
                                  '&:hover': {
                                    bgcolor: theme.palette.action.hover
                                  },
                                  '&.Mui-selected': {
                                    bgcolor: theme.palette.action.selected
                                  }
                                }
                              }
                            }
                          }}
                          renderValue={selected => (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                              {(selected as string[]).map(value => (
                                <Chip
                                  key={value}
                                  label={value}
                                  onDelete={() => handleDelete('proofPoints', index, value)}
                                  sx={{
                                    border: `1px solid ${theme.palette.primary.main}`,

                                    color: theme.palette.primary.main,
                                    '& .MuiChip-deleteIcon': {
                                      color: theme.palette.primary.main
                                    }
                                  }}
                                />
                              ))}
                            </Box>
                          )}
                        >
                          {personaOptions.map((option, i) => (
                            <MenuItem key={i} value={option}>
                              {option}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl> */}
                        <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mb: 2 }}>
                          Define the Proof Point
                        </Typography>
                        <TextField
                          placeholder='Enter your proof point here'
                          fullWidth
                          variant='outlined'
                          multiline
                          rows={4}
                          value={item.proof}
                          onChange={e => handleFieldChange(setProofPoints, proofPoints, index, 'proof', e.target.value)}
                          error={showErrors && !!getErrorMessage(`proofPoints[${index}].proof`)}
                          helperText={showErrors && getErrorMessage(`proofPoints[${index}].proof`)}
                          sx={{
                            ...commonInputStyle,
                            bgcolor: theme.palette.primary.white,
                            mt: 1,
                            borderRadius: '12px'
                          }}
                        />
                      </Box>
                    </motion.div>
                  ))}
                </AnimatePresence>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    variant='contained'
                    onClick={() => handleAddField(setProofPoints, proofPoints)}
                    sx={{
                      background: 'none',
                      bgcolor: theme.palette.primary.main,
                      borderRadius: 50,
                      fontSize: 15,
                      fontWeight: 400,
                      color: theme.palette.primary.white,
                      py: 2,
                      px: 5,
                      mr: 3,
                      mt: 4
                    }}
                  >
                    {/* Add Another */}
                    <AddIcon fontSize='medium' />
                  </Button>
                </div>
              </Box>
            </Grid>
          </Grid>
        </motion.div>
      </>
    )
  }
)
Step2.displayName = 'Step2'
export default Step2
