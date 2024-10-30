import React, { useState, useEffect, useRef } from 'react'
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
  ListItemButton,
  InputAdornment
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { motion, AnimatePresence } from 'framer-motion'
import { IoAdd, IoClose, IoTimeOutline } from 'react-icons/io5'
import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import { styled } from '@mui/material/styles'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import HorizontalRuleIcon from '@mui/icons-material/HorizontalRule'
import EmailIcon from '@mui/icons-material/Email'
import { TimePicker } from '@mui/x-date-pickers/TimePicker'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'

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
  days: number
  daysAfter: number
}

interface Step3Props {
  campaignData: any
  onUpdate: (data: Partial<any>) => void
}

const SequenceBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: theme.spacing(2),
  // padding: theme.spacing(3),
  padding: '20px 30px',
  backgroundColor: theme.palette.primary.bodyBg,
  // backgroundColor: 'red',
  borderTopLeftRadius: 10,
  borderTopRightRadius: 10
}))

const DaySelect = styled(Select)(({ theme }) => ({
  width: '80px',
  height: '40px',
  fontSize: 24,
  fontWeight: 600,
  backgroundColor: theme.palette.common.white,
  color: theme.palette.primary.main,
  border: `1px solid ${theme.palette.primary.main}`,
  borderRadius: 5,
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: theme.palette.primary.main
  },
  '& .MuiSelect-select': {
    padding: '8px 14px'
  }
}))

const FollowUpSequence: React.FC = () => {
  const [followUps, setFollowUps] = useState<FollowUp[]>([
    {
      days: 0,
      daysAfter: 0
    },
    {
      days: 0,
      daysAfter: 0
    },
    {
      days: 0,
      daysAfter: 0
    }
  ])
  const theme = useTheme()

  const handleAddFollowUp = () => {
    setFollowUps([
      ...followUps,
      {
        days: 0,
        daysAfter: 0
      }
    ])
  }

  const handleRemoveLastFollowUp = () => {
    if (followUps.length > 1) {
      setFollowUps(followUps.slice(0, -1))
    }
  }

  const handleDayChange = (index: number) => (event: SelectChangeEvent<unknown>) => {
    const newFollowUps = [...followUps]
    newFollowUps[index].days = event.target.value as number
    setFollowUps(newFollowUps)
  }

  return (
    <Box bgcolor={'#F4EFF9'} borderRadius={'12px'} p={3}>
      <div
        style={{
          borderBottom: '1px solid #EEEEEE',
          paddingBottom: 10,
          paddingTop: 5,
          textAlign: 'left'
        }}
      >
        <Typography fontSize={18} fontWeight={'500'} color={'primary.black'}>
          Set your Frequency
        </Typography>
      </div>
      <SequenceBox>
        <Button
          variant='outlined'
          sx={{
            borderRadius: 50,
            borderColor: theme.palette.primary.main,
            color: theme.palette.primary.main,
            backgroundColor: 'white',
            '&:hover': {
              backgroundColor: 'white',
              borderColor: theme.palette.primary.main
            }
          }}
        >
          Start Emailing
        </Button>
        {followUps.map((followUp, index) => (
          <React.Fragment key={index}>
            <Box sx={{ display: 'flex', flexDirection: 'column-reverse', alignItems: 'center', pt: 4 }}>
              <Typography variant='body2' sx={{ mr: 1, color: theme.palette.text.primary }}>
                Follow up in
              </Typography>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <HorizontalRuleIcon sx={{ color: theme.palette.primary.main }} />
                <HorizontalRuleIcon sx={{ color: theme.palette.primary.main }} />
                <HorizontalRuleIcon sx={{ color: theme.palette.primary.main }} />
                <ArrowForwardIcon sx={{ color: theme.palette.primary.main }} />
              </div>
            </Box>
            <DaySelect value={followUp.days} onChange={handleDayChange(index)} displayEmpty>
              {[0, 1, 2, 3, 4, 5, 6, 7].map(day => (
                <MenuItem
                  key={day}
                  value={day}
                  sx={{
                    backgroundColor: theme.palette.common.white,
                    color: theme.palette.primary.main,
                    '&:hover': {
                      backgroundColor: theme.palette.action.hover
                    },
                    '&.Mui-selected': {
                      backgroundColor: theme.palette.primary.main,
                      color: theme.palette.common.white,
                      '&:hover': {
                        backgroundColor: theme.palette.primary.dark
                      }
                    }
                  }}
                >
                  {day}
                </MenuItem>
              ))}
            </DaySelect>
            <Typography
              variant='body2'
              sx={{ color: theme.palette.primary.black, fontSize: 16, fontWeight: 600, pr: 2 }}
            >
              days
            </Typography>
          </React.Fragment>
        ))}
      </SequenceBox>
      <Box
        sx={{
          borderBottomLeftRadius: 10,
          borderBottomRightRadius: 10,
          pl: 6,
          py: 4,
          display: 'flex',
          gap: 2,
          bgcolor: theme.palette.primary.bodyBg
        }}
      >
        <Button
          variant='contained'
          onClick={handleAddFollowUp}
          sx={{
            background: 'none',
            backgroundColor: theme.palette.primary.main,
            borderRadius: 50,
            // backgroundColor: 'red !important',
            color: 'white',
            '&:hover': {
              backgroundColor: theme.palette.primary.dark
            }
          }}
        >
          Add Another Follow up
        </Button>
        <Button
          variant='outlined'
          onClick={handleRemoveLastFollowUp}
          disabled={followUps.length <= 1}
          sx={{
            borderColor: theme.palette.primary.main,
            color: theme.palette.primary.main,
            backgroundColor: theme.palette.primary.white,
            borderRadius: 50,
            '&:hover': {
              backgroundColor: theme.palette.primary.main,
              color: theme.palette.primary.white
            }
          }}
        >
          Remove Last Follow up
        </Button>
      </Box>
    </Box>
  )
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
  const [purpose, setPurpose] = useState<string>(campaignData.campaignDetails?.purpose || '')

  const [followUps, setFollowUps] = useState<FollowUp[]>(() => {
    // Initialize with campaign data if available, otherwise default to one follow-up
    return campaignData.campaignSettings.followups.length > 0
      ? campaignData.campaignSettings.followups
      : [{ days: 0, daysAfter: 0 }]
  })

  useEffect(() => {
    onUpdate({
      campaignSettings: {
        dayOfWeek: selectedDays,
        allowSendingFrom: selectedTimeRangeStart ? selectedTimeRangeStart.toTimeString().slice(0, 5) : '',
        allowSendingTo: selectedTimeRangeEnd ? selectedTimeRangeEnd.toTimeString().slice(0, 5) : '',
        includeHolidays: includeHolidays,
        followups: followUps.map((followUp, index) => ({
          order: index + 1,
          daysAfter: followUp.days
        }))
      },
      campaignDetails: {
        purpose: purpose
      }
    })
  }, [selectedDays, selectedTimeRangeStart, selectedTimeRangeEnd, includeHolidays, purpose])

  const handleDayToggle = (day: string) => {
    setSelectedDays(prev => (prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]))
  }

  const handleTimeRangeStartChange = (date: Date | null) => {
    setSelectedTimeRangeStart(date)
  }

  const handleTimeRangeEndChange = (date: Date | null) => {
    setSelectedTimeRangeEnd(date)
  }

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <Typography variant='h6' sx={{ mb: 2, color: theme.palette.primary.main, fontWeight: 'bold' }}>
      {children}
    </Typography>
  )

  const handleAddFollowUp = () => {
    if (followUps.length < 4) {
      const newFollowUps = [...followUps, { days: 0, daysAfter: 0 }]
      setFollowUps(newFollowUps)
      onUpdate({
        campaignSettings: {
          ...campaignData.campaignSettings,
          followups: newFollowUps
        }
      })
    }
  }

  const handleRemoveLastFollowUp = () => {
    if (followUps.length > 1) {
      const newFollowUps = followUps.slice(0, -1)
      setFollowUps(newFollowUps)
      onUpdate({
        campaignSettings: {
          ...campaignData.campaignSettings,
          followups: newFollowUps
        }
      })
    }
  }

  const handleDayChange = (index: number) => (event: SelectChangeEvent<unknown>) => {
    const newFollowUps = [...followUps]
    const newDays = event.target.value as number
    newFollowUps[index] = { days: newDays, daysAfter: newDays }
    setFollowUps(newFollowUps)
    onUpdate({
      campaignSettings: {
        ...campaignData.campaignSettings,
        followups: newFollowUps
      }
    })
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Box sx={{ mb: 5, width: '95%', mx: 'auto' }}>
        <div
          style={{
            borderBottom: '1px solid #EEEEEE',
            paddingBottom: 20,
            paddingTop: 20,
            textAlign: 'left'
          }}
        >
          <Typography fontSize={18} fontWeight={'500'} color={'primary.black'}>
            Campaign Settings
          </Typography>
          <Typography color={'primary.black'}>Customize your campaign settings</Typography>
        </div>
        {/* <SectionTitle> Campaign Purpose</SectionTitle>
         */}
        <Typography
          fontSize={18}
          sx={{ pb: 2, borderTop: '1px solid #EEEEEE', pt: 4 }}
          fontWeight={'500'}
          color={'primary.black'}
        >
          Campaign Purpose
        </Typography>
        <TextField
          fullWidth
          label='Campaign Purpose'
          value={purpose}
          onChange={e => setPurpose(e.target.value)}
          multiline
          rows={4}
          sx={{ mb: 4 }}
        />

        <Typography fontSize={18} fontWeight={'500'} color={'primary.black'} mb={5}>
          Select the days of the week for your campaign schedule
        </Typography>

        <Grid container spacing={1} sx={{ mb: 3 }}>
          {daysOfWeek.map(day => (
            <Grid item key={day.value} mb={5}>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Chip
                  label={day.label}
                  clickable
                  onClick={() => handleDayToggle(day.value)}
                  sx={{
                    ml: 1,
                    borderRadius: '50px',
                    padding: '5px 20px',
                    height: 'auto',
                    fontSize: '16px',
                    fontWeight: 500,
                    border: '2px solid',
                    borderColor: selectedDays.includes(day.value) ? theme.palette.primary.main : '#e3e3e3',
                    color: selectedDays.includes(day.value) ? theme.palette.primary.white : '#344054',
                    backgroundColor: selectedDays.includes(day.value)
                      ? theme.palette.primary.main
                      : theme.palette.primary.white,
                    '&:hover': {
                      backgroundColor: selectedDays.includes(day.value)
                        ? theme.palette.primary.main
                        : theme.palette.primary.white,
                      color: selectedDays.includes(day.value)
                        ? theme.palette.primary.white
                        : theme.palette.primary.main,
                      border: `2px solid ${theme.palette.primary.main}`
                    },
                    '& .MuiChip-label': {
                      padding: 0
                    },
                    boxShadow: selectedDays.includes(day.value) ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
                  }}
                />
              </motion.div>
            </Grid>
          ))}
        </Grid>

        <div style={{ borderTop: '1px solid #EEEEEE', paddingTop: 20, paddingBottom: 20 }}></div>
        <Typography fontSize={18} fontWeight={'500'} color={'primary.black'} mb={2}>
          Select time ranges:
        </Typography>
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={5}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <TimePicker
                label='Start Time'
                value={selectedTimeRangeStart}
                onChange={handleTimeRangeStartChange}
                minutesStep={30}
                shouldDisableTime={(timeValue: Date, view) => {
                  if (view === 'minutes') {
                    return timeValue.getMinutes() % 30 !== 0
                  }
                  return false
                }}
                sx={{
                  width: '100%',
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px'
                  },
                  '& .MuiPaper-root': {
                    backgroundColor: 'white'
                  },
                  '& .MuiPickersPopper-paper': {
                    backgroundColor: 'white !important'
                  },
                  '& .MuiClockPicker-root': {
                    backgroundColor: 'white'
                  }
                }}
              />
            </LocalizationProvider>
          </Grid>
          <Grid item xs={12} md={5}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <TimePicker
                label='End Time'
                value={selectedTimeRangeEnd}
                onChange={handleTimeRangeEndChange}
                minutesStep={30}
                shouldDisableTime={(timeValue: Date, view) => {
                  if (view === 'minutes') {
                    return timeValue.getMinutes() % 30 !== 0
                  }
                  return false
                }}
                sx={{
                  width: '100%',
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px'
                  }
                }}
              />
            </LocalizationProvider>
          </Grid>
        </Grid>

        <Box sx={{ mb: 0, position: 'relative', mt: 10, borderTop: '1px solid #EEEEEE', pt: 4 }}>
          <Typography fontSize={18} fontWeight={'500'} color={'primary.black'} mb={2}>
            Follow-up Schedule
          </Typography>
          <SequenceBox>
            {followUps.map((followUp, index) => (
              <React.Fragment key={index}>
                {index === 0 ? (
                  <Typography
                    variant='body2'
                    sx={{
                      color: theme.palette.primary.black,
                      fontSize: 16,
                      fontWeight: 600,
                      pr: 2,
                      textAlign: 'left'
                    }}
                  >
                    <EmailIcon /> Initial Email
                  </Typography>
                ) : (
                  <>
                    <Box sx={{ display: 'flex', flexDirection: 'column-reverse', alignItems: 'center', pt: 4 }}>
                      <Typography variant='body2' sx={{ mr: 1, color: theme.palette.text.primary }}>
                        Follow up in
                      </Typography>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <HorizontalRuleIcon sx={{ color: theme.palette.primary.main }} />
                        <HorizontalRuleIcon sx={{ color: theme.palette.primary.main }} />
                        <HorizontalRuleIcon sx={{ color: theme.palette.primary.main }} />
                        <ArrowForwardIcon sx={{ color: theme.palette.primary.main }} />
                      </div>
                    </Box>
                    <DaySelect
                      value={followUp.days}
                      onChange={handleDayChange(index)}
                      displayEmpty
                      sx={{ border: 'none' }}
                    >
                      {[0, 1, 2, 3, 4, 5, 6, 7].map(day => (
                        <MenuItem
                          key={day}
                          value={day}
                          sx={{
                            backgroundColor: theme.palette.common.white,
                            color: theme.palette.primary.main,
                            '&:hover': {
                              backgroundColor: theme.palette.action.hover
                            },
                            '&.Mui-selected': {
                              backgroundColor: theme.palette.primary.main,
                              color: theme.palette.common.white,
                              '&:hover': {
                                backgroundColor: theme.palette.primary.dark
                              }
                            }
                          }}
                        >
                          {day}
                        </MenuItem>
                      ))}
                    </DaySelect>
                    <Typography
                      variant='body2'
                      sx={{ color: theme.palette.primary.black, fontSize: 16, fontWeight: 600, pr: 2 }}
                    >
                      days
                    </Typography>
                  </>
                )}
                {index === followUps.length - 1 && (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {followUps.length > 1 && (
                      <Button
                        onClick={handleRemoveLastFollowUp}
                        variant='contained'
                        sx={{
                          minWidth: '40px',
                          width: '40px',
                          height: '40px',
                          p: 0,
                          background: 'none',
                          color: theme.palette.primary.white,
                          bgcolor: theme.palette.primary.main,
                          borderRadius: '50%',
                          '&:hover': {
                            bgcolor: theme.palette.primary.dark
                          }
                        }}
                      >
                        <RemoveIcon fontSize='medium' />
                      </Button>
                    )}
                    {followUps.length < 4 && (
                      <Button
                        onClick={handleAddFollowUp}
                        variant='contained'
                        sx={{
                          minWidth: '40px',
                          width: '40px',
                          height: '40px',
                          p: 0,
                          background: 'none',
                          color: theme.palette.primary.white,
                          bgcolor: theme.palette.primary.main,
                          borderRadius: '50%',
                          '&:hover': {
                            bgcolor: theme.palette.primary.dark
                          }
                        }}
                      >
                        <AddIcon fontSize='medium' />
                      </Button>
                    )}
                  </Box>
                )}
              </React.Fragment>
            ))}
          </SequenceBox>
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
