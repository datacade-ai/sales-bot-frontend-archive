// import React, { useState, useEffect, useRef } from 'react'
// import {
//   Typography,
//   RadioGroup,
//   FormControlLabel,
//   Radio,
//   Box,
//   Autocomplete,
//   TextField,
//   Chip,
//   Button,
//   IconButton,
//   useTheme,
//   Grid,
//   Collapse,
//   MenuItem
// } from '@mui/material'
// import { motion, AnimatePresence } from 'framer-motion'
// import { TiDelete } from 'react-icons/ti'
// import { IoAdd, IoSettingsOutline } from 'react-icons/io5'
// import allCountries from 'src/utils/countries' // Ensure this import path is correct

// // Options
// const customerOptions = ['B2B', 'Technology', 'Enterprise', 'Startups', 'E-commerce']
// const jobFunctionOptions = ['Marketing', 'Sales', 'Engineering', 'Human Resources', 'Finance']
// const seniorityOptions = ['Entry Level', 'Mid Level', 'Senior', 'Manager', 'Director', 'C-Suite']
// const employeeRangeOptions = ['1', '10', '20', '50', '100', '500', '1000', '5000', '10000', '50000', '100000+']
// const revenueRangeOptions = ['0', '1M', '10M', '50M', '100M', '500M', '1B', '5B', '10B', '50B', '100B+']

// interface Persona {
//   title: string
//   jobFunction: string[]
//   seniority: string[]
// }

// interface Step1Props {
//   campaignData: any
//   onUpdate: (data: Partial<any>) => void
// }

// const Step1: React.FC<Step1Props> = ({ campaignData, onUpdate }) => {
//   const theme = useTheme()

//   const [campaignName, setCampaignName] = useState<string>(campaignData.campaign.name || '')
//   const [productService, setProductService] = useState<'product' | 'service'>(
//     campaignData.campaignDetails.productService || 'product'
//   )
//   const [customerDescriptions, setCustomerDescriptions] = useState<string[]>(
//     campaignData.searchParameters.keywords || []
//   )
//   const [personas, setPersonas] = useState<Persona[]>(
//     campaignData.campaignDetails.personas.length > 0
//       ? campaignData.campaignDetails.personas
//       : [{ title: '', jobFunction: [], seniority: [] }]
//   )
//   const [employeeRangeMin, setEmployeeRangeMin] = useState<string>(
//     campaignData.searchParameters.employeeRange?.[0] || ''
//   )
//   const [employeeRangeMax, setEmployeeRangeMax] = useState<string>(
//     campaignData.searchParameters.employeeRange?.[1] || ''
//   )
//   const [revenueRangeMin, setRevenueRangeMin] = useState<string>(campaignData.searchParameters.revenueRange?.[0] || '')
//   const [revenueRangeMax, setRevenueRangeMax] = useState<string>(campaignData.searchParameters.revenueRange?.[1] || '')
//   const [targetCountries, setTargetCountries] = useState<string[]>(campaignData.searchParameters.locations || [])
//   const [showAdvanced, setShowAdvanced] = useState(false)
//   const [currentSection, setCurrentSection] = useState<string>('Target Companies')
//   const [targetCompanyProductService, setTargetCompanyProductService] = useState<'product' | 'service'>(
//     campaignData.campaignDetails.targetCompanyProductService || 'product'
//   )

//   const targetCompaniesRef = useRef<HTMLDivElement>(null)
//   const personasRef = useRef<HTMLDivElement>(null)
//   const advancedRef = useRef<HTMLDivElement>(null)

//   useEffect(() => {
//     const handleScroll = () => {
//       const scrollPosition = window.scrollY
//       if (advancedRef.current && scrollPosition >= advancedRef.current.offsetTop - 100) {
//         setCurrentSection('Advanced')
//       } else if (personasRef.current && scrollPosition >= personasRef.current.offsetTop - 100) {
//         setCurrentSection('Personas')
//       } else {
//         setCurrentSection('Target Companies')
//       }
//     }

//     window.addEventListener('scroll', handleScroll)
//     return () => window.removeEventListener('scroll', handleScroll)
//   }, [])

//   useEffect(() => {
//     let numEmployeesRange = { minimum: 0, maximum: 0 }
//     if (employeeRangeMin && employeeRangeMax) {
//       numEmployeesRange = {
//         minimum: parseInt(employeeRangeMin.replace(/\D/g, ''), 10),
//         maximum: employeeRangeMax.includes('+') ? Infinity : parseInt(employeeRangeMax.replace(/\D/g, ''), 10)
//       }
//     }

//     onUpdate({
//       campaign: {
//         name: campaignName
//       },
//       campaignDetails: {
//         productService: productService,
//         personas: personas,
//         targetCompanyProductService: targetCompanyProductService
//       },
//       searchParameters: {
//         keywords: customerDescriptions,
//         locations: targetCountries,
//         employeeRange: [employeeRangeMin, employeeRangeMax],
//         numEmployeesRange: numEmployeesRange,
//         revenueRange: [revenueRangeMin, revenueRangeMax]
//       }
//     })
//   }, [
//     campaignName,
//     productService,
//     customerDescriptions,
//     personas,
//     targetCountries,
//     employeeRangeMin,
//     employeeRangeMax,
//     revenueRangeMin,
//     revenueRangeMax,
//     targetCompanyProductService
//   ])

//   const handleAddPersona = () => {
//     setPersonas([...personas, { title: '', jobFunction: [], seniority: [] }])
//   }

//   const handleRemovePersona = (index: number) => {
//     setPersonas(personas.filter((_, i) => i !== index))
//   }

//   const handlePersonaChange = (index: number, field: keyof Persona, value: string | string[]) => {
//     const newPersonas = [...personas]
//     newPersonas[index] = { ...newPersonas[index], [field]: value }
//     setPersonas(newPersonas)
//   }

//   const toggleAdvancedSection = () => {
//     setShowAdvanced(!showAdvanced)
//   }

//   const generateChipId = (section: string, value: string, index: number) =>
//     `${section}-${value.replace(/\s+/g, '-').toLowerCase()}-${index}`

//   const SectionTitle = ({ children }: { children: React.ReactNode }) => (
//     <Typography variant='h6' gutterBottom sx={{ color: theme.palette.primary.main, fontWeight: 'bold', mt: 0, mb: 2 }}>
//       {children}
//     </Typography>
//   )

//   const filterOptions = (options: string[], minValue: string) => {
//     const minValueNum = parseInt(minValue.replace(/\D/g, ''), 10)
//     return options.filter(option => {
//       const optionNum = parseInt(option.replace(/\D/g, ''), 10)
//       return optionNum >= minValueNum
//     })
//   }

//   const renderRangeDropdown = (label: string, value: string, setValue: (value: string) => void, options: string[]) => (
//     <TextField
//       select
//       fullWidth
//       label={label}
//       value={value}
//       onChange={e => setValue(e.target.value)}
//       SelectProps={{
//         renderValue: selected => (
//           <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
//             {selected ? (
//               <Chip
//                 key={selected as string}
//                 label={selected as string}
//                 onDelete={() => setValue('')}
//                 onMouseDown={event => {
//                   event.stopPropagation()
//                 }}
//                 sx={{
//                   borderColor: theme.palette.primary.main,
//                   color: theme.palette.primary.main,
//                   '& .MuiChip-deleteIcon': {
//                     color: theme.palette.primary.main
//                   }
//                 }}
//               />
//             ) : (
//               <em>Select {label}</em>
//             )}
//           </Box>
//         )
//       }}
//     >
//       {options.map(option => (
//         <MenuItem key={option} value={option}>
//           {option}
//         </MenuItem>
//       ))}
//     </TextField>
//   )

//   return (
//     <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
//       <Box ref={targetCompaniesRef} sx={{ mb: 5, mt: 10, textAlign: 'center' }}>
//         <SectionTitle>Campaign Name</SectionTitle>
//         <TextField
//           fullWidth
//           label='Campaign Name'
//           value={campaignName}
//           onChange={e => setCampaignName(e.target.value)}
//           sx={{ mb: 10 }}
//         />
//         <Typography sx={{ mb: 10 }}>
//           Which of the following best describes what <strong>Your </strong>company provides?
//         </Typography>
//         <RadioGroup
//           value={campaignData.campaignDetails.productService}
//           onChange={e =>
//             onUpdate({ campaignDetails: { ...campaignData.campaignDetails, productService: e.target.value } })
//           }
//         >
//           <Grid container spacing={2}>
//             {[
//               { label: 'Services', value: 'service' },
//               { label: 'Product', value: 'product' }
//             ].map(option => (
//               <Grid item xs={12} sm={6} key={option.value} sx={{ mb: 5 }}>
//                 <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
//                   <FormControlLabel
//                     value={option.value}
//                     control={<Radio sx={{ display: 'none' }} />}
//                     sx={{
//                       display: 'flex',
//                       justifyContent: 'center'
//                     }}
//                     label={
//                       <Box
//                         sx={{
//                           border: '2px solid',
//                           borderColor:
//                             campaignData.campaignDetails.productService === option.value
//                               ? theme.palette.primary.main
//                               : theme.palette.grey[300],
//                           borderRadius: 2,
//                           p: 3,
//                           textAlign: 'center',
//                           cursor: 'pointer',
//                           bgcolor:
//                             campaignData.campaignDetails.productService === option.value
//                               ? theme.palette.action.hover
//                               : 'background.paper',
//                           transition: 'border-color 0.3s, background-color 0.3s',
//                           '&:hover': {
//                             borderColor: theme.palette.primary.main,
//                             bgcolor: theme.palette.action.hover
//                           }
//                         }}
//                       >
//                         <Typography variant='h6' sx={{ fontWeight: 'bold' }}>
//                           {option.label}
//                         </Typography>
//                         <Typography variant='body2' color='text.secondary'>
//                           {option.label === 'Services' ? 'Web Development, Agencies' : 'Software Companies, FMCG'}
//                         </Typography>
//                       </Box>
//                     }
//                     labelPlacement='bottom'
//                   />
//                 </motion.div>
//               </Grid>
//             ))}
//           </Grid>
//         </RadioGroup>

//         <SectionTitle>Target Companies</SectionTitle>

//         <Typography sx={{ mb: 10 }}>
//           Which of the following best describes what your <strong>target companies</strong> provide?
//         </Typography>
//         <RadioGroup
//           value={targetCompanyProductService}
//           onChange={e => setTargetCompanyProductService(e.target.value as 'product' | 'service')}
//         >
//           <Grid container spacing={2}>
//             {[
//               { label: 'Services', value: 'service' },
//               { label: 'Product', value: 'product' }
//             ].map(option => (
//               <Grid item xs={12} sm={6} key={option.value} sx={{ mb: 10 }}>
//                 <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
//                   <FormControlLabel
//                     value={option.value}
//                     control={<Radio sx={{ display: 'none' }} />}
//                     sx={{
//                       display: 'flex',
//                       justifyContent: 'center'
//                     }}
//                     label={
//                       <Box
//                         sx={{
//                           border: '2px solid',
//                           borderColor:
//                             targetCompanyProductService === option.value
//                               ? theme.palette.primary.main
//                               : theme.palette.grey[300],
//                           borderRadius: 2,
//                           p: 3,
//                           textAlign: 'center',
//                           cursor: 'pointer',
//                           bgcolor:
//                             targetCompanyProductService === option.value
//                               ? theme.palette.action.hover
//                               : 'background.paper',
//                           transition: 'border-color 0.3s, background-color 0.3s',
//                           '&:hover': {
//                             borderColor: theme.palette.primary.main,
//                             bgcolor: theme.palette.action.hover
//                           }
//                         }}
//                       >
//                         <Typography variant='h6' sx={{ fontWeight: 'bold' }}>
//                           {option.label}
//                         </Typography>
//                         <Typography variant='body2' color='text.secondary'>
//                           {option.label === 'Services' ? 'Web Development, Agencies' : 'Software Companies, FMCG'}
//                         </Typography>
//                       </Box>
//                     }
//                     labelPlacement='bottom'
//                   />
//                 </motion.div>
//               </Grid>
//             ))}
//           </Grid>
//         </RadioGroup>

//         <Typography sx={{ mt: 4, mb: 2 }}>Which Keywords best describes your target companies?</Typography>
//         <Autocomplete
//           multiple
//           freeSolo
//           options={customerOptions}
//           value={customerDescriptions}
//           onChange={(_, newValue) => setCustomerDescriptions(newValue)}
//           renderTags={(value: string[], getTagProps) =>
//             value.map((option: string, index: number) => {
//               const { key, ...tagProps } = getTagProps({ index })
//               return (
//                 <Chip
//                   key={key}
//                   {...tagProps}
//                   variant='outlined'
//                   label={option}
//                   sx={{
//                     borderColor: theme.palette.primary.main,
//                     color: theme.palette.primary.main,
//                     '& .MuiChip-deleteIcon': {
//                       color: theme.palette.primary.main
//                     }
//                   }}
//                 />
//               )
//             })
//           }
//           renderInput={params => (
//             <TextField
//               {...params}
//               sx={{ mb: 5 }}
//               variant='outlined'
//               label='Target Company Descriptions'
//               placeholder={customerDescriptions.length ? '' : 'Enter target company descriptions'}
//             />
//           )}
//         />

//         <Typography sx={{ mb: 2 }}>Specify the employee range for target companies.</Typography>
//         <Grid container spacing={2} sx={{ mb: 5 }}>
//           <Grid item xs={6}>
//             {renderRangeDropdown('Minimum Employees', employeeRangeMin, setEmployeeRangeMin, employeeRangeOptions)}
//           </Grid>
//           <Grid item xs={6}>
//             {renderRangeDropdown('Maximum Employees', employeeRangeMax, setEmployeeRangeMax, employeeRangeOptions)}
//           </Grid>
//         </Grid>

//         <Typography sx={{ mt: 4, mb: 2 }}>Specify the revenue range for target companies.</Typography>
//         <Grid container spacing={2} sx={{ mb: 5 }}>
//           <Grid item xs={6}>
//             {renderRangeDropdown('Minimum Revenue', revenueRangeMin, setRevenueRangeMin, revenueRangeOptions)}
//           </Grid>
//           <Grid item xs={6}>
//             {renderRangeDropdown('Maximum Revenue', revenueRangeMax, setRevenueRangeMax, revenueRangeOptions)}
//           </Grid>
//         </Grid>

//         <Typography sx={{ mb: 2 }}>Which geographical locations do you want to target in this campaign?</Typography>
//         <Autocomplete
//           multiple
//           options={allCountries}
//           value={targetCountries}
//           onChange={(_, newValue) => setTargetCountries(newValue as string[])}
//           renderTags={(value: string[], getTagProps) =>
//             value.map((option: string, index: number) => {
//               const { key, ...tagProps } = getTagProps({ index })
//               return (
//                 <Chip
//                   key={key}
//                   {...tagProps}
//                   variant='outlined'
//                   label={option}
//                   sx={{
//                     borderColor: theme.palette.primary.main,
//                     color: theme.palette.primary.main,
//                     '& .MuiChip-deleteIcon': {
//                       color: theme.palette.primary.main
//                     }
//                   }}
//                 />
//               )
//             })
//           }
//           renderInput={params => (
//             <TextField
//               {...params}
//               variant='outlined'
//               label='Target Countries'
//               sx={{ mb: 5 }}
//               placeholder={targetCountries.length ? '' : 'Select target countries'}
//               InputLabelProps={{ shrink: true }} // Ensure label stays on top
//             />
//           )}
//         />
//       </Box>

//       <Box ref={personasRef} sx={{ mb: 5 }}>
//         <SectionTitle>Personas</SectionTitle>
//         <AnimatePresence>
//           {personas.map((persona, personaIndex) => (
//             <motion.div
//               key={`persona-${personaIndex}`}
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               exit={{ opacity: 0, y: -20 }}
//               transition={{ duration: 0.3 }}
//             >
//               <Box
//                 sx={{
//                   mb: 3,
//                   p: 3,
//                   border: '1px solid',
//                   borderColor: theme.palette.primary.light,
//                   borderRadius: 2,
//                   bgcolor: theme.palette.background.paper
//                 }}
//               >
//                 <Box display='flex' justifyContent='space-between' alignItems='center' mb={2}>
//                   <Typography variant='subtitle1' sx={{ fontWeight: 'bold' }}>
//                     Persona {personaIndex + 1}
//                   </Typography>
//                   {personaIndex > 0 && (
//                     <IconButton onClick={() => handleRemovePersona(personaIndex)} size='medium'>
//                       <TiDelete />
//                     </IconButton>
//                   )}
//                 </Box>
//                 <TextField
//                   fullWidth
//                   label='Title'
//                   value={persona.title}
//                   onChange={e => handlePersonaChange(personaIndex, 'title', e.target.value)}
//                   sx={{ mb: 2 }}
//                 />
//                 <Autocomplete
//                   multiple
//                   freeSolo
//                   options={jobFunctionOptions}
//                   value={persona.jobFunction}
//                   onChange={(_, newValue) => handlePersonaChange(personaIndex, 'jobFunction', newValue as string[])}
//                   renderTags={(value: string[], getTagProps) =>
//                     value.map((option: string, index: number) => {
//                       const { key, ...tagProps } = getTagProps({ index })
//                       return (
//                         <Chip
//                           key={key}
//                           {...tagProps}
//                           variant='outlined'
//                           label={option}
//                           sx={{
//                             borderColor: theme.palette.primary.main,
//                             color: theme.palette.primary.main,
//                             '& .MuiChip-deleteIcon': {
//                               color: theme.palette.primary.main
//                             }
//                           }}
//                         />
//                       )
//                     })
//                   }
//                   renderInput={params => (
//                     <TextField
//                       {...params}
//                       label='Job Functions'
//                       variant='outlined'
//                       placeholder={persona.jobFunction.length ? '' : 'Select Job Functions'}
//                     />
//                   )}
//                   sx={{ mb: 2 }}
//                 />
//                 <Autocomplete
//                   multiple
//                   freeSolo
//                   options={seniorityOptions}
//                   value={persona.seniority}
//                   onChange={(_, newValue) => handlePersonaChange(personaIndex, 'seniority', newValue as string[])}
//                   renderTags={(value: string[], getTagProps) =>
//                     value.map((option: string, index: number) => {
//                       const { key, ...tagProps } = getTagProps({ index })
//                       return (
//                         <Chip
//                           key={key}
//                           {...tagProps}
//                           variant='outlined'
//                           label={option}
//                           sx={{
//                             borderColor: theme.palette.primary.main,
//                             color: theme.palette.primary.main,
//                             '& .MuiChip-deleteIcon': {
//                               color: theme.palette.primary.main
//                             }
//                           }}
//                         />
//                       )
//                     })
//                   }
//                   renderInput={params => (
//                     <TextField
//                       {...params}
//                       label='Seniority'
//                       variant='outlined'
//                       placeholder={persona.seniority.length ? '' : 'Select Seniority'}
//                     />
//                   )}
//                 />
//               </Box>
//             </motion.div>
//           ))}
//         </AnimatePresence>
//         <Button variant='contained' startIcon={<IoAdd />} onClick={handleAddPersona} sx={{ mt: 2 }}>
//           Add Persona
//         </Button>
//       </Box>

//       <Box ref={advancedRef} sx={{ mb: 5 }}>
//         <Button variant='outlined' startIcon={<IoSettingsOutline />} onClick={toggleAdvancedSection} disabled>
//           Advanced ICP
//         </Button>
//         <Chip label='soon' sx={{ marginLeft: '10px' }} />
//         <Collapse in={showAdvanced}>
//           <Box
//             sx={{
//               mt: 2,
//               p: 3,
//               border: '1px solid',
//               borderColor: theme.palette.primary.light,
//               borderRadius: 2
//             }}
//           >
//             <Typography variant='body1' sx={{ mb: 2, fontWeight: 'bold' }}>
//               Advanced Sorcery
//             </Typography>
//             <Typography variant='body2' sx={{ mb: 2 }}>
//               Coming Soon
//             </Typography>
//             <TextField fullWidth label='Magic Control 1' value='Abra Kadabra' disabled sx={{ mb: 2 }} />
//           </Box>
//         </Collapse>
//       </Box>
//     </motion.div>
//   )
// }

// export default Step1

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
  MenuItem
} from '@mui/material'
import { motion, AnimatePresence } from 'framer-motion'
import { TiDelete } from 'react-icons/ti'
import { IoAdd, IoSettingsOutline } from 'react-icons/io5'
import allCountries from 'src/utils/countries' // Ensure this import path is correct

import { styled, keyframes } from '@mui/system'
import SmartToyIcon from '@mui/icons-material/SmartToy'

// Options
const customerOptions = ['B2B', 'Technology', 'Enterprise', 'Startups', 'E-commerce']
const jobFunctionOptions = ['Marketing', 'Sales', 'Engineering', 'Human Resources', 'Finance']
const seniorityOptions = ['Entry Level', 'Mid Level', 'Senior', 'Manager', 'Director', 'C-Suite']
const employeeRangeOptions = ['1', '10', '20', '50', '100', '500', '1000', '5000', '10000', '50000', '100000+']
const revenueRangeOptions = ['0', '1M', '10M', '50M', '100M', '500M', '1B', '5B', '10B', '50B', '100B+']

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
  background: selected ? 'linear-gradient(45deg, #301934, #825AC9, #301934)' : theme.palette.background.paper,
  backgroundSize: '300% 300%',
  animation: selected ? `${gradientAnimation} 6s ease infinite` : 'none',
  border: '2px solid',
  borderColor: selected ? theme.palette.primary.main : theme.palette.grey[300],
  // Removed duplicate borderRadius
  // padding: theme.spacing(3),
  padding: '10px 20px',
  textAlign: 'center',
  cursor: 'pointer',
  transition: 'border-color 0.3s, background-color 0.3s',
  '&:hover': {
    borderColor: theme.palette.primary.main,
    backgroundColor: selected ? theme.palette.action.hover : theme.palette.action.hover
  },
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '25px', // Keep this one
  color: selected ? '#FFF' : theme.palette.text.primary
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
  const [employeeRangeMin, setEmployeeRangeMin] = useState<string>(
    campaignData.searchParameters.employeeRange?.[0] || ''
  )
  const [employeeRangeMax, setEmployeeRangeMax] = useState<string>(
    campaignData.searchParameters.employeeRange?.[1] || ''
  )
  const [revenueRangeMin, setRevenueRangeMin] = useState<string>(campaignData.searchParameters.revenueRange?.[0] || '')
  const [revenueRangeMax, setRevenueRangeMax] = useState<string>(campaignData.searchParameters.revenueRange?.[1] || '')
  const [targetCountries, setTargetCountries] = useState<string[]>(campaignData.searchParameters.locations || [])
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [currentSection, setCurrentSection] = useState<string>('Target Companies')
  const [targetCompanyProductService, setTargetCompanyProductService] = useState<'product' | 'service'>(
    campaignData.campaignDetails.targetCompanyProductService || 'product'
  )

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
    if (employeeRangeMin && employeeRangeMax) {
      numEmployeesRange = {
        minimum: parseInt(employeeRangeMin.replace(/\D/g, ''), 10),
        maximum: employeeRangeMax.includes('+') ? Infinity : parseInt(employeeRangeMax.replace(/\D/g, ''), 10)
      }
    }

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
        keywords: customerDescriptions,
        locations: targetCountries,
        employeeRange: [employeeRangeMin, employeeRangeMax],
        numEmployeesRange: numEmployeesRange,
        revenueRange: [revenueRangeMin, revenueRangeMax]
      }
    })
  }, [
    campaignName,
    productService,
    customerDescriptions,
    personas,
    targetCountries,
    employeeRangeMin,
    employeeRangeMax,
    revenueRangeMin,
    revenueRangeMax,
    targetCompanyProductService
  ])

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
      label={label}
      value={value}
      onChange={e => setValue(e.target.value)}
      SelectProps={{
        renderValue: selected => (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {selected ? (
              <Chip
                key={selected as string}
                label={selected as string}
                onDelete={() => setValue('')}
                onMouseDown={event => {
                  event.stopPropagation()
                }}
                sx={{
                  borderColor: theme.palette.primary.main,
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

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Box ref={targetCompaniesRef} sx={{ mb: 5, mt: 10, textAlign: 'center' }}>
        <SectionTitle>Campaign Name</SectionTitle>
        <TextField
          fullWidth
          label='Campaign Name'
          value={campaignName}
          onChange={e => setCampaignName(e.target.value)}
          sx={{ mb: 10, width: '80%' }}
        />

        <SectionTitle>Target Companies</SectionTitle>

        <Typography sx={{ mb: 10 }}>
          Which of the following best describes what your <strong>target companies</strong> provide?
        </Typography>
        <RadioGroup
          value={targetCompanyProductService}
          onChange={e => setTargetCompanyProductService(e.target.value as 'product' | 'service')}
        >
          <Grid container spacing={2}>
            {[
              { label: 'Services', value: 'service' },
              { label: 'Product', value: 'product' }
            ].map(option => (
              <Grid item xs={12} sm={6} key={option.value} sx={{ mb: 10 }}>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                  <FormControlLabel
                    value={option.value}
                    control={<Radio sx={{ display: 'none' }} />}
                    sx={{
                      display: 'flex',
                      justifyContent: 'center'
                    }}
                    label={
                      <StyledRadioCard selected={targetCompanyProductService === option.value}>
                        <Typography variant='h6' color={'inherit'}>
                          {option.label}
                        </Typography>
                        <Typography variant='body2' color='inherit'>
                          {/* <Typography variant='body2' color=''> */}
                          {option.label === 'Services' ? 'Web Development, Agencies' : 'Software Companies, FMCG'}
                        </Typography>
                      </StyledRadioCard>
                    }
                    labelPlacement='bottom'
                  />
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </RadioGroup>
        <Typography sx={{ mb: 10 }}>
          Which of the following best describes what <strong>Your </strong>company provides?
        </Typography>
        <RadioGroup
          value={campaignData.campaignDetails.productService}
          onChange={e =>
            onUpdate({ campaignDetails: { ...campaignData.campaignDetails, productService: e.target.value } })
          }
        >
          <Grid container spacing={2}>
            {[
              { label: 'Services', value: 'service' },
              { label: 'Product', value: 'product' }
            ].map(option => (
              <Grid item xs={12} sm={6} key={option.value} sx={{ mb: 5 }}>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                  <FormControlLabel
                    value={option.value}
                    control={<Radio sx={{ display: 'none' }} />}
                    sx={{
                      display: 'flex',
                      justifyContent: 'center'
                    }}
                    label={
                      <StyledRadioCard selected={campaignData.campaignDetails.productService === option.value}>
                        <Typography variant='h6' color='inherit' sx={{ fontWeight: 'bold' }}>
                          {option.label}
                        </Typography>
                        <Typography variant='body2' color='inherit'>
                          {option.label === 'Services' ? 'Web Development, Agencies' : 'Software Companies, FMCG'}
                        </Typography>
                      </StyledRadioCard>
                    }
                    labelPlacement='bottom'
                  />
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </RadioGroup>

        <Typography sx={{ mt: 4, mb: 2 }}>Which Keywords best describes your target companies?</Typography>
        <Autocomplete
          multiple
          freeSolo
          options={customerOptions}
          value={customerDescriptions}
          onChange={(_, newValue) => setCustomerDescriptions(newValue)}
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
              sx={{ mb: 5, width: '80%' }}
              variant='outlined'
              label='Target Company Descriptions'
              placeholder={customerDescriptions.length ? '' : 'Enter target company descriptions'}
            />
          )}
        />

        <Typography sx={{ mb: 2 }}>Specify the employee range for target companies.</Typography>
        <Grid container spacing={2} sx={{ mb: 5, display: 'flex', justifyContent: 'center' }}>
          <Grid item xs={4}>
            {renderRangeDropdown('Minimum Employees', employeeRangeMin, setEmployeeRangeMin, employeeRangeOptions)}
          </Grid>
          <Grid item xs={4}>
            {renderRangeDropdown('Maximum Employees', employeeRangeMax, setEmployeeRangeMax, employeeRangeOptions)}
          </Grid>
        </Grid>

        <Typography sx={{ mt: 4, mb: 2 }}>Specify the revenue range for target companies.</Typography>
        <Grid container spacing={2} sx={{ mb: 5, display: 'flex', justifyContent: 'center' }}>
          <Grid item xs={4}>
            {renderRangeDropdown('Minimum Revenue', revenueRangeMin, setRevenueRangeMin, revenueRangeOptions)}
          </Grid>
          <Grid item xs={4}>
            {renderRangeDropdown('Maximum Revenue', revenueRangeMax, setRevenueRangeMax, revenueRangeOptions)}
          </Grid>
        </Grid>

        <Typography sx={{ mb: 2 }}>Which geographical locations do you want to target in this campaign?</Typography>
        <Autocomplete
          multiple
          options={allCountries}
          value={targetCountries}
          sx={{ margin: '0 auto', width: '80%' }}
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
              sx={{ mb: 5 }}
              placeholder={targetCountries.length ? '' : 'Select target countries'}
              InputLabelProps={{ shrink: true }} // Ensure label stays on top
            />
          )}
        />
      </Box>

      <Box ref={personasRef} sx={{ mb: 5, width: '80%', mx: 'auto', textAlign: 'center' }}>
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
                      {/* // <IconButton onClick={() => handleRemovePersona(personaIndex)} size='small'> */}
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

      <Box ref={advancedRef} sx={{ mb: 5, mx: 'auto', textAlign: 'center' }}>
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
