import React, { useState, useEffect } from 'react'
import {
  Typography,
  Box,
  FormControlLabel,
  Checkbox,
  FormGroup,
  Grid,
  Button,
  Select,
  MenuItem,
  FormControl,
  useTheme,
  Paper,
  IconButton,
  TextField,
  Tooltip
} from '@mui/material'
import { motion, AnimatePresence } from 'framer-motion'
import { IoAdd, IoClose } from 'react-icons/io5'
import { Lock } from 'lucide-react'
import { SelectChangeEvent } from '@mui/material/Select'
import Chip from 'src/@core/components/mui/chip'
import { bg } from 'date-fns/locale'

const daysOfWeek = [
  { label: 'Mon', value: 'monday' },
  { label: 'Tue', value: 'tuesday' },
  { label: 'Wed', value: 'wednesday' },
  { label: 'Thu', value: 'thursday' },
  { label: 'Fri', value: 'friday' },
  { label: 'Sat', value: 'saturday' },
  { label: 'Sun', value: 'sunday' }
]

const timeRanges = [
  { label: '8am to 11am', value: '8am-11am' },
  { label: '11am to 2pm', value: '11am-2pm' },
  { label: '2pm to 5pm', value: '2pm-5pm' },
  { label: '5pm to 8pm', value: '5pm-8pm' },
  { label: '8pm to 11pm', value: '8pm-11pm' }
]

const followUpOptions = [
  { label: 'After 1 day', value: 1 },
  { label: 'After 3 days', value: 3 },
  { label: 'After 7 days', value: 7 },
  { label: 'After 14 days', value: 14 }
]

interface FollowUp {
  type: number | 'custom'
  customValue: string
}

interface CampaignSettings {
  dayOfWeek: string[]
  timeRange: string
  includeHolidays: boolean
  followups: FollowUp[]
}

interface Step3Props {
  campaignData: any
  onUpdate: (data: Partial<{ campaignSettings: CampaignSettings }>) => void
}

export const ComingSoonOverlay: React.FC<{ message: string }> = ({ message }) => {
  const theme = useTheme()
  return (
    <Box
      sx={{
        position: 'absolute',
        top: 50,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(255, 255, 255, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 5
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          backgroundColor: theme.palette.primary.main,
          color: theme.palette.primary.contrastText
        }}
      >
        <Box display='flex' alignItems='center'>
          <Lock />
          <Typography variant='body2' color={theme.palette.primary.contrastText} sx={{ ml: 1, p: '8px' }}>
            {message}
          </Typography>
        </Box>
      </Paper>
    </Box>
  )
}

const Step3: React.FC<Step3Props> = ({ campaignData, onUpdate }) => {
  const theme = useTheme()
  const [selectedDays, setSelectedDays] = useState<string[]>(campaignData.campaignSettings.dayOfWeek || [])
  const [includeHolidays, setIncludeHolidays] = useState(campaignData.campaignSettings.includeHolidays || false)
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>(campaignData.campaignSettings.timeRange || '')
  const [followUps, setFollowUps] = useState<Array<FollowUp>>(campaignData.campaignSettings.followups || [])

  useEffect(() => {
    // Update the parent component whenever local state changes
    onUpdate({
      campaignSettings: {
        dayOfWeek: selectedDays,
        timeRange: selectedTimeRange,
        includeHolidays: includeHolidays,
        followups: followUps
      }
    })
  }, [selectedDays, selectedTimeRange, includeHolidays, followUps])

  const handleDayToggle = (day: string) => {
    setSelectedDays(prev => (prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]))
  }

  const handleTimeRangeChange = (event: SelectChangeEvent<string>) => {
    setSelectedTimeRange(event.target.value as string)
  }

  const handleAddFollowUp = () => {
    if (followUps.length < 2) {
      setFollowUps([...followUps, { type: 1, customValue: '' }])
    }
  }

  const handleRemoveFollowUp = (index: number) => {
    setFollowUps(followUps.filter((_, i) => i !== index))
  }

  const handleFollowUpChange = (index: number, value: number | 'custom') => {
    const newFollowUps = [...followUps]
    if (value === 'custom') {
      newFollowUps[index] = { type: 'custom', customValue: '' }
    } else {
      newFollowUps[index] = { type: value, customValue: '' }
    }
    setFollowUps(newFollowUps)
  }

  const handleCustomValueChange = (index: number, value: string) => {
    const newFollowUps = [...followUps]
    newFollowUps[index].customValue = value
    setFollowUps(newFollowUps)
  }

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <Typography variant='h6' sx={{ mb: 2, color: theme.palette.primary.main, fontWeight: 'bold' }}>
      {children}
    </Typography>
  )

  //  const ComingSoonOverlay: React.FC<{ message: string }> = ({ message }) => (
  //   <Box
  //     sx={{
  //       position: 'absolute',
  //       top: 50,
  //       left: 0,
  //       right: 0,
  //       bottom: 0,
  //       backgroundColor: 'rgba(255, 255, 255, 0.7)',
  //       display: 'flex',
  //       alignItems: 'center',
  //       justifyContent: 'center',
  //       zIndex: 1
  //     }}
  //   >
  //     <Paper
  //       elevation={3}
  //       sx={{
  //         p: 2,
  //         display: 'flex',
  //         alignItems: 'center',
  //         backgroundColor: theme.palette.primary.main,
  //         color: theme.palette.primary.contrastText
  //       }}
  //     >
  //       <Box display='flex' alignItems='center'>
  //         <Lock />
  //         <Typography variant='body2' color={theme.palette.primary.contrastText} sx={{ ml: 1 }}>
  //           {message}
  //         </Typography>
  //       </Box>
  //     </Paper>
  //   </Box>
  // )

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Box sx={{ mb: 4 }}>
        <SectionTitle>Scheduling</SectionTitle>

        <Typography sx={{ mb: 2 }}>Select the days of the week for your campaign schedule:</Typography>

        <Grid container spacing={1} sx={{ mb: 3 }}>
          {daysOfWeek.map(day => (
            <Grid item key={day.value}>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Chip
                  label={day.label}
                  clickable
                  onClick={() => handleDayToggle(day.value)}
                  sx={{
                    borderColor: theme.palette.primary.main,
                    color: selectedDays.includes(day.value)
                      ? theme.palette.primary.contrastText
                      : theme.palette.primary.main,
                    backgroundColor: selectedDays.includes(day.value)
                      ? theme.palette.primary.main
                      : theme.palette.primary.light + '20',
                    '&:hover': {
                      backgroundColor: selectedDays.includes(day.value)
                        ? theme.palette.primary.dark
                        : theme.palette.primary.light + '40'
                    }
                  }}
                />
              </motion.div>
            </Grid>
          ))}
        </Grid>

        <Typography sx={{ mb: 2 }}>Select time ranges:</Typography>

        <FormControl fullWidth sx={{ mb: 3 }}>
          <Select
            value={selectedTimeRange}
            onChange={handleTimeRangeChange}
            displayEmpty
            sx={{
              color: theme.palette.primary.main,
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: theme.palette.primary.main
              },
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: theme.palette.primary.main
              },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: theme.palette.primary.main
              }
            }}
          >
            <MenuItem value='' disabled>
              Select a time range
            </MenuItem>
            {timeRanges.map(range => (
              <MenuItem key={range.value} value={range.value}>
                {range.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormGroup sx={{ mb: 4 }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={includeHolidays}
                onChange={() => setIncludeHolidays((prev: any) => !prev)}
                color='primary'
              />
            }
            label='Include public holidays in schedule'
          />
        </FormGroup>

        <Box sx={{ mb: 0, position: 'relative' }}>
          <SectionTitle>Follow-up Schedule</SectionTitle>

          <Box sx={{ position: 'relative', minHeight: '0px' }}>
            <AnimatePresence>
              {followUps.map((followUp, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: -20, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.8, transition: { duration: 0.2 } }}
                  transition={{
                    duration: 0.3,
                    type: 'spring',
                    stiffness: 500,
                    damping: 25
                  }}
                >
                  <Paper
                    elevation={3}
                    sx={{
                      p: 2,
                      mb: 2,
                      display: 'flex',
                      alignItems: 'center',
                      background: theme.palette.primary.main,
                      color: theme.palette.primary.contrastText,
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                  >
                    <Typography variant='body1' sx={{ flexGrow: 1, zIndex: 1 }}>
                      Follow-up {index + 1}
                    </Typography>
                    <FormControl sx={{ minWidth: 120, mr: 2, zIndex: 1 }}>
                      <Select
                        value={followUp.type}
                        onChange={e => handleFollowUpChange(index, e.target.value as number | 'custom')}
                        sx={{
                          color: theme.palette.primary.contrastText,
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: theme.palette.primary.contrastText
                          },
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: theme.palette.primary.contrastText
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: theme.palette.primary.contrastText
                          }
                        }}
                      >
                        {followUpOptions.map(option => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    {followUp.type === 'custom' && (
                      <TextField
                        type='number'
                        value={followUp.customValue}
                        onChange={e => handleCustomValueChange(index, e.target.value)}
                        sx={{
                          width: 80,
                          mr: 2,
                          input: { color: theme.palette.primary.contrastText },
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: theme.palette.primary.contrastText
                          }
                        }}
                        InputProps={{
                          endAdornment: <Typography sx={{ color: theme.palette.primary.contrastText }}>days</Typography>
                        }}
                      />
                    )}
                    <IconButton
                      onClick={() => handleRemoveFollowUp(index)}
                      sx={{
                        color: theme.palette.error.main,
                        bgcolor: 'rgba(255,255,255,0.3)',
                        '&:hover': {
                          bgcolor: 'rgba(255,255,255,0.5)'
                        },
                        zIndex: 1
                      }}
                    >
                      <IoClose />
                    </IconButton>
                  </Paper>
                </motion.div>
              ))}
            </AnimatePresence>
          </Box>

          <motion.div
            initial={false}
            animate={{
              y: followUps.length ? 20 : 0,
              opacity: followUps.length < 2 ? 1 : 0,
              scale: followUps.length < 2 ? 1 : 0.8
            }}
            transition={{
              duration: 0.3,
              type: 'spring',
              stiffness: 500,
              damping: 25
            }}
          >
            {followUps.length < 2 && (
              <Button
                startIcon={<IoAdd />}
                onClick={handleAddFollowUp}
                variant='outlined'
                sx={{
                  mt: 1,
                  borderRadius: theme.shape.borderRadius,
                  borderColor: theme.palette.primary.main,
                  color: theme.palette.primary.main,
                  mb: 3,
                  '&:hover': {
                    borderColor: theme.palette.primary.dark,
                    color: theme.palette.primary.dark
                  }
                }}
              >
                Add Follow-Up
              </Button>
            )}
          </motion.div>
        </Box>

        <Box sx={{ position: 'relative', mb: 2 }}>
          <Tooltip title='Coming Soon' arrow>
            <FormControlLabel
              control={<Checkbox disabled checked={false} color='primary' />}
              label='Exclude selected leads'
              sx={{ filter: 'blur(2px)', opacity: 0.6 }}
            />
          </Tooltip>
          <ComingSoonOverlay message='Coming Soon' />
        </Box>
      </Box>
    </motion.div>
  )
}

export default Step3
