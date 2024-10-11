import React, { useState, useEffect } from 'react'
import {
  Box,
  Paper,
  Typography,
  TextField,
  Grid,
  Chip,
  Button,
  IconButton,
  FormControl,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Tooltip,
  SelectChangeEvent,
  Popover,
  List,
  ListItem,
  ListItemButton
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { motion, AnimatePresence } from 'framer-motion'
import { IoAdd, IoClose, IoTimeOutline } from 'react-icons/io5'

const daysOfWeek = [
  { label: 'Monday', value: 'monday' },
  { label: 'Tuesday', value: 'tuesday' },
  { label: 'Wednesday', value: 'wednesday' },
  { label: 'Thursday', value: 'thursday' },
  { label: 'Friday', value: 'friday' },
  { label: 'Saturday', value: 'saturday' },
  { label: 'Sunday', value: 'sunday' }
]

interface FollowUp {
  type: number | 'custom'
  customValue: string
}

interface Step3Props {
  campaignData: any
  onUpdate: (data: Partial<any>) => void
}

const Step3: React.FC<Step3Props> = ({ campaignData, onUpdate }) => {
  const theme = useTheme()
  const [selectedDays, setSelectedDays] = useState<string[]>(
    campaignData.campaignSettings?.dayOfWeek || ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
  )
  const [includeHolidays, setIncludeHolidays] = useState(campaignData.campaignSettings?.includeHolidays || false)
  const [selectedTimeRangeStart, setSelectedTimeRangeStart] = useState<Date | null>(
    campaignData.campaignSettings?.timeRangeStart
      ? new Date(`1970-01-01T${campaignData.campaignSettings.timeRangeStart}:00`)
      : null
  )
  const [selectedTimeRangeEnd, setSelectedTimeRangeEnd] = useState<Date | null>(
    campaignData.campaignSettings?.timeRangeEnd
      ? new Date(`1970-01-01T${campaignData.campaignSettings.timeRangeEnd}:00`)
      : null
  )
  const [followUps, setFollowUps] = useState<Array<FollowUp>>(
    campaignData.campaignSettings?.followups && campaignData.campaignSettings.followups.length > 0
      ? campaignData.campaignSettings.followups
      : [
          { type: 1, customValue: '' },
          { type: 3, customValue: '' }
        ]
  )
  const [purpose, setPurpose] = useState<string>(campaignData.campaignDetails?.purpose || '')

  useEffect(() => {
    // Update parent component with current state
    onUpdate({
      campaignSettings: {
        dayOfWeek: selectedDays,
        allowSendingFrom: selectedTimeRangeStart ? selectedTimeRangeStart.toTimeString().slice(0, 5) : '',
        allowSendingTo: selectedTimeRangeEnd ? selectedTimeRangeEnd.toTimeString().slice(0, 5) : '',
        includeHolidays: includeHolidays,
        followups: followUps
      },
      campaignDetails: {
        purpose: purpose
      }
    })
  }, [selectedDays, selectedTimeRangeStart, selectedTimeRangeEnd, includeHolidays, followUps, purpose])

  const handleDayToggle = (day: string) => {
    setSelectedDays(prev => (prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]))
  }

  const handleTimeRangeStartChange = (date: Date | null) => {
    setSelectedTimeRangeStart(date)
  }

  const handleTimeRangeEndChange = (date: Date | null) => {
    setSelectedTimeRangeEnd(date)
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

  const followUpOptions = [
    { label: 'After 1 day', value: 1 },
    { label: 'After 3 days', value: 3 },
    { label: 'After 7 days', value: 7 },
    { label: 'After 14 days', value: 14 }
  ]

  const DigitalClock = ({
    value,
    onChange,
    label
  }: {
    value: Date | null
    onChange: (date: Date | null) => void
    label: string
  }) => {
    const theme = useTheme()
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
    const [tempTime, setTempTime] = useState<string>(value ? value.toTimeString().slice(0, 5) : '')
    const [tempPeriod, setTempPeriod] = useState<'AM' | 'PM'>(value && value.getHours() >= 12 ? 'PM' : 'AM')

    useEffect(() => {
      if (value) {
        setTempTime(value.toTimeString().slice(0, 5))
        setTempPeriod(value.getHours() >= 12 ? 'PM' : 'AM')
      }
    }, [value])

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
      setAnchorEl(event.currentTarget)
    }

    const handleClose = () => {
      setAnchorEl(null)
    }

    const handleTimeChange = (newTime: string) => {
      setTempTime(newTime)
    }

    const handlePeriodChange = (newPeriod: 'AM' | 'PM') => {
      setTempPeriod(newPeriod)
    }

    const handleApply = () => {
      const [hours, minutes] = tempTime.split(':')
      let newHours = parseInt(hours)
      if (tempPeriod === 'PM' && newHours !== 12) {
        newHours += 12
      } else if (tempPeriod === 'AM' && newHours === 12) {
        newHours = 0
      }
      const newDate = new Date()
      newDate.setHours(newHours, parseInt(minutes))
      onChange(newDate)
      handleClose()
    }

    const open = Boolean(anchorEl)

    const timePickerAnimation = {
      initial: { opacity: 0, scale: 0.9 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 0.9 },
      transition: { duration: 0.2 }
    }

    return (
      <Box>
        <Typography variant='subtitle2' sx={{ mb: 1 }}>
          {label}
        </Typography>
        <Button
          variant='outlined'
          onClick={handleClick}
          startIcon={<IoTimeOutline />}
          sx={{
            borderColor: theme.palette.primary.main,
            color: theme.palette.primary.main,
            '&:hover': {
              borderColor: theme.palette.primary.light,
              backgroundColor: theme.palette.primary.light + '10'
            }
          }}
        >
          {value ? value.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'SELECT TIME'}
        </Button>
        <Popover
          open={open}
          anchorEl={anchorEl}
          onClose={handleClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'left'
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'left'
          }}
        >
          <AnimatePresence>
            <motion.div {...timePickerAnimation}>
              <Box
                sx={{
                  p: 2,
                  width: 280,
                  bgcolor: theme.palette.background.paper,
                  maxHeight: 300,
                  overflowY: 'auto',
                  '&::-webkit-scrollbar': {
                    width: '8px'
                  },
                  '&::-webkit-scrollbar-thumb': {
                    backgroundColor: theme.palette.primary.main,
                    borderRadius: '4px'
                  },
                  '&::-webkit-scrollbar-thumb:hover': {
                    backgroundColor: theme.palette.primary.dark
                  }
                }}
              >
                <Grid container spacing={2} alignItems='center'>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      type='time'
                      value={tempTime}
                      onChange={e => handleTimeChange(e.target.value)}
                      InputProps={{
                        sx: {
                          '& input': {
                            color: theme.palette.primary.main,
                            fontWeight: 'bold',
                            fontSize: '1.2rem',
                            textAlign: 'center'
                          }
                        }
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Grid container spacing={1}>
                      <Grid item xs={6}>
                        <Button
                          fullWidth
                          variant={tempPeriod === 'AM' ? 'contained' : 'outlined'}
                          onClick={() => handlePeriodChange('AM')}
                          sx={{
                            bgcolor: tempPeriod === 'AM' ? theme.palette.primary.main : 'transparent',
                            color:
                              tempPeriod === 'AM' ? theme.palette.primary.contrastText : theme.palette.primary.main,
                            '&:hover': {
                              bgcolor:
                                tempPeriod === 'AM' ? theme.palette.primary.dark : theme.palette.primary.light + '20'
                            }
                          }}
                        >
                          AM
                        </Button>
                      </Grid>
                      <Grid item xs={6}>
                        <Button
                          fullWidth
                          variant={tempPeriod === 'PM' ? 'contained' : 'outlined'}
                          onClick={() => handlePeriodChange('PM')}
                          sx={{
                            bgcolor: tempPeriod === 'PM' ? theme.palette.primary.main : 'transparent',
                            color:
                              tempPeriod === 'PM' ? theme.palette.primary.contrastText : theme.palette.primary.main,
                            '&:hover': {
                              bgcolor:
                                tempPeriod === 'PM' ? theme.palette.primary.dark : theme.palette.primary.light + '20'
                            }
                          }}
                        >
                          PM
                        </Button>
                      </Grid>
                    </Grid>
                  </Grid>
                  <Grid item xs={12}>
                    <Button
                      fullWidth
                      variant='contained'
                      onClick={handleApply}
                      sx={{
                        mt: 2,
                        bgcolor: theme.palette.primary.main,
                        color: theme.palette.primary.contrastText,
                        '&:hover': {
                          bgcolor: theme.palette.primary.dark
                        }
                      }}
                    >
                      Apply
                    </Button>
                  </Grid>
                </Grid>
              </Box>
            </motion.div>
          </AnimatePresence>
        </Popover>
      </Box>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Box sx={{ mb: 5, width: '80%', mx: 'auto', mt: 10 }}>
        <SectionTitle> Campaign Purpose</SectionTitle>
        <TextField
          fullWidth
          label='Campaign Purpose'
          value={purpose}
          onChange={e => setPurpose(e.target.value)}
          multiline
          rows={4}
          sx={{ mb: 10 }}
        />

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
                  color={selectedDays.includes(day.value) ? 'primary' : 'default'}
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

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={6}>
            <DigitalClock
              value={selectedTimeRangeStart}
              onChange={newValue => setSelectedTimeRangeStart(newValue)}
              label='Start Time'
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <DigitalClock
              value={selectedTimeRangeEnd}
              onChange={newValue => setSelectedTimeRangeEnd(newValue)}
              label='End Time'
            />
          </Grid>
        </Grid>

        <Box sx={{ mb: 0, position: 'relative', mt: 10 }}>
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
                    elevation={1}
                    sx={{
                      p: 2,
                      mb: 2,
                      display: 'flex',
                      alignItems: 'center',
                      background: theme.palette.background.paper,
                      color: theme.palette.text.primary,
                      position: 'relative',
                      overflow: 'hidden',
                      borderRadius: 2,
                      boxShadow: theme.shadows[1],
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        borderRadius: 'inherit',
                        padding: '2px',
                        background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                        WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                        WebkitMaskComposite: 'xor',
                        maskComposite: 'exclude',
                        pointerEvents: 'none'
                      }
                    }}
                  >
                    <Typography variant='body1' sx={{ flexGrow: 1, zIndex: 1, pl: 2, textAlign: 'left' }}>
                      Follow-up {index + 1}
                    </Typography>
                    <FormControl sx={{ minWidth: 120, mr: 2, zIndex: 1 }}>
                      <Select
                        value={followUp.type}
                        onChange={e => handleFollowUpChange(index, e.target.value as number | 'custom')}
                        sx={{
                          color: theme.palette.text.primary,
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: theme.palette.primary.main
                          },
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: theme.palette.primary.light
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: theme.palette.primary.main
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
                          input: { color: theme.palette.text.primary },
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: theme.palette.primary.main
                          }
                        }}
                        InputProps={{
                          endAdornment: <Typography sx={{ color: theme.palette.text.primary }}>days</Typography>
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

          {followUps.length < 2 && (
            <Button startIcon={<IoAdd />} onClick={handleAddFollowUp} variant='outlined' color='primary' sx={{ mt: 2 }}>
              Add Follow-up
            </Button>
          )}
        </Box>

        <Box sx={{ position: 'relative', mb: 2 }}>
          <Tooltip title='Coming Soon' arrow>
            <FormControlLabel
              control={<Checkbox disabled checked={false} color='primary' />}
              label='Exclude selected leads'
              sx={{ filter: 'blur(2px)', opacity: 0.6 }}
            />
          </Tooltip>
          {/* <ComingSoonOverlay message='Coming Soon' /> */}
        </Box>
      </Box>
    </motion.div>
  )
}

export default Step3
