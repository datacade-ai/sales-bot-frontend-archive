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
  Divider
} from '@mui/material'
import { FaPlus as AddIcon, FaTrash as DeleteIcon } from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'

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

  // Combine keyFeatures and painPoints into a single state
  const [featurePainPointPairs, setFeaturePainPointPairs] = useState<Feature[]>(
    campaignData.campaignDetails.keyFeatures.map((feature, index) => ({
      feature: feature.feature,
      painPoint: feature.painPoint,
      personas: feature.personas
    })) || [{ feature: '', painPoint: '', personas: [] }]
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
        keyFeatures: featurePainPointPairs,
        proofPoints: proofPoints
      }
    })
  }, [featurePainPointPairs, proofPoints])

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

  return (
    <Grid container spacing={3} width={'80%'} mx={'auto'}>
      {/* Product Details Section */}
      <Grid item xs={12} textAlign={'left'} mt={10}>
        <Typography style={sectionTitleStyle}>Product Details</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label='Product Name'
              variant='outlined'
              value={campaignData.campaignDetails.productServiceName || ''}
              onChange={e =>
                onUpdate({ campaignDetails: { ...campaignData.campaignDetails, productServiceName: e.target.value } })
              }
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label='Product Description'
              variant='outlined'
              multiline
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
        <Typography textAlign={'left'} mt={5} style={sectionTitleStyle}>
          Key Features and Pain Points
        </Typography>
        <AnimatePresence>
          {featurePainPointPairs.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'visible' }}
            >
              <Grid container spacing={2} alignItems='center' sx={{ mb: 2 }}>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label={`Key Feature ${index + 1}`}
                    variant='outlined'
                    value={item.feature}
                    onChange={e => handleFeaturePainPointChange(index, 'feature', e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label={`Pain Point ${index + 1}`}
                    variant='outlined'
                    value={item.painPoint}
                    onChange={e => handleFeaturePainPointChange(index, 'painPoint', e.target.value)}
                  />
                </Grid>
                <Grid item xs={10} sm={3}>
                  <FormControl fullWidth>
                    <InputLabel>Persona</InputLabel>
                    <Select
                      multiple
                      label='personas'
                      value={item.personas}
                      onChange={e => handleFieldChange(setFeaturePainPointPairs, featurePainPointPairs, index, 'personas', e.target.value)}
                      renderValue={selected => (
                        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                          {(selected as string[]).map((option, idx) => (
                            <Chip
                              key={generateChipId('persona', option, idx)}
                              variant='outlined'
                              label={option}
                              onDelete={() => handleDelete('keyFeatures', index, option)}
                              sx={{
                                margin: 0,
                                borderColor: theme.palette.primary.main,
                                color: theme.palette.primary.main,
                                '& .MuiChip-deleteIcon': {
                                  color: theme.palette.primary.main
                                }
                              }}
                            />
                          ))}
                        </div>
                      )}
                    >
                      {personaOptions.map((option, i) => (
                        <MenuItem key={i} value={option}>
                          {option}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={2} sm={1} sx={{ display: 'flex', justifyContent: 'center' }}>
                  <IconButton onClick={() => handleRemoveFeaturePainPointPair(index)} size='small'>
                    <DeleteIcon style={iconStyle} />
                  </IconButton>
                </Grid>
              </Grid>
            </motion.div>
          ))}
        </AnimatePresence>
        <Button
          startIcon={<AddIcon style={iconStyle} />}
          onClick={handleAddFeaturePainPointPair}
          variant='contained'
          sx={{ mt: 2 }}
        >
          Add Feature-Pain Point Pair
        </Button>
      </Grid>

      {/* Proof Points Section */}
      <Divider variant='middle' />
      <Grid item xs={12}>
        <Typography mt={5} px={2} borderRadius={2} style={sectionTitleStyle}>
          {/* <Typography mt={10} px={2} borderRadius={2} bgcolor={theme.palette.grey[100]} style={sectionTitleStyle}> */}
          Proof Points
        </Typography>
        <AnimatePresence>
          {proofPoints.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'visible' }}
            >
              <Grid container spacing={2} alignItems='center' sx={{ mb: 2 }}>
                <Grid item xs={12} sm={8} md={8}>
                  <TextField
                    fullWidth
                    label={`Proof Point ${index + 1}`}
                    variant='outlined'
                    value={item.proof}
                    onChange={e => handleFieldChange(setProofPoints, proofPoints, index, 'proof', e.target.value)}
                  />
                </Grid>

                <Grid item xs={10} sm={3}>
                  <FormControl fullWidth>
                    <InputLabel>Persona</InputLabel>
                    <Select
                      multiple
                      value={item.personas}
                      label='Persona'
                      onChange={e => handleFieldChange(setProofPoints, proofPoints, index, 'personas', e.target.value)}
                      renderValue={selected => (
                        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                          {(selected as string[]).map((option, idx) => (
                            <Chip
                              key={generateChipId('proofpoint', option, idx)}
                              variant='outlined'
                              label={option}
                              onDelete={() => handleDelete('proofPoints', index, option)}
                              sx={{
                                margin: 0,
                                borderColor: theme.palette.primary.main,
                                color: theme.palette.primary.main,
                                '& .MuiChip-deleteIcon': {
                                  color: theme.palette.primary.main
                                }
                              }}
                            />
                          ))}
                        </div>
                      )}
                    >
                      {personaOptions.map((option, i) => (
                        <MenuItem key={i} value={option}>
                          {option}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid
                  item
                  xs={2}
                  sm={1}
                  md={1}
                  sx={{
                    display: 'flex',
                    justifyContent: 'center'
                  }}
                >
                  <IconButton onClick={() => handleRemoveField(setProofPoints, proofPoints, index)} size='small'>
                    <DeleteIcon style={iconStyle} />
                  </IconButton>
                </Grid>
              </Grid>
            </motion.div>
          ))}
        </AnimatePresence>
        <Button
          startIcon={<AddIcon style={iconStyle} />}
          onClick={() => handleAddField(setProofPoints, proofPoints)}
          variant='contained'
          sx={{ mt: 2 }}
        >
          Add Proof Point
        </Button>
      </Grid>
    </Grid>
  )
}

export default Step2