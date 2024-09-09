// import React, { useState, useEffect } from 'react'
// import {
//   TextField,
//   Grid,
//   Button,
//   IconButton,
//   Select,
//   MenuItem,
//   InputLabel,
//   FormControl,
//   Typography,
//   Chip,
//   useTheme
// } from '@mui/material'
// import { FaPlus as AddIcon, FaTrash as DeleteIcon } from 'react-icons/fa'
// import { motion, AnimatePresence } from 'framer-motion'

// // Define the types for the data structures used
// interface Feature {
//   feature: string
//   personas: string[]
// }

// interface PainPoint {
//   point: string
//   personas: string[]
// }

// interface ProofPoint {
//   proof: string
//   personas: string[]
// }

// interface Persona {
//   title: string
//   jobFunction: string[]
//   seniority: string[]
// }

// interface CampaignDetails {
//   keyFeatures: Feature[]
//   painPoints: PainPoint[]
//   proofPoints: ProofPoint[]
//   personas: Persona[]
//   productServiceName: string
//   productServiceDescription: string
// }

// interface CampaignData {
//   campaignDetails: CampaignDetails
// }

// interface Step2Props {
//   campaignData: CampaignData
//   onUpdate: (data: Partial<CampaignData>) => void
// }

// const Step2: React.FC<Step2Props> = ({ campaignData, onUpdate }) => {
//   const theme = useTheme()
//   const [keyFeatures, setKeyFeatures] = useState<Feature[]>(
//     campaignData.campaignDetails.keyFeatures || [{ feature: '', personas: [] }]
//   )
//   const [painPoints, setPainPoints] = useState<PainPoint[]>(
//     campaignData.campaignDetails.painPoints || [{ point: '', personas: [] }]
//   )
//   const [proofPoints, setProofPoints] = useState<ProofPoint[]>(
//     campaignData.campaignDetails.proofPoints || [{ proof: '', personas: [] }]
//   )

//   // my ondelete function

//   const handleDelete = (optionToDelete: string) => {
//     // Create a new array without the deleted option
//     const newPersonas = item.personas.filter((option: string) => option !== optionToDelete);

//     // Update the state with the new array
//     handleFieldChange(setKeyFeatures, keyFeatures, 'personas', '');
//   };

//   // my ondelete function

//   const generateChipId = (section: string, value: string, index: number) =>
//     `${section}-${value.replace(/\s+/g, '-').toLowerCase()}-${index}`

//   const personaOptions = campaignData.campaignDetails.personas.map(persona => persona.title)

//   // Update the parent component whenever local state changes
//   useEffect(() => {
//     onUpdate({
//       campaignDetails: {
//         ...campaignData.campaignDetails,
//         keyFeatures: keyFeatures.map(item => ({ feature: item.feature, personas: item.personas })),
//         painPoints: painPoints.map(item => ({ point: item.point, personas: item.personas })),
//         proofPoints: proofPoints.map(item => ({ proof: item.proof, personas: item.personas }))
//       }
//     })
//   }, [keyFeatures, painPoints, proofPoints])

//   // Handler functions for adding, removing, and updating fields
//   const handleAddField = <T,>(setter: React.Dispatch<React.SetStateAction<T[]>>, state: T[]) => {
//     setter([...state, { feature: '', personas: [] } as unknown as T])
//   }

//   const handleRemoveField = <T,>(setter: React.Dispatch<React.SetStateAction<T[]>>, state: T[], index: number) => {
//     const newState = [...state]
//     newState.splice(index, 1)
//     setter(newState)
//   }

//   const handleFieldChange = <T,>(
//     setter: React.Dispatch<React.SetStateAction<T[]>>,
//     state: T[],
//     index: number,
//     field: keyof T,
//     value: any
//   ) => {
//     const newState = [...state]
//     newState[index] = { ...newState[index], [field]: value } as T
//     setter(newState)
//     // adding chips within the first function
//     // if (field === 'personas') {
//     //   console.log('persona')
//     //   console.log(setter)
//     //   return <h1>hello</h1>
//     // }
//   }

//   const sectionTitleStyle = {
//     color: '#825AC9',
//     fontWeight: 600,
//     marginBottom: '1rem',
//     fontSize: '1.2rem'
//   }

//   const iconStyle = {
//     fontSize: '1.2rem'
//   }

//   return (
//     <Grid container spacing={3}>
//       {/* Product Details Section */}
//       <Grid item xs={12}>
//         <Typography style={sectionTitleStyle}>Product Details</Typography>
//         <Grid container spacing={2}>
//           <Grid item xs={12}>
//             <TextField
//               fullWidth
//               label='Product Name'
//               variant='outlined'
//               value={campaignData.campaignDetails.productServiceName || ''}
//               onChange={e =>
//                 onUpdate({ campaignDetails: { ...campaignData.campaignDetails, productServiceName: e.target.value } })
//               }
//             />
//           </Grid>
//           <Grid item xs={12}>
//             <TextField
//               fullWidth
//               label='Product Description'
//               variant='outlined'
//               multiline
//               rows={4}
//               value={campaignData.campaignDetails.productServiceDescription || ''}
//               onChange={e =>
//                 onUpdate({
//                   campaignDetails: { ...campaignData.campaignDetails, productServiceDescription: e.target.value }
//                 })
//               }
//             />
//           </Grid>
//         </Grid>
//       </Grid>

//       {/* Key Features Section */}
//       <Grid item xs={12}>
//         <Typography style={sectionTitleStyle}>Key Features</Typography>
//         <AnimatePresence>
//           {keyFeatures.map((item, index) => (
//             <motion.div
//               key={index}
//               initial={{ opacity: 0, height: 0 }}
//               animate={{ opacity: 1, height: 'auto' }}
//               exit={{ opacity: 0, height: 0 }}
//               style={{ overflow: 'hidden' }}
//             >
//               <Grid container spacing={2} alignItems='center' sx={{ mb: 2 }}>
//                 <Grid item xs={6}>
//                   <TextField
//                     fullWidth
//                     label={`Key Feature ${index + 1}`}
//                     variant='outlined'
//                     value={item.feature}
//                     onChange={e => handleFieldChange(setKeyFeatures, keyFeatures, index, 'feature', e.target.value)}
//                   />
//                 </Grid>

//                 <Grid item xs={5}>
//                   <FormControl fullWidth>
//                     <InputLabel>Persona</InputLabel>
//                     <Select
//                       multiple
//                       value={item.personas}
//                       onChange={e => handleFieldChange(setKeyFeatures, keyFeatures, index, 'personas', e.target.value)}
//                       renderValue={selected => (
//                         <div style={{ display: 'flex', flexWrap: 'wrap' }}>
//                           {(selected as string[]).map((option, idx) => (
//                             <Chip
//                               key={generateChipId('persona', option, idx)}
//                               variant='outlined'
//                               label={option}
//                               onDelete={() => handleDelete(option)}
//                               sx={{
//                                 margin: 1,
//                                 borderColor: theme.palette.primary.main,
//                                 color: theme.palette.primary.main,
//                                 '& .MuiChip-deleteIcon': {
//                                   color: theme.palette.primary.main
//                                 }
//                               }}
//                             />
//                           ))}
//                         </div>
//                       )}
//                     >
//                       {personaOptions.map((option, i) => (
//                         <MenuItem key={i} value={option}>
//                           {option}
//                         </MenuItem>
//                       ))}
//                     </Select>
//                   </FormControl>
//                 </Grid>

//                 <Grid item xs={1}>
//                   <IconButton onClick={() => handleRemoveField(setKeyFeatures, keyFeatures, index)} size='small'>
//                     <DeleteIcon style={iconStyle} />
//                   </IconButton>
//                 </Grid>
//               </Grid>
//             </motion.div>
//           ))}
//         </AnimatePresence>
//         <Button
//           startIcon={<AddIcon style={iconStyle} />}
//           onClick={() => handleAddField(setKeyFeatures, keyFeatures)}
//           variant='contained'
//           sx={{ mt: 2 }}
//         >
//           Add Key Feature
//         </Button>
//       </Grid>

//       {/* Pain Points Section */}
//       <Grid item xs={12}>
//         <Typography style={sectionTitleStyle}>Pain Points</Typography>
//         <AnimatePresence>
//           {painPoints.map((item, index) => (
//             <motion.div
//               key={index}
//               initial={{ opacity: 0, height: 0 }}
//               animate={{ opacity: 1, height: 'auto' }}
//               exit={{ opacity: 0, height: 0 }}
//               style={{ overflow: 'hidden' }}
//             >
//               <Grid container spacing={2} alignItems='center' sx={{ mb: 2 }}>
//                 <Grid item xs={6}>
//                   <TextField
//                     fullWidth
//                     label={`Pain Point ${index + 1}`}
//                     variant='outlined'
//                     value={item.point}
//                     onChange={e => handleFieldChange(setPainPoints, painPoints, index, 'point', e.target.value)}
//                   />
//                 </Grid>
//                 <Grid item xs={5}>
//                   <FormControl fullWidth>
//                     <InputLabel>Persona</InputLabel>
//                     <Select
//                       multiple
//                       value={item.personas}
//                       onChange={e => handleFieldChange(setPainPoints, painPoints, index, 'personas', e.target.value)}
//                       renderValue={selected => (selected as string[]).join(', ')}
//                     >
//                       {personaOptions.map((option, i) => (
//                         <MenuItem key={i} value={option}>
//                           {option}
//                         </MenuItem>
//                       ))}
//                     </Select>
//                   </FormControl>
//                 </Grid>
//                 <Grid item xs={1}>
//                   <IconButton onClick={() => handleRemoveField(setPainPoints, painPoints, index)} size='small'>
//                     <DeleteIcon style={iconStyle} />
//                   </IconButton>
//                 </Grid>
//               </Grid>
//             </motion.div>
//           ))}
//         </AnimatePresence>
//         <Button
//           startIcon={<AddIcon style={iconStyle} />}
//           onClick={() => handleAddField(setPainPoints, painPoints)}
//           variant='contained'
//           sx={{ mt: 2 }}
//         >
//           Add Pain Point
//         </Button>
//       </Grid>

//       {/* Proof Points Section */}
//       <Grid item xs={12}>
//         <Typography style={sectionTitleStyle}>Proof Points</Typography>
//         <AnimatePresence>
//           {proofPoints.map((item, index) => (
//             <motion.div
//               key={index}
//               initial={{ opacity: 0, height: 0 }}
//               animate={{ opacity: 1, height: 'auto' }}
//               exit={{ opacity: 0, height: 0 }}
//               style={{ overflow: 'hidden' }}
//             >
//               <Grid container spacing={2} alignItems='center' sx={{ mb: 2 }}>
//                 <Grid item xs={6}>
//                   <TextField
//                     fullWidth
//                     label={`Proof Point ${index + 1}`}
//                     variant='outlined'
//                     value={item.proof}
//                     onChange={e => handleFieldChange(setProofPoints, proofPoints, index, 'proof', e.target.value)}
//                   />
//                 </Grid>
//                 <Grid item xs={5}>
//                   <FormControl fullWidth>
//                     <InputLabel>Persona</InputLabel>
//                     <Select
//                       multiple
//                       value={item.personas}
//                       onChange={e => handleFieldChange(setProofPoints, proofPoints, index, 'personas', e.target.value)}
//                       renderValue={selected => (selected as string[]).join(', ')}
//                     >
//                       {personaOptions.map((option, i) => (
//                         <MenuItem key={i} value={option}>
//                           {option}
//                         </MenuItem>
//                       ))}
//                     </Select>
//                   </FormControl>
//                 </Grid>
//                 <Grid item xs={1}>
//                   <IconButton onClick={() => handleRemoveField(setProofPoints, proofPoints, index)} size='small'>
//                     <DeleteIcon style={iconStyle} />
//                   </IconButton>
//                 </Grid>
//               </Grid>
//             </motion.div>
//           ))}
//         </AnimatePresence>
//         <Button
//           startIcon={<AddIcon style={iconStyle} />}
//           onClick={() => handleAddField(setProofPoints, proofPoints)}
//           variant='contained'
//           sx={{ mt: 2 }}
//         >
//           Add Proof Point
//         </Button>
//       </Grid>
//     </Grid>
//   )
// }

// export default Step2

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
  useTheme
} from '@mui/material'
import { FaPlus as AddIcon, FaTrash as DeleteIcon } from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'

// Define the types for the data structures used in the component
interface Feature {
  feature: string
  personas: string[]
}

interface PainPoint {
  point: string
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
  painPoints: PainPoint[]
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

  // State hooks for managing form fields
  const [keyFeatures, setKeyFeatures] = useState<Feature[]>(
    campaignData.campaignDetails.keyFeatures || [{ feature: '', personas: [] }]
  )
  const [painPoints, setPainPoints] = useState<PainPoint[]>(
    campaignData.campaignDetails.painPoints || [{ point: '', personas: [] }]
  )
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
        keyFeatures: keyFeatures.map(item => ({ feature: item.feature, personas: item.personas })),
        painPoints: painPoints.map(item => ({ point: item.point, personas: item.personas })),
        proofPoints: proofPoints.map(item => ({ proof: item.proof, personas: item.personas }))
      }
    })
  }, [keyFeatures, painPoints, proofPoints])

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
  // const handleDelete = (index: number, optionToDelete: string) => {
  //   const newPersonas = keyFeatures[index].personas.filter(option => option !== optionToDelete)
  //   handleFieldChange(setKeyFeatures, keyFeatures, index, 'personas', newPersonas)
  // }

  const handleDelete = (index: number, optionToDelete: string) => {
    const updatedFeatures = [...keyFeatures]
    const updatedPersonas = updatedFeatures[index].personas.filter(option => option !== optionToDelete)
    updatedFeatures[index].personas = updatedPersonas
    setKeyFeatures(updatedFeatures)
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

  return (
    <Grid container spacing={3}>
      {/* Product Details Section */}
      <Grid item xs={12}>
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

      {/* Key Features Section */}
      <Grid item xs={12}>
        <Typography style={sectionTitleStyle}>Key Features</Typography>
        <AnimatePresence>
          {keyFeatures.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 10 }}
              style={{ overflow: 'visible' }}
            >
              <Grid container spacing={2} alignItems='center' sx={{ mb: 2 }}>
                <Grid item xs={12} sm={6} md={6}>
                  <TextField
                    fullWidth
                    label={`Key Feature ${index + 1}`}
                    variant='outlined'
                    value={item.feature}
                    onChange={e => handleFieldChange(setKeyFeatures, keyFeatures, index, 'feature', e.target.value)}
                  />
                </Grid>

                <Grid item xs={10} sm={5}>
                  <FormControl fullWidth>
                    <InputLabel>Persona</InputLabel>
                    <Select
                      multiple
                      label='personas'
                      value={item.personas}
                      onChange={e => handleFieldChange(setKeyFeatures, keyFeatures, index, 'personas', e.target.value)}
                      renderValue={selected => (
                        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                          {(selected as string[]).map((option, idx) => (
                            <Chip
                              key={generateChipId('persona', option, idx)}
                              variant='outlined'
                              label={option}
                              onDelete={() => handleDelete(index, option)}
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
                  <IconButton onClick={() => handleRemoveField(setKeyFeatures, keyFeatures, index)} size='small'>
                    <DeleteIcon style={iconStyle} />
                  </IconButton>
                </Grid>
              </Grid>
            </motion.div>
          ))}
        </AnimatePresence>
        <Button
          startIcon={<AddIcon style={iconStyle} />}
          onClick={() => handleAddField(setKeyFeatures, keyFeatures)}
          variant='contained'
          sx={{ mt: 2 }}
        >
          Add Key Feature
        </Button>
      </Grid>

      {/* Pain Points Section */}
      <Grid item xs={12}>
        <Typography style={sectionTitleStyle}>Pain Points</Typography>
        <AnimatePresence>
          {painPoints.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'visible' }}
            >
              <Grid container spacing={2} alignItems='center' sx={{ mb: 2 }}>
                <Grid item xs={12} sm={6} md={6}>
                  <TextField
                    fullWidth
                    label={`Pain Point ${index + 1}`}
                    variant='outlined'
                    value={item.point}
                    onChange={e => handleFieldChange(setPainPoints, painPoints, index, 'point', e.target.value)}
                  />
                </Grid>

                <Grid item xs={10} sm={5}>
                  <FormControl fullWidth>
                    <InputLabel>Persona</InputLabel>
                    <Select
                      multiple
                      label='Persona'
                      value={item.personas}
                      onChange={e => handleFieldChange(setPainPoints, painPoints, index, 'personas', e.target.value)}
                      renderValue={selected => (
                        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                          {(selected as string[]).map((option, idx) => (
                            <Chip
                              key={generateChipId('painpoint', option, idx)}
                              variant='outlined'
                              label={option}
                              onDelete={() => handleDelete(index, option)}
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
                  <IconButton onClick={() => handleRemoveField(setPainPoints, painPoints, index)} size='small'>
                    <DeleteIcon style={iconStyle} />
                  </IconButton>
                </Grid>
              </Grid>
            </motion.div>
          ))}
        </AnimatePresence>
        <Button
          startIcon={<AddIcon style={iconStyle} />}
          onClick={() => handleAddField(setPainPoints, painPoints)}
          variant='contained'
          sx={{ mt: 2 }}
        >
          Add Pain Point
        </Button>
      </Grid>

      {/* Proof Points Section */}
      <Grid item xs={12}>
        <Typography style={sectionTitleStyle}>Proof Points</Typography>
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
                <Grid item xs={12} sm={6} md={6}>
                  <TextField
                    fullWidth
                    label={`Proof Point ${index + 1}`}
                    variant='outlined'
                    value={item.proof}
                    onChange={e => handleFieldChange(setProofPoints, proofPoints, index, 'proof', e.target.value)}
                  />
                </Grid>

                <Grid item xs={10} sm={5}>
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
                              onDelete={() => handleDelete(index, option)}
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
