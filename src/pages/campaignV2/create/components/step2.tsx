import React, { useState, useEffect } from 'react'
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
  TextareaAutosize
} from '@mui/material'

import { FaPlus as AddIcon, FaTrash as DeleteIcon } from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import { TiDelete } from 'react-icons/ti'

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
  keyFeatures: Feature[]
  proofPoints: ProofPoint[]
  personas: Persona[]
  productServiceName: string
  productServiceDescription: string
}

interface CampaignData {
  campaignDetails: CampaignDetails
}

interface Step2Props {
  campaignData: CampaignData
  onUpdate: (data: Partial<CampaignData>) => void
}

const Step2: React.FC<Step2Props> = ({ campaignData, onUpdate }) => {
  const theme = useTheme()

  // Initialize featurePainPointPairs with at least one item
  const [featurePainPointPairs, setFeaturePainPointPairs] = useState<Feature[]>(
    campaignData.campaignDetails.keyFeatures.length > 0
      ? campaignData.campaignDetails.keyFeatures.map((feature, index) => ({
          feature: feature.feature,
          painPoint: feature.painPoint,
          personas: feature.personas
        }))
      : [{ feature: '', painPoint: '', personas: [] }] // Default to one empty item if none exist
  )

  // State hooks for managing form fields
  const [proofPoints, setProofPoints] = useState<ProofPoint[]>(
    campaignData.campaignDetails.proofPoints || [{ proof: '', personas: [] }]
  )

  // Extract persona options from campaign data
  const personaOptions = campaignData.campaignDetails.personas.map(persona => persona.title)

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
      borderRadius: '12px'
    },
    '& .MuiInputBase-input::placeholder': {
      color: 'rgba(0, 0, 0, 0.5)',
      opacity: 1
    }
  }

  return (
    <>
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
            <Box sx={{ mb: 5, py: 5, px: 5, borderRadius: 2, width: '100%', mx: 'auto', bgcolor: '#F4EFF9' }}>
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
                    bgcolor: theme.palette.primary.white,
                    border: `1px solid ${theme.palette.primary.main}`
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
                  <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mb: 2 }}>
                    Select the target Persona
                  </Typography>
                  <FormControl fullWidth sx={{ bgcolor: theme.palette.primary.white, mt: 1, borderRadius: '12px' }}>
                    <Select
                      multiple
                      value={item.personas}
                      onChange={e =>
                        handleFieldChange(
                          setFeaturePainPointPairs,
                          featurePainPointPairs,
                          index,
                          'personas',
                          e.target.value
                        )
                      }
                      MenuProps={{
                        sx: {
                          '& .MuiMenu-paper': {
                            bgcolor: theme.palette.primary.white,
                            color: theme.palette.primary.main,
                            border: `1px solid ${theme.palette.primary.main}`
                          }
                        }
                      }}
                      renderValue={selected => (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {(selected as string[]).map(value => (
                            <Chip
                              key={value}
                              label={value}
                              onDelete={() => handleDelete('keyFeatures', index, value)}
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
                  </FormControl>
                  <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mt: 3, mb: 2 }}>
                    Define the Key Feature of the product
                  </Typography>
                  <TextField
                    placeholder='Seamless and fast. Saves time'
                    fullWidth
                    variant='outlined'
                    value={item.feature}
                    onChange={e => handleFeaturePainPointChange(index, 'feature', e.target.value)}
                    sx={{ ...commonInputStyle, bgcolor: theme.palette.primary.white, mt: 1, borderRadius: '12px' }}
                  />
                  <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mt: 3, mb: 2 }}>
                    Define the Pain Point of the customer
                  </Typography>
                  <TextareaAutosize
                    minRows={5}
                    placeholder={`short staffed, over worked. Weak at calculations.`}
                    value={item.painPoint}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                      handleFeaturePainPointChange(index, 'painPoint', e.target.value)
                    }
                    style={{
                      ...commonInputStyle['& .MuiInputBase-input::placeholder'],
                      borderRadius: '12px',
                      width: '100%',
                      padding: '10px',
                      backgroundColor: theme.palette.primary.white,
                      marginTop: '8px',
                      borderColor: theme.palette.grey[300],
                      fontFamily: 'inherit',
                      fontSize: 'inherit',
                      resize: 'none'
                    }}
                  />
                </Box>
              ))}
              <Button
                variant='contained'
                onClick={handleAddFeaturePainPointPair}
                sx={{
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
                Add Another
              </Button>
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
            <Box sx={{ mb: 5, py: 5, px: 5, borderRadius: 2, width: '100%', mx: 'auto', bgcolor: '#F4EFF9' }}>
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
                        p: 3,
                        borderRadius: 2,
                        bgcolor: theme.palette.primary.white,
                        border: `1px solid ${theme.palette.primary.main}`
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
                      <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mb: 2, pb: 0 }}>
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
                      </FormControl>
                      <Typography fontSize={15} fontWeight={'400'} color={'primary.black'} sx={{ mt: 3, mb: 2 }}>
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
                        sx={{ ...commonInputStyle, bgcolor: theme.palette.primary.white, mt: 1, borderRadius: '12px' }}
                      />
                    </Box>
                  </motion.div>
                ))}
              </AnimatePresence>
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
                  px: 5
                }}
              >
                Add Another
              </Button>
            </Box>
          </Grid>
        </Grid>
      </motion.div>
    </>
  )
}

export default Step2
